import type { Diagram } from '../../types';
import { E, G, I, N } from './h';

const S3 = 'Arch_Amazon-Simple-Storage-Service';
const BUCKET = 'Res_Amazon-Simple-Storage-Service_Bucket';
const AP = 'Res_Amazon-Simple-Storage-Service_General-Access-Points';

export const s3Diagrams: Diagram[] = [
  {
    id: 's3-static-site',
    serviceId: 's3',
    title: 'Static website: CloudFront in front of a private bucket',
    caption:
      'Route 53 points the domain at CloudFront with an Alias record. CloudFront serves cached files from the edge location near the user, over HTTPS with an ACM certificate (made in us-east-1). ' +
      'On a cache miss, CloudFront reads the bucket using Origin Access Control, so the bucket stays private. ' +
      'A simpler, public option is S3 static website hosting with a public-read bucket policy. With that option, a 403 error means the bucket is not public.',
    nodes: [
      I('r53', 0, 30, 'Arch_Amazon-Route-53', 'Route 53', 'Alias: example.com'),
      I('users', 0, 200, 'Res_Users', 'Visitors'),
      I('waf', 375, 0, 'Arch_AWS-WAF', 'WAF', 'protects CloudFront'),
      G('edge', 'edge', 300, 120, 260, 250, 'Edge location'),
      I('cf', 375, 190, 'Arch_Amazon-CloudFront', 'CloudFront', 'caches files, HTTPS'),
      I('acm', 375, 420, 'Arch_AWS-Certificate-Manager', 'ACM', 'TLS cert, us-east-1'),
      G('region', 'region', 720, 120, 250, 250, 'Region'),
      I('s3', 760, 190, S3, 'S3 bucket', 'private, OAC only'),
    ],
    edges: [
      E('users', 'r53', '1. DNS', { from: 't', to: 'b' }),
      E('users', 'cf', '2. HTTPS'),
      E('cf', 's3', '3. cache miss: fetch'),
      E('waf', 'cf', undefined, { dashed: true, tone: 'muted', from: 'b', to: 't' }),
      E('acm', 'cf', undefined, { dashed: true, tone: 'muted', from: 't', to: 'b' }),
    ],
  },
  {
    id: 's3-events',
    serviceId: 's3',
    title: 'Event notifications: react when a file arrives',
    caption:
      'When an object is created (here: any .jpg), S3 sends an event. The native targets are Lambda, SQS and SNS. Each native target needs a resource policy that lets S3 send to it. ' +
      'If you turn on the EventBridge switch, every event also goes to EventBridge. EventBridge adds richer filters, 18+ targets, and archive/replay. ' +
      'Write thumbnails to a different bucket or prefix. If thumbnails go to the same place, each upload triggers the function again in a loop.',
    nodes: [
      I('user', 0, 150, 'Res_User', 'User', 'uploads photo.jpg'),
      I('s3', 220, 150, S3, 'S3 bucket', 'ObjectCreated, suffix .jpg', { w: 170 }),
      I('lambda', 520, 0, 'Arch_AWS-Lambda', 'Lambda', 'makes a thumbnail'),
      I('sqs', 520, 120, 'Arch_Amazon-Simple-Queue-Service', 'SQS queue', 'workers pull later'),
      I('sns', 520, 240, 'Arch_Amazon-Simple-Notification-Service', 'SNS topic', 'email / fan-out'),
      I('eb', 520, 380, 'Arch_Amazon-EventBridge', 'EventBridge', 'all events, rich filters'),
      I('thumbs', 800, 0, BUCKET, 'Thumbnails bucket'),
      I('sf', 800, 320, 'Arch_AWS-Step-Functions', 'Step Functions'),
      I('kds', 800, 440, 'Arch_Amazon-Kinesis-Data-Streams', 'Kinesis Data Streams'),
    ],
    edges: [
      E('user', 's3', 'PUT'),
      E('s3', 'lambda'),
      E('s3', 'sqs'),
      E('s3', 'sns'),
      E('s3', 'eb', 'every event', { dashed: true }),
      E('lambda', 'thumbs', 'writes'),
      E('eb', 'sf', 'rule'),
      E('eb', 'kds', 'rule'),
    ],
  },
  {
    id: 's3-replication-lifecycle',
    serviceId: 's3',
    title: 'Cross-region replication + lifecycle rule',
    caption:
      'Replication copies new objects to a bucket in another region, in the background. Both buckets need versioning. ' +
      'Replication copies only new objects (use Batch Replication for old objects) and keeps version IDs. ' +
      'Replication never chains: A to B to C does not reach C. ' +
      'Delete markers copy only if you turn that option on. Deleting a specific version never copies. ' +
      'A lifecycle rule moves data to cheaper classes as the data ages, then deletes the data.',
    nodes: [
      G('ra', 'region', 0, 0, 580, 470, 'Region A (source)'),
      I('src', 40, 60, BUCKET, 'Source bucket', 'versioning ON'),
      I('std', 40, 240, 'Res_Amazon-Simple-Storage-Service_S3-Standard', 'Standard', 'day 0'),
      I('ia', 220, 240, 'Res_Amazon-Simple-Storage-Service_S3-Standard-IA', 'Standard-IA', 'after 30 days'),
      I('gl', 400, 240, 'Res_Amazon-Simple-Storage-Service_S3-Glacier-Flexible-Retrieval', 'Glacier Flexible', 'after 90 days'),
      N('exp', 40, 380, 510, 'Then expire: delete after 365 days. Also delete old versions and unfinished multipart uploads.'),
      G('rb', 'region', 680, 0, 300, 200, 'Region B (copy)'),
      I('dst', 755, 60, BUCKET, 'Destination bucket', 'versioning ON'),
    ],
    edges: [
      E('src', 'dst', 'CRR: async, IAM role'),
      E('src', 'std', 'lifecycle rule', { dashed: true, from: 'b', to: 't' }),
      E('std', 'ia'),
      E('ia', 'gl'),
    ],
  },
  {
    id: 's3-access-points',
    serviceId: 's3',
    title: 'Access Points: one shared bucket, one entry per app',
    caption:
      'Many apps share one bucket, each app in its own prefix. Each app calls its own access point. Each access point has its own policy that allows only that app\'s prefix. ' +
      'Without access points, every app and team goes into one bucket policy. That bucket policy grows hard to read and hits the 20 KB size limit. ' +
      'With access points, the bucket policy stays one short rule that hands control to the access points. A new app gets a new access point, and nobody touches the other access points.',
    nodes: [
      I('orders', 0, 60, 'Arch_AWS-Lambda', 'Orders service', 'Lambda role'),
      I('reports', 0, 210, 'Res_Amazon-EC2_Instance', 'Reports app', 'EC2 role'),
      I('analytics', 0, 360, 'Arch_Amazon-Athena', 'Analytics team', 'Athena queries'),
      G('region', 'region', 240, 0, 610, 500, 'Region', 'one account'),
      I('ap1', 280, 60, AP, 'orders-ap', 'policy: orders/* only', { w: 180 }),
      I('ap2', 280, 210, AP, 'reports-ap', 'policy: reports/* only', { w: 180 }),
      I('ap3', 280, 360, AP, 'analytics-ap', 'policy: raw/* read-only', { w: 180 }),
      I('bucket', 640, 210, BUCKET, 'Shared data bucket', 'prefixes: orders/ reports/ raw/', { w: 170 }),
      N('why', 0, 530, 850, 'Bucket policy = one short rule: let the access points decide. Add an app = add an access point.'),
    ],
    edges: [
      E('orders', 'ap1'),
      E('reports', 'ap2'),
      E('analytics', 'ap3'),
      E('ap1', 'bucket', 'orders/*'),
      E('ap2', 'bucket', 'reports/*'),
      E('ap3', 'bucket', 'raw/* (read)'),
    ],
  },

  // ---------------- Built on (behind the scenes) ----------------
  {
    id: 'built-s3-event-notifications',
    serviceId: 's3',
    title: 'Behind S3 event notifications: the bucket sends events itself',
    caption:
      'Event notifications are a bucket setting. The setting picks which events (ObjectCreated, ObjectRemoved, restore, replication...) and an optional prefix or suffix filter. ' +
      'S3 sends matching events straight to Lambda, an SQS standard queue (not FIFO) or an SNS topic. No event bus is involved. ' +
      'A separate switch sends every event of the bucket to the EventBridge default bus, and rules on that bus do the filtering. ' +
      'Delivery is at least once, usually within seconds, and not in order, so use the sequencer field to put events in order. ' +
      'Exam hint: if Lambda writes its output into the same bucket and prefix, Lambda triggers itself in a loop.',
    nodes: [
      I('user', 0, 200, 'Res_User', 'Upload', 'PUT uploads/cat.jpg'),
      I('bucket', 280, 200, BUCKET, 'S3 bucket', 'ObjectCreated, prefix uploads/', { w: 200, tone: 'good' }),
      I('lam', 640, 0, 'Arch_AWS-Lambda', 'Lambda', 'makes a thumbnail'),
      I('sqs', 640, 200, 'Arch_Amazon-Simple-Queue-Service', 'SQS standard queue', 'not FIFO', { w: 170 }),
      I('sns', 640, 400, 'Arch_Amazon-Simple-Notification-Service', 'SNS topic'),
      I('out', 960, 0, BUCKET, 'thumbs/ prefix', 'or another bucket', { w: 170, tone: 'good' }),
      I('eb', 280, 420, 'Res_Amazon-EventBridge_Default-Event-Bus', 'EventBridge default bus', 'only if switched on', { w: 200 }),
      N('n', 960, 220, 300, 'At least once, not in order. Use the sequencer field.'),
    ],
    edges: [
      E('user', 'bucket', '1. upload'),
      E('bucket', 'lam', '2. direct', { from: 'r', to: 'l' }),
      E('bucket', 'sqs', '2. direct'),
      E('bucket', 'sns', '2. direct', { from: 'r', to: 'l' }),
      E('bucket', 'eb', 'all events', { dashed: true, from: 'b', to: 't' }),
      E('lam', 'out', '3. write elsewhere'),
    ],
  },
];
