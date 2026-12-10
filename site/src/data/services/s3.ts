import type { Service } from '../../types';

export const s3: Service = {
  id: 's3',
  name: 'Amazon Simple Storage Service',
  short: 'S3',
  icon: 'Arch_Amazon-Simple-Storage-Service',
  job: 'storage',
  home: 'region',
  status: 'full',
  notes: 'S3',
  aliases: ['bucket', 'glacier', 'storage class', 'lifecycle', 'replication', 'crr', 'srr'],
  touches: [
    { scope: 'edge', why: 'Transfer Acceleration sends uploads through edge locations. CloudFront serves S3 files from edge locations' },
    { scope: 'vpc', why: 'A gateway endpoint lets private subnets reach S3 without the internet' },
    { scope: 'az', why: 'One Zone-IA and S3 Express One Zone keep data in a single AZ' },
  ],
  oneLine: 'Stores any number of files ("objects") in "buckets". S3 is very durable, scales without limit, and is reached over HTTPS.',
  where:
    'A bucket lives in one region. Most storage classes copy data across 3 or more AZs, but One Zone-IA and Express One Zone use one AZ. ' +
    'S3 is not inside your VPC. You reach S3 over the internet, or privately through a VPC endpoint.',
  builtOn: {
    text:
      'Event notifications are a bucket setting. S3 itself sends matching events straight to Lambda, an SQS standard queue or an SNS topic, with no event bus in between. ' +
      'A separate switch sends every bucket event to the EventBridge default bus.',
    parts: [
      { name: 'Lambda', serviceId: 'lambda' },
      { name: 'SQS standard queue', serviceId: 'sqs' },
      { name: 'SNS topic', serviceId: 'sns' },
      { name: 'EventBridge default bus', serviceId: 'eventbridge' },
    ],
    diagrams: ['built-s3-event-notifications'],
  },
  variants: [
    {
      title: 'Storage classes',
      rows: [
        { name: 'S3 Standard', pick: 'Data used often', note: '99.99% available. No minimum storage time. The default class' },
        { name: 'S3 Standard-IA', pick: 'Used rarely, but must be fast when needed (backups, DR)', note: '99.9% available. 30-day minimum. Fee per GB read' },
        { name: 'S3 One Zone-IA', pick: 'Rare use, and you can re-create the data (thumbnails, 2nd copy)', note: '99.5% available. One AZ: the data is lost if that AZ is destroyed. 30-day minimum' },
        { name: 'S3 Glacier Instant Retrieval', pick: 'Archive read about once a quarter, needs milliseconds', note: '90-day minimum' },
        { name: 'S3 Glacier Flexible Retrieval', pick: 'Archive, can wait minutes to hours', note: '90-day minimum. Expedited 1-5 min, Standard 3-5 h, Bulk 5-12 h (free)' },
        { name: 'S3 Glacier Deep Archive', pick: 'Cheapest. Keep for years, rarely read', note: '180-day minimum. Standard 12 h, Bulk 48 h' },
        { name: 'S3 Intelligent-Tiering', pick: 'You do not know how often data is used', note: 'Moves objects between tiers by itself. Small monthly monitoring fee, no read fee' },
        { name: 'S3 Express One Zone', pick: 'Single-digit millisecond speed next to your compute (ML, HPC)', note: 'Directory bucket in one AZ you pick. Up to 10x faster than Standard' },
      ],
    },
    {
      title: 'Copying data between buckets',
      rows: [
        { name: 'Cross-Region Replication', short: 'CRR', pick: 'Compliance, lower latency in another region, DR', note: 'Needs versioning on both buckets. Async (copies in the background). Can cross accounts' },
        { name: 'Same-Region Replication', short: 'SRR', pick: 'Combine logs, copy prod data to test', note: 'Same rules as CRR' },
        { name: 'S3 Batch Replication', pick: 'Copy objects that existed before replication was turned on', note: 'Normal replication copies only new objects' },
      ],
    },
    {
      title: 'Speed features',
      rows: [
        { name: 'Multipart upload', pick: 'Big files', note: 'Advised above 100 MB, required above 5 GB. Parts upload in parallel' },
        { name: 'Transfer Acceleration', pick: 'Upload from far away', note: 'Uploads go to the nearest edge location, then over the AWS network' },
        { name: 'Byte-range fetches', pick: 'Faster downloads, or read only the file header', note: 'Parallel GETs of parts of a file' },
        { name: 'S3 Select', pick: 'Old exam answer only', note: 'Filters data in S3. No longer open to new customers' },
      ],
    },
    {
      title: 'Tools around buckets',
      rows: [
        { name: 'Lifecycle rules', pick: 'Move objects to cheaper classes or delete them by age', note: 'Transition (move) + expiration (delete). Scope by prefix or tag' },
        { name: 'Event Notifications', pick: 'Do something when a file arrives (e.g. make a thumbnail)', note: 'Sends to SNS, SQS or Lambda; or sends every event to EventBridge' },
        { name: 'Batch Operations', pick: 'One action on millions of existing objects', note: 'E.g. encrypt all old objects. List from S3 Inventory, filter with Athena' },
        { name: 'Storage Lens', pick: 'See storage use and risks across the whole organization', note: 'Free metrics kept 14 days, paid metrics kept 15 months' },
        { name: 'Requester Pays', pick: 'Others download your big dataset at their cost', note: 'Requester must be a signed-in AWS user' },
      ],
    },
    {
      title: 'Access and delete protection',
      rows: [
        { name: 'Access Points', pick: 'Many apps or teams share one bucket', note: 'Each access point has its own name and policy, e.g. one prefix only. Keeps the bucket policy small' },
        { name: 'Versioning', pick: 'Protect from accidental delete or overwrite', note: 'Keeps every version. An overwrite makes a new version. A delete adds a delete marker. Once versioning is on, you can only suspend versioning, not turn it off' },
        { name: 'MFA Delete', pick: 'Extra guard on top of versioning', note: 'MFA needed to delete a version forever or change versioning state. The root user turns MFA Delete on' },
      ],
    },
    {
      title: 'Encryption at rest',
      rows: [
        { name: 'SSE-S3', pick: 'Default: every new object, no setup', note: 'AWS owns and rotates the key. You cannot control or audit rotation' },
        { name: 'SSE-KMS', pick: 'You must control the key, rotation or audit key use', note: 'Your KMS key. Key policy + CloudTrail log of each use. KMS request cost' },
        { name: 'SSE-C', pick: 'You keep the key outside AWS', note: 'You send the key with every request, HTTPS only. S3 does not store the key' },
      ],
    },
  ],
  lookAlikes: [
    { name: 'Amazon EBS', serviceId: 'ebs', diff: 'EBS is a disk for one EC2 instance in one AZ. S3 is reached over HTTPS by anyone allowed.' },
    { name: 'Amazon EFS', serviceId: 'efs', diff: 'EFS is a shared folder (NFS) mounted by many Linux instances. S3 is objects, not a file system.' },
    { name: '"Amazon Glacier"', diff: 'Glacier is now just S3 storage classes (Glacier Instant / Flexible / Deep Archive).' },
    { name: 'Amazon DynamoDB', serviceId: 'dynamodb', diff: 'DynamoDB is for many small items queried fast. S3 is for big objects.' },
    { name: 'Mountpoint for Amazon S3', diff: 'Mountpoint is an open-source Linux client that mounts a bucket as a folder. Not POSIX: no file locking, no Windows. Not a shared file system; for that use EFS or FSx.' },
  ],
  numbers: [
    { label: 'Durability', value: '11 nines (99.999999999%), all classes' },
    { label: 'Max object size', value: '50 TB' },
    { label: 'Multipart upload', value: 'advised > 100 MB, required > 5 GB' },
    { label: 'Speed per prefix', value: '3,500 PUT/COPY/POST/DELETE + 5,500 GET/HEAD per second' },
    { label: 'First byte', value: '100-200 ms' },
    { label: 'Minimum days', value: 'IA 30, Glacier Instant/Flexible 90, Deep Archive 180' },
    { label: 'Object tags', value: 'up to 10' },
  ],
  tips: [
    'If EC2 needs S3, pick an IAM role. If another account needs the bucket, pick a bucket policy AND an IAM policy in that account. A public site needs Block Public Access off AND a public bucket policy.',
    'If you delete without a version ID, S3 adds a delete marker (you can undo it). If you delete a version ID, that version is gone forever.',
    'Replication needs versioning on both sides, copies only new objects, and never chains (A to B to C does not reach C).',
    'If the question says encrypt all existing objects, pick S3 Inventory + Athena + Batch Operations.',
    'If the question says upload from far away, pick Transfer Acceleration. If it says big files, pick multipart upload.',
    'Storage Class Analysis only advises moving from Standard to Standard-IA.',
    'If many teams share one bucket and the bucket policy is too big, pick S3 Access Points.',
    'If the question says stop accidental deletes, pick Versioning (+ MFA Delete).',
    'If you must control or audit key rotation, pick SSE-KMS, not the SSE-S3 default.',
    'If the question says one-time bucket-to-bucket copy, pick aws s3 sync. The sync copies only missing or changed objects, is safe to rerun, and copies current versions only. Console copy suits small data only.',
  ],
  diagrams: ['s3-static-site', 's3-events', 's3-replication-lifecycle', 's3-access-points'],
  links: [
    { to: 'sqs', kind: 'sends', label: 'event' },
    { to: 'sns', kind: 'sends', label: 'event' },
    { to: 'lambda', kind: 'sends', label: 'event' },
    { to: 'eventbridge', kind: 'sends', label: 'all events' },
  ],
};
