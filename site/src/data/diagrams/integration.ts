import type { Diagram } from '../../types';
import { E, G, I, N } from './h';

const SQS = 'Res_Amazon-Simple-Queue-Service_Queue';
const MSG = 'Res_Amazon-Simple-Queue-Service_Message';
const TOPIC = 'Res_Amazon-Simple-Notification-Service_Topic';
const SNS = 'Arch_Amazon-Simple-Notification-Service';
const EC2 = 'Res_Amazon-EC2_Instance';
const APP = 'Res_Generic-Application';
const LAMBDA = 'Arch_AWS-Lambda';
const ALARM = 'Res_Amazon-CloudWatch_Alarm';
const S3 = 'Arch_Amazon-Simple-Storage-Service';
const RULE = 'Res_Amazon-EventBridge_Rule';
const SFN = 'Arch_AWS-Step-Functions';
const BROKER = 'Res_Amazon-MQ_Broker';
const SES = 'Arch_Amazon-Simple-Email-Service';

export const integrationDiagrams: Diagram[] = [
  // ---------------- SQS ----------------
  {
    id: 'sqs-decouple-asg',
    serviceId: 'sqs',
    title: 'Decouple with SQS: workers scale on queue length',
    caption:
      'The web tier drops each request into an SQS queue and returns fast. Workers in an Auto Scaling group poll the queue, write to the database, then delete the message. ' +
      'A CloudWatch alarm on queue length (ApproximateNumberOfMessages) scales the workers out and in. ' +
      'Exam hint: "sudden spike", "must not lose requests", "database overloaded" -> SQS buffer + ASG on queue length.',
    nodes: [
      I('web', 0, 140, 'Res_Amazon-EC2_Instances', 'Web tier', 'ASG behind an ALB', { w: 170 }),
      I('q', 250, 140, SQS, 'SQS queue', 'buffers requests'),
      G('asg', 'asg', 500, 80, 400, 180, 'Auto Scaling group: workers'),
      I('w1', 520, 125, EC2, 'Worker EC2'),
      I('w2', 730, 125, EC2, 'Worker EC2'),
      I('db', 980, 140, 'Arch_Amazon-RDS', 'Database', 'RDS / Aurora'),
      I('cw', 230, 380, ALARM, 'CloudWatch alarm', 'queue length > 1,000', { w: 190 }),
      N('del', 980, 320, 200, 'Delete the message only after it is processed.'),
    ],
    edges: [
      E('web', 'q', '1. send'),
      E('asg', 'q', '2. poll'),
      E('asg', 'db', '3. write'),
      E('q', 'cw', 'queue length metric', { dashed: true, from: 'b', to: 't' }),
      E('cw', 'asg', 'scale out / in', { from: 'r', to: 'b' }),
    ],
  },
  {
    id: 'sqs-dlq',
    serviceId: 'sqs',
    title: 'Dead-letter queue for messages that keep failing',
    caption:
      'A consumer that cannot process a message does not delete it, so it comes back after the visibility timeout. ' +
      'After maxReceiveCount receives (here 3), SQS moves it to the dead-letter queue, so one bad message does not block the rest. ' +
      'An alarm on the DLQ tells the team; after the fix, redrive moves the messages back to the source queue.',
    nodes: [
      I('prod', 0, 100, APP, 'Producer'),
      I('q', 240, 100, SQS, 'Source queue', 'maxReceiveCount = 3'),
      I('cons', 560, 100, LAMBDA, 'Consumer', 'bug: fails on message', { tone: 'bad' }),
      I('dlq', 420, 340, SQS, 'Dead-letter queue', 'same type as source', { tone: 'bad' }),
      I('cw', 680, 340, ALARM, 'CloudWatch alarm', 'DLQ messages > 0'),
      I('eng', 940, 340, 'Res_User', 'Engineer', 'debug and fix code'),
      N('ret', 790, 100, 210, 'Give the DLQ a longer retention than the source queue.'),
    ],
    edges: [
      E('prod', 'q', '1. send'),
      E('q', 'cons', '2. receive, fails x3', { tone: 'bad' }),
      E('q', 'dlq', '3. moved to DLQ', { from: 'r', to: 't', tone: 'bad' }),
      E('dlq', 'cw', '4. metric'),
      E('cw', 'eng', '5. notify'),
      E('dlq', 'q', '6. redrive after fix', { dashed: true, tone: 'good', from: 'l', to: 'b' }),
    ],
  },
  {
    id: 'sqs-fifo-groups',
    serviceId: 'sqs',
    title: 'FIFO queue: order per message group, parallel across groups',
    caption:
      'Every message to a FIFO queue carries a message group ID (here, the customer). Messages in one group come out strictly in order, one consumer at a time. ' +
      'Different groups are handed to different consumers in parallel. A deduplication ID seen again within 5 minutes is dropped. ' +
      'Exam hint: "order + no duplicates" -> FIFO (name ends in .fifo); more group IDs = more parallel consumers.',
    nodes: [
      I('prod', 0, 170, APP, 'Producer', 'group ID + dedup ID', { w: 180 }),
      G('fifo', 'plain', 270, 0, 260, 440, 'FIFO queue: orders.fifo'),
      I('ga', 300, 50, MSG, 'Group: customer-A', 'A1 -> A2 -> A3', { w: 200 }),
      I('gb', 300, 180, MSG, 'Group: customer-B', 'B1 -> B2', { w: 200 }),
      I('gc', 300, 310, MSG, 'Group: customer-C', 'C1 -> C2 -> C3', { w: 200 }),
      I('c1', 640, 50, EC2, 'Consumer 1', 'group A, in order'),
      I('c2', 640, 180, EC2, 'Consumer 2', 'group B, in order'),
      I('c3', 640, 310, EC2, 'Consumer 3', 'group C, in order'),
      N('dup', 0, 330, 210, 'Same dedup ID within 5 min = dropped (exactly-once send).'),
    ],
    edges: [
      E('prod', 'fifo', '1. send'),
      E('ga', 'c1', '2. in order'),
      E('gb', 'c2', '2. in order'),
      E('gc', 'c3', '2. in order'),
    ],
  },

  // ---------------- SNS ----------------
  {
    id: 'sns-fanout',
    serviceId: 'sns',
    title: 'Fan-out: one SNS topic to many SQS queues',
    caption:
      'Publish once to an SNS topic; every subscriber gets its own copy. Each SQS queue lets its service work at its own pace and keeps messages if it is down. ' +
      'S3 allows one event rule per event type and prefix, so to reach many targets send the S3 event to SNS and fan out. ' +
      'Each queue\'s access policy must allow the topic to send to it.',
    nodes: [
      I('s3', 0, 40, S3, 'S3 bucket', 'event: object created'),
      I('order', 0, 290, APP, 'Order service', 'publishes "order placed"', { w: 190 }),
      I('topic', 290, 165, TOPIC, 'SNS topic', 'orders'),
      I('q1', 560, 0, SQS, 'SQS: fraud queue', undefined, { w: 170 }),
      I('q2', 560, 165, SQS, 'SQS: shipping queue', undefined, { w: 170 }),
      I('lam', 560, 330, LAMBDA, 'Lambda', 'send receipt', { w: 170 }),
      I('f1', 810, 0, EC2, 'Fraud service'),
      I('s1', 810, 165, EC2, 'Shipping service'),
      N('pol', 810, 330, 200, 'SQS access policy must allow SNS to SendMessage.'),
    ],
    edges: [
      E('s3', 'topic', '1. S3 event'),
      E('order', 'topic', '1. publish'),
      E('topic', 'q1', '2. copy'),
      E('topic', 'q2', '2. copy'),
      E('topic', 'lam', '2. copy'),
      E('q1', 'f1', '3. poll'),
      E('q2', 's1', '3. poll'),
    ],
  },
  {
    id: 'sns-filtering',
    serviceId: 'sns',
    title: 'SNS message filtering: one topic, each subscriber gets a subset',
    caption:
      'The order service publishes every order event to one topic. A JSON filter policy on each subscription picks which messages that subscriber gets. ' +
      'A subscription with no filter policy gets everything, here sent through Firehose to S3 as an archive. ' +
      'Exam hint: different subscribers need different subsets -> filter policies, not more topics.',
    nodes: [
      I('pub', 0, 175, APP, 'Order service', 'message attr: State', { w: 180 }),
      I('topic', 280, 175, TOPIC, 'SNS topic', 'orders'),
      I('q1', 620, 0, SQS, 'Placed orders queue', undefined, { w: 190 }),
      I('q2', 620, 175, SQS, 'Cancelled orders queue', undefined, { w: 190 }),
      I('fh', 620, 350, 'Arch_Amazon-Data-Firehose', 'Data Firehose', 'no filter policy', { w: 190 }),
      I('s3', 890, 350, S3, 'S3 bucket', 'all orders archive'),
      N('rule', 0, 370, 230, 'No filter policy = the subscriber gets every message.'),
    ],
    edges: [
      E('pub', 'topic', '1. publish'),
      E('topic', 'q1', 'State = Placed'),
      E('topic', 'q2', 'State = Cancelled'),
      E('topic', 'fh', 'all messages'),
      E('fh', 's3', 'deliver'),
    ],
  },

  // ---------------- EventBridge ----------------
  {
    id: 'eventbridge-rules',
    serviceId: 'eventbridge',
    title: 'EventBridge: sources -> event bus -> rules -> targets',
    caption:
      'AWS services, CloudTrail API calls, schedules and SaaS partners send events to an event bus. A rule matches an event pattern (or runs on a cron / rate schedule) and sends matching events to targets. ' +
      'One rule can have several targets. SaaS events land on a partner event bus. ' +
      'Exam hint: react to any API call = CloudTrail + EventBridge rule.',
    nodes: [
      I('aws', 0, 0, 'Res_Amazon-EventBridge-Event', 'AWS service events', 'EC2 state change, S3', { w: 170 }),
      I('ct', 0, 140, 'Arch_AWS-CloudTrail', 'CloudTrail', 'any API call', { w: 170 }),
      I('sch', 0, 280, 'Res_Amazon-EventBridge_Scheduler', 'Schedule', 'cron / rate', { w: 170 }),
      I('saas', 0, 420, 'Res_Amazon-EventBridge_Saas-Partner-Event', 'SaaS partner', 'Zendesk, Datadog', { w: 170 }),
      I('bus', 290, 210, 'Res_Amazon-EventBridge_Default-Event-Bus', 'Event bus', 'default / partner / custom', { w: 190 }),
      I('rule', 580, 210, RULE, 'Rule', 'event pattern match'),
      I('lam', 840, 0, LAMBDA, 'Lambda'),
      I('sqs', 840, 140, SQS, 'SQS queue'),
      I('sfn', 840, 280, SFN, 'Step Functions'),
      I('sns', 840, 420, SNS, 'SNS topic', 'email alert'),
      N('ex', 290, 420, 230, 'Example: root user sign-in -> rule -> SNS -> email.'),
    ],
    edges: [
      E('aws', 'bus', '1. events'),
      E('ct', 'bus'),
      E('sch', 'bus'),
      E('saas', 'bus'),
      E('bus', 'rule', '2. match'),
      E('rule', 'lam', '3. targets'),
      E('rule', 'sqs'),
      E('rule', 'sfn'),
      E('rule', 'sns'),
    ],
  },
  {
    id: 'eventbridge-cross-account',
    serviceId: 'eventbridge',
    title: 'Central event bus: member accounts send events to one account',
    caption:
      'Each member account has a rule whose target is the event bus in a central account. ' +
      'The central bus has a resource-based policy that allows those accounts (or the whole organization) to PutEvents. ' +
      'One rule in the central account then alerts the team, so security events from all accounts are handled in one place.',
    nodes: [
      G('acA', 'plain', 0, 0, 230, 160, 'Member account A'),
      I('a', 30, 45, 'Res_Amazon-EventBridge_Default-Event-Bus', 'Default event bus', 'rule target: central bus', { w: 170 }),
      G('acB', 'plain', 0, 220, 230, 160, 'Member account B'),
      I('b', 30, 265, 'Res_Amazon-EventBridge_Default-Event-Bus', 'Default event bus', 'rule target: central bus', { w: 170 }),
      G('central', 'plain', 360, 60, 760, 240, 'Central (security) account'),
      I('cbus', 390, 140, 'Res_Amazon-EventBridge_Custom-Event-Bus', 'Central event bus', 'policy: allow org accounts', { w: 190 }),
      I('rule', 675, 140, RULE, 'Rule', 'e.g. root sign-in', { w: 170 }),
      I('sns', 940, 140, SNS, 'SNS topic'),
      I('team', 1225, 140, 'Res_Users', 'Security team', 'email alert'),
      N('pol', 360, 340, 300, 'The central bus needs a resource-based policy that lets other accounts PutEvents.'),
    ],
    edges: [
      E('a', 'cbus', '1. PutEvents'),
      E('b', 'cbus', '1. PutEvents'),
      E('cbus', 'rule', '2. match'),
      E('rule', 'sns', '3. alert'),
      E('sns', 'team', '4. email'),
    ],
  },

  // ---------------- Step Functions ----------------
  {
    id: 'sfn-order-workflow',
    serviceId: 'step-functions',
    title: 'Step Functions order workflow with retry and human approval',
    caption:
      'API Gateway or an EventBridge rule starts the state machine. A Choice state sends bad orders to Fail; payment retries on errors and a Catch sends a final failure to Fail too. ' +
      'The approval step pauses with a task token until a manager calls SendTaskSuccess. Then the order ships and SNS tells the customer. ' +
      'Exam hint: orchestration with retries, branches and human approval -> Step Functions.',
    nodes: [
      I('api', 0, 150, 'Arch_Amazon-API-Gateway', 'API Gateway', 'POST /orders'),
      I('eb', 0, 300, 'Arch_Amazon-EventBridge', 'EventBridge rule', 'or event trigger'),
      I('cust', 0, 470, 'Res_Users', 'Customer'),
      G('sm', 'plain', 280, 0, 720, 580, 'Step Functions state machine'),
      I('fail', 540, 45, SFN, 'Fail state', 'order rejected', { tone: 'bad' }),
      I('val', 320, 230, LAMBDA, 'Validate order', 'Lambda task'),
      I('choice', 540, 230, SFN, 'Choice state', 'valid?'),
      I('pay', 790, 230, LAMBDA, 'Take payment', 'Retry 3x, backoff', { w: 170 }),
      I('appr', 790, 440, SFN, 'Wait for approval', '.waitForTaskToken', { w: 170 }),
      I('ship', 540, 440, LAMBDA, 'Ship order', 'Lambda task'),
      I('notify', 320, 440, SNS, 'Notify', 'SNS publish'),
      I('mgr', 1100, 440, 'Res_User', 'Manager', 'SendTaskSuccess(token)', { w: 170 }),
    ],
    edges: [
      E('api', 'val', '1. start'),
      E('eb', 'val', '1. start'),
      E('val', 'choice', '2.'),
      E('choice', 'fail', 'invalid', { tone: 'bad', from: 't', to: 'b' }),
      E('choice', 'pay', '3. valid'),
      E('pay', 'fail', 'Catch: still failing', { tone: 'bad', dashed: true, from: 't', to: 'r' }),
      E('pay', 'appr', '4. paid', { from: 'b', to: 't' }),
      E('mgr', 'appr', 'approve'),
      E('appr', 'ship', '5. go'),
      E('ship', 'notify', '6.'),
      E('notify', 'cust', '7. email / SMS'),
    ],
  },

  // ---------------- Amazon MQ ----------------
  {
    id: 'mq-active-standby',
    serviceId: 'mq',
    title: 'Amazon MQ: active/standby brokers across 2 AZs',
    caption:
      'An on-premises app already speaks open protocols (AMQP, MQTT, STOMP, OpenWire, WSS), so it moves to Amazon MQ without code changes. ' +
      'One broker is active in AZ a, a standby waits in AZ b. Both use Amazon EFS as shared storage (ActiveMQ), so after failover the standby has the same messages. ' +
      'Exam hint: migrate a broker-based app as is -> Amazon MQ; new cloud-native app -> SQS / SNS.',
    nodes: [
      G('dc', 'onprem', 0, 60, 220, 180, 'On-premises'),
      I('app', 35, 110, 'Res_Server', 'Existing app', 'AMQP / MQTT / STOMP'),
      G('region', 'region', 370, 0, 660, 480, 'Region'),
      G('aza', 'az', 400, 40, 230, 180, 'AZ a'),
      I('act', 440, 90, BROKER, 'Active broker', 'ActiveMQ'),
      G('azb', 'az', 400, 270, 230, 180, 'AZ b'),
      I('sb', 440, 320, BROKER, 'Standby broker', 'takes over on failure'),
      I('efs', 800, 205, 'Arch_Amazon-EFS', 'Amazon EFS', 'shared storage, multi-AZ', { w: 190 }),
    ],
    edges: [
      E('app', 'act', '1. same protocols'),
      E('act', 'efs', '2. store messages', { to: 't' }),
      E('sb', 'efs', 'mounted, waiting', { dashed: true, to: 'b' }),
      E('act', 'sb', 'failover', { dashed: true, tone: 'bad', from: 'b', to: 't' }),
      E('app', 'sb', 'after failover', { dashed: true }),
    ],
  },

  // ---------------- AppFlow ----------------
  {
    id: 'appflow-saas',
    serviceId: 'appflow',
    title: 'AppFlow: SaaS data into S3 and Redshift, no code',
    caption:
      'AppFlow pulls data from SaaS apps such as Salesforce, Slack or SAP. A flow runs on a schedule, on an event, or on demand, and can filter, map and validate fields. ' +
      'It lands the data in S3 (or straight into Redshift) for analytics. Data is encrypted and can go over PrivateLink. ' +
      'Exam hint: "Salesforce data into S3 / Redshift without code" -> AppFlow.',
    nodes: [
      G('saas', 'cloud', 0, 0, 210, 470, 'SaaS apps'),
      I('sf', 30, 45, APP, 'Salesforce'),
      I('sl', 30, 190, APP, 'Slack'),
      I('sap', 30, 335, APP, 'SAP'),
      I('af', 300, 190, 'Arch_Amazon-AppFlow', 'Amazon AppFlow', 'schedule / event / on demand', { w: 200 }),
      I('s3', 640, 190, S3, 'S3 bucket', 'data lake'),
      I('rs', 900, 40, 'Arch_Amazon-Redshift', 'Redshift', 'data warehouse'),
      I('ath', 900, 340, 'Arch_Amazon-Athena', 'Athena / QuickSight', 'query and dashboards', { w: 180 }),
      N('pl', 300, 380, 200, 'Encrypted; can run over PrivateLink.'),
    ],
    edges: [
      E('saas', 'af', '1. pull'),
      E('af', 's3', '2. filter, map'),
      E('af', 'rs', 'or direct', { dashed: true, from: 't', to: 'l' }),
      E('s3', 'rs', '3. load', { from: 't', to: 'b' }),
      E('s3', 'ath', '3. query'),
    ],
  },

  // ---------------- SES ----------------
  {
    id: 'ses-email',
    serviceId: 'ses',
    title: 'SES: send email, handle bounces, receive email',
    caption:
      'The app sends through the SES API or SMTP from a verified domain signed with DKIM and SPF. ' +
      'Bounces and complaints are published to an SNS topic; a Lambda removes bad addresses to protect sender reputation. ' +
      'SES can also receive email: a receipt rule stores it in S3 or calls Lambda.',
    nodes: [
      I('app', 0, 40, APP, 'Your app', 'SES API or SMTP'),
      I('ses', 250, 40, SES, 'Amazon SES', 'verified domain, DKIM, SPF', { w: 190 }),
      I('rc', 560, 40, 'Res_Users', 'Recipients'),
      I('sns', 270, 270, SNS, 'SNS topic', 'bounces, complaints'),
      I('lam', 560, 270, LAMBDA, 'Lambda', 'drop bad addresses'),
      I('ext', 0, 480, 'Res_User', 'External sender'),
      I('rule', 250, 480, SES, 'SES receipt rule', 'inbound email', { w: 190 }),
      I('s3', 560, 480, S3, 'S3 bucket', 'stored mail, then Lambda'),
      N('sbx', 800, 40, 210, 'New accounts start in the sandbox: verified recipients only.'),
    ],
    edges: [
      E('app', 'ses', '1. send'),
      E('ses', 'rc', '2. deliver'),
      E('ses', 'sns', '3. bounce / complaint', { from: 'b', to: 't', tone: 'bad' }),
      E('sns', 'lam', '4. handle'),
      E('ext', 'rule', 'inbound', { dashed: true }),
      E('rule', 's3', 'store', { dashed: true }),
    ],
  },

  // ---------------- Amplify ----------------
  {
    id: 'amplify-web-app',
    serviceId: 'amplify',
    title: 'Amplify: Git push to a hosted web app with a backend',
    caption:
      'A git push triggers Amplify Hosting to build and deploy the frontend, served through CloudFront. ' +
      'The Amplify CLI creates the backend from services you know: Cognito for sign-in, AppSync or API Gateway for the API, DynamoDB for data, S3 for files. ' +
      'Exam hint: full-stack web / mobile app fast, "Elastic Beanstalk for web and mobile" -> Amplify.',
    nodes: [
      I('dev', 0, 40, 'Res_User', 'Developer'),
      I('git', 260, 40, 'Res_Git-Repository', 'Git repo', 'GitHub / CodeCommit'),
      I('host', 530, 40, 'Arch_AWS-Amplify', 'Amplify Hosting', 'build + deploy (CI/CD)', { w: 180 }),
      I('cf', 820, 40, 'Arch_Amazon-CloudFront', 'CloudFront', 'serves the frontend'),
      I('users', 1080, 40, 'Res_Users', 'Users', 'web / mobile app'),
      G('be', 'plain', 260, 210, 930, 170, 'Backend (made by Amplify CLI)'),
      I('cog', 290, 255, 'Arch_Amazon-Cognito', 'Cognito', 'sign-in'),
      I('api', 520, 255, 'Arch_AWS-AppSync', 'AppSync / API GW', 'GraphQL or REST'),
      I('ddb', 790, 255, 'Arch_Amazon-DynamoDB', 'DynamoDB', 'app data'),
      I('s3', 1010, 255, S3, 'S3', 'user files'),
    ],
    edges: [
      E('dev', 'git', '1. git push'),
      E('git', 'host', '2. build'),
      E('host', 'cf', '3. deploy'),
      E('cf', 'users', '4. serve'),
      E('users', 'api', '5. API calls', { from: 'b', to: 't' }),
      E('api', 'cog', 'auth'),
      E('api', 'ddb', 'read / write'),
      E('users', 's3', 'files', { dashed: true, from: 'b', to: 't' }),
    ],
  },
];
