import type { Service } from '../../types';

export const integrationServices: Service[] = [
  // ---------- SQS ----------
  {
    id: 'sqs',
    name: 'Amazon Simple Queue Service',
    short: 'SQS',
    icon: 'Arch_Amazon-Simple-Queue-Service',
    job: 'integration',
    home: 'region',
    status: 'full',
    notes: 'SQS',
    touches: [
      { scope: 'onprem', why: 'On-premises servers can be producers or consumers over the HTTPS API' },
      { scope: 'vpc', why: 'Consumers usually run on EC2 in an Auto Scaling group inside your VPC' },
    ],
    oneLine:
      'A message queue. Producers drop messages in, consumers pull them out, process, then delete. ' +
      'The standard answer for "decouple" on the exam.',
    where:
      'Regional, fully managed, no servers. A queue lives in one region. ' +
      'Consumers pull (poll) the queue: SQS never pushes to them.',
    variants: [
      {
        title: 'Queue types',
        rows: [
          { name: 'Standard queue', pick: 'Default. Max throughput, order and duplicates do not matter', note: 'Unlimited throughput. At-least-once delivery (duplicates possible). Best-effort order' },
          { name: 'FIFO queue', short: 'FIFO', pick: 'Order matters and no duplicates allowed', note: 'Name must end in .fifo. Order kept per message group ID. Exactly-once processing with a deduplication ID (5-minute window) or content-based deduplication' },
          { name: 'FIFO high throughput mode', pick: 'FIFO, but more than 3,000 messages/s needed', note: 'Raises FIFO limits a lot (up to 70,000 per second in some regions)' },
        ],
      },
      {
        title: 'Settings that come up',
        rows: [
          { name: 'Visibility timeout', pick: 'Hide a received message from others while one consumer works on it', note: 'Default 30 s, 0 s to 12 h. Not deleted in time -> it shows up again (duplicate). Consumer can extend with ChangeMessageVisibility' },
          { name: 'Long polling', pick: 'Always prefer it: fewer API calls, lower cost, lower latency', note: 'Wait 1 to 20 s (20 s best) for a message. Set on the queue or per call with WaitTimeSeconds' },
          { name: 'Short polling', pick: 'Rarely. Returns at once even if the queue is empty', note: 'Many empty responses = more API calls and cost' },
          { name: 'Delivery delay (delay queue)', pick: 'Consumers must not see new messages straight away', note: 'Up to 15 minutes' },
          { name: 'Dead-letter queue', short: 'DLQ', pick: 'Park messages that keep failing so they stop looping', note: 'After a set number of receives (redrive policy) the message moves to the DLQ for debugging' },
          { name: 'Message retention', pick: 'How long unread messages are kept', note: 'Default 4 days, max 14 days. Then lost' },
        ],
      },
      {
        title: 'Encryption and access',
        rows: [
          { name: 'SSE-SQS', pick: 'Default encryption at rest, key owned by SQS', note: 'Like SSE-S3' },
          { name: 'SSE-KMS', pick: 'You need your own key or key audit', note: 'aws/sqs key or your own KMS key. Data key reuse period cuts KMS calls' },
          { name: 'SQS access policy', pick: 'Cross-account access, or let SNS / S3 events write to the queue', note: 'Resource policy, like an S3 bucket policy' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon SNS', serviceId: 'sns', diff: 'SNS pushes one message to many subscribers and keeps nothing. SQS holds messages until one consumer pulls and deletes them.' },
      { name: 'Amazon Kinesis Data Streams', serviceId: 'kinesis-data-streams', diff: 'Real-time stream with replay (up to 365 days) and order per shard. SQS messages are gone once deleted.' },
      { name: 'Amazon MQ', serviceId: 'mq', diff: 'Managed RabbitMQ/ActiveMQ for open protocols (AMQP, MQTT...). Scales less than SQS. Pick it to move an existing app without code changes.' },
      { name: 'Amazon EventBridge', serviceId: 'eventbridge', diff: 'Routes events by rules to many targets. It does not hold work for consumers to pull.' },
    ],
    numbers: [
      { label: 'Retention', value: '4 days default, max 14 days' },
      { label: 'Visibility timeout', value: '30 s default, 0 s to 12 h' },
      { label: 'Long polling wait', value: '1 to 20 s' },
      { label: 'Message size', value: 'max 1 MiB (up to 2 GB via S3 with the Extended Client Library)' },
      { label: 'Messages per poll', value: 'up to 10' },
      { label: 'FIFO throughput', value: '300 msg/s, 3,000 msg/s with batching (more with high throughput mode)' },
      { label: 'FIFO deduplication window', value: '5 minutes' },
      { label: 'Queue name', value: 'max 80 characters, .fifo suffix counts' },
      { label: 'Delivery delay', value: 'up to 15 minutes' },
    ],
    tips: [
      '"Decouple", "sudden spike", "must not lose requests" -> SQS.',
      'Scale EC2 consumers on queue length: CloudWatch metric ApproximateNumberOfMessages -> alarm -> Auto Scaling group.',
      'Too many writes for the database -> put SQS in front as a buffer. Delete the message only after the insert works.',
      'Message processed twice -> visibility timeout too short. Fix with ChangeMessageVisibility.',
      'Too many empty receives / high API cost -> long polling (WaitTimeSeconds up to 20).',
      'Order + no duplicates -> FIFO queue (name ends in .fifo).',
      'Standard queue must become FIFO -> cannot convert. Create a new FIFO queue and move producers and consumers.',
    ],
    diagrams: ['sqs-decouple-asg', 'sqs-dlq', 'sqs-fifo-groups'],
    links: [
      { to: 'asg', kind: 'uses', label: 'scale consumers' },
      { to: 'lambda', kind: 'sends', label: 'Lambda consumer' },
      { to: 'cloudwatch', kind: 'sends', label: 'queue length' },
      { to: 'kms', kind: 'uses', label: 'SSE-KMS' },
      { to: 'kinesis-data-streams', kind: 'alternative', label: 'streaming' },
    ],
    aliases: ['queue', 'Simple Queue Service', 'dead-letter queue', 'delay queue', 'decoupling'],
  },

  // ---------- SNS ----------
  {
    id: 'sns',
    name: 'Amazon Simple Notification Service',
    short: 'SNS',
    icon: 'Arch_Amazon-Simple-Notification-Service',
    job: 'integration',
    home: 'region',
    status: 'full',
    notes: 'SNS',
    oneLine:
      'Publish/subscribe (pub/sub). Publish once to a topic and every subscriber gets a copy pushed to it.',
    where:
      'Regional, fully managed. A topic lives in one region but can deliver to SQS queues in other regions if permissions allow. ' +
      'SNS pushes: subscribers do not poll. Messages are not stored: undelivered data can be lost.',
    variants: [
      {
        title: 'Topic types',
        rows: [
          { name: 'Standard topic', pick: 'Default. Many subscriber types, highest throughput', note: 'Best-effort order, at-least-once delivery' },
          { name: 'FIFO topic', short: 'FIFO', pick: 'Fan-out that must keep order and drop duplicates', note: 'Name ends in .fifo. Order per message group ID. Deduplication ID or content-based. Only SQS queues (standard or FIFO) can subscribe' },
        ],
      },
      {
        title: 'Subscriber types (protocols)',
        rows: [
          { name: 'SQS', pick: 'Fan-out with storage and retries', note: 'Queue access policy must allow the topic to write' },
          { name: 'Lambda', pick: 'Run code on each message' },
          { name: 'Amazon Data Firehose', pick: 'Save messages to S3, Redshift and other Firehose targets' },
          { name: 'HTTP / HTTPS', pick: 'Call your own web endpoint' },
          { name: 'Email / Email-JSON', pick: 'Simple alerts to people', note: 'Recipient must confirm the subscription first' },
          { name: 'SMS / mobile push', pick: 'Text messages, app push (Apple APNS, Google, Amazon ADM)', note: 'Mobile push uses a platform application and endpoint' },
        ],
      },
      {
        title: 'Patterns and options',
        rows: [
          { name: 'Fan-out (SNS + SQS)', pick: 'Many services must each get every message, with no loss', note: 'Topic -> many SQS queues. Add queues later without touching the producer' },
          { name: 'Message filtering', pick: 'Each subscriber needs only part of the messages', note: 'JSON filter policy on the subscription. No policy = gets everything. Works on FIFO too' },
          { name: 'Encryption', pick: 'Data at rest must be encrypted', note: 'HTTPS in flight, KMS at rest, client-side optional' },
          { name: 'SNS access policy', pick: 'Cross-account publish, or let S3 events write to the topic', note: 'Resource policy, like an S3 bucket policy' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon SQS', serviceId: 'sqs', diff: 'SQS stores messages and consumers pull them. SNS pushes copies to many subscribers and stores nothing.' },
      { name: 'Amazon EventBridge', serviceId: 'eventbridge', diff: 'EventBridge matches events by rules, takes SaaS events, has archive/replay and schedules. SNS is simple fan-out by topic.' },
      { name: 'Amazon Kinesis Data Streams', serviceId: 'kinesis-data-streams', diff: 'Stream with storage and replay for real-time big data. SNS keeps nothing.' },
      { name: 'Amazon SES / Pinpoint', serviceId: 'ses', diff: 'SES is for real email at scale (marketing, bulk). SNS email is for simple alerts.' },
    ],
    numbers: [
      { label: 'Subscriptions per topic', value: 'about 12.5 million (limits are not tested)' },
      { label: 'Topics per account', value: '100,000 (can raise)' },
      { label: 'FIFO topic throughput', value: 'like SQS FIFO (lecture: about 300 publishes/s)' },
    ],
    tips: [
      'One event, many receivers -> SNS. Each receiver needs its own buffer -> SNS + SQS fan-out.',
      'Fan-out + order + no duplicates -> SNS FIFO topic -> SQS FIFO queues.',
      'One S3 event to many queues -> S3 event -> SNS topic -> many SQS queues (S3 allows one rule per event type + prefix).',
      'Subscribers want different subsets -> filter policy, not more topics.',
      'Save topic messages to S3 -> SNS -> Firehose -> S3.',
      'Lambda on a FIFO topic -> subscribe an SQS FIFO queue, trigger Lambda from the queue.',
    ],
    diagrams: ['sns-fanout', 'sns-filtering'],
    links: [
      { to: 'sqs', kind: 'sends', label: 'fan-out' },
      { to: 'lambda', kind: 'sends', label: 'invokes' },
      { to: 'firehose', kind: 'sends', label: 'to S3' },
      { to: 'kms', kind: 'uses', label: 'encryption' },
    ],
    aliases: ['pub/sub', 'pubsub', 'topic', 'fan-out', 'fanout', 'push notification', 'Simple Notification Service'],
  },

  // ---------- EventBridge ----------
  {
    id: 'eventbridge',
    name: 'Amazon EventBridge',
    icon: 'Arch_Amazon-EventBridge',
    job: 'integration',
    home: 'region',
    status: 'full',
    notes: 'EventBridge',
    touches: [
      { scope: 'global', why: 'Cross-account and cross-region: a central bus in an AWS Organization can take events from other accounts' },
    ],
    oneLine:
      'Event router (was CloudWatch Events). Catches events or runs on a schedule, matches them with rules, and sends them to targets.',
    where:
      'Regional. Each region has its own default event bus. ' +
      'Events from other accounts or regions need a resource-based policy on the bus.',
    variants: [
      {
        title: 'Event bus types',
        rows: [
          { name: 'Default event bus', pick: 'React to AWS service events (EC2 state change, S3 upload, CodeBuild failure...)', note: 'One per region, already there' },
          { name: 'Partner event bus', pick: 'React to SaaS events (Zendesk, Datadog, Auth0...)', note: 'Events from outside AWS' },
          { name: 'Custom event bus', pick: 'Your own apps send their own events', note: 'Same rules and targets as the others' },
        ],
      },
      {
        title: 'Ways to trigger',
        rows: [
          { name: 'Event pattern rule', pick: 'React when something happens', note: 'Filter on the event JSON, e.g. state = terminated -> SNS' },
          { name: 'Schedule (cron or rate)', pick: 'Run a job at set times, e.g. Lambda every hour', note: 'Old way: a schedule rule on a bus' },
          { name: 'EventBridge Scheduler', pick: 'Newer scheduler: one-time or recurring jobs', note: 'Cron-based or rate-based, optional flexible time window' },
          { name: 'CloudTrail API call events', pick: 'Alert on any API call, e.g. DeleteTable, AssumeRole, AuthorizeSecurityGroupIngress', note: 'CloudTrail logs the call, it arrives on the bus, a rule matches it' },
        ],
      },
      {
        title: 'Extra features',
        rows: [
          { name: 'Archive and replay', pick: 'Keep events, replay them to debug or retest a fixed function', note: 'Archive all or a filtered set. Retention fixed or forever' },
          { name: 'Schema Registry', pick: 'Developers need code that knows the event shape', note: 'Infers event schemas, versions them, generates code' },
          { name: 'Pipes', pick: 'Point-to-point: one source -> one target', note: 'Optional filter and enrichment in the middle' },
          { name: 'API destinations', pick: 'Send events to an external HTTP endpoint' },
          { name: 'Target retry + dead-letter queue', pick: 'Do not lose events when a target fails', note: 'DLQ is an SQS queue' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon SNS', serviceId: 'sns', diff: 'SNS is simple pub/sub by topic. EventBridge filters by rules, has SaaS sources, schedules, archive/replay.' },
      { name: 'Amazon CloudWatch alarms', serviceId: 'cloudwatch', diff: 'Alarms watch metric numbers. EventBridge reacts to events (state changes, API calls).' },
      { name: 'AWS CloudTrail', serviceId: 'cloudtrail', diff: 'CloudTrail records API calls. EventBridge reacts to them in near real time.' },
      { name: 'AWS Step Functions', serviceId: 'step-functions', diff: 'Step Functions runs a multi-step workflow. EventBridge only routes one event to targets.' },
    ],
    numbers: [
      { label: 'Default buses', value: 'one per region' },
      { label: 'Archive retention', value: 'fixed days or forever' },
    ],
    tips: [
      '"CloudWatch Events" in an old question = EventBridge.',
      'Run a Lambda on a cron / every N hours (serverless) -> EventBridge schedule.',
      'Alert on any API call (e.g. root sign-in, table deleted) -> CloudTrail + EventBridge rule -> SNS.',
      'React to SaaS app events (Zendesk, Datadog) -> partner event bus.',
      'Events from many accounts in one place -> central bus + resource-based policy.',
      'Replay past events -> archive and replay.',
    ],
    diagrams: ['eventbridge-rules', 'eventbridge-cross-account'],
    links: [
      { to: 'cloudtrail', kind: 'uses', label: 'API call events' },
      { to: 'lambda', kind: 'sends', label: 'target' },
      { to: 'sns', kind: 'sends', label: 'target' },
      { to: 'sqs', kind: 'sends', label: 'target' },
      { to: 'step-functions', kind: 'sends', label: 'starts workflow' },
    ],
    aliases: ['CloudWatch Events', 'event bus', 'cron', 'EventBridge Scheduler', 'EventBridge Pipes', 'Schema Registry'],
  },

  // ---------- Step Functions ----------
  {
    id: 'step-functions',
    name: 'AWS Step Functions',
    icon: 'Arch_AWS-Step-Functions',
    job: 'integration',
    home: 'region',
    status: 'full',
    notes: 'API Gateway, Step Functions & Cognito',
    oneLine:
      'Serverless visual workflow. Draw the steps as a graph and it runs them: in order, in parallel, with conditions, retries and error handling.',
    where:
      'Regional, serverless. Mostly orchestrates Lambda, but can also call ECS tasks, EC2, SQS, API Gateway, on-premises servers and many AWS APIs.',
    variants: [
      {
        title: 'Workflow types',
        rows: [
          { name: 'Standard workflow', pick: 'Long-running or auditable jobs, human approval steps', note: 'Can run up to 1 year. Exactly-once step execution' },
          { name: 'Express workflow', pick: 'Short, very high-volume jobs (event or stream processing)', note: 'Up to 5 minutes per run. At-least-once (async) or at-most-once (sync)' },
        ],
      },
      {
        title: 'What a workflow can do',
        rows: [
          { name: 'Sequence and parallel', pick: 'Steps one after another, or many at once' },
          { name: 'Conditions (choice)', pick: 'Branch on the result of a step' },
          { name: 'Retries, catch, timeouts', pick: 'Handle failures without writing that code in each Lambda' },
          { name: 'Human approval', pick: 'Pause until a person says yes (continue) or no (fail)' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Lambda', serviceId: 'lambda', diff: 'Lambda runs one function (max 15 min). Step Functions chains many steps and handles errors between them.' },
      { name: 'Amazon EventBridge', serviceId: 'eventbridge', diff: 'EventBridge routes one event to targets. No multi-step state.' },
      { name: 'Amazon SQS', serviceId: 'sqs', diff: 'SQS buffers work between two parts. It does not define the order of many steps.' },
    ],
    numbers: [
      { label: 'Standard workflow', value: 'up to 1 year per run' },
      { label: 'Express workflow', value: 'up to 5 minutes per run' },
    ],
    tips: [
      'Orchestrate many Lambda functions with retries, branches and approvals -> Step Functions.',
      'Human approval step in a serverless process -> Step Functions.',
      'Use cases in questions: order fulfillment, data processing pipelines, multi-step web app logic.',
      'Do not chain Lambdas calling each other directly: use Step Functions.',
    ],
    diagrams: ['sfn-order-workflow'],
    links: [
      { to: 'lambda', kind: 'uses', label: 'orchestrates' },
      { to: 'ecs', kind: 'uses', label: 'runs tasks' },
      { to: 'sqs', kind: 'sends', label: 'sends message' },
      { to: 'batch', kind: 'uses', label: 'runs jobs' },
    ],
    aliases: ['state machine', 'SFN', 'workflow', 'orchestration', 'Amazon States Language'],
  },

  // ---------- Amazon MQ ----------
  {
    id: 'mq',
    name: 'Amazon MQ',
    icon: 'Arch_Amazon-MQ',
    job: 'integration',
    home: 'subnet-private',
    status: 'full',
    notes: 'Amazon MQ & Messaging Comparison',
    touches: [
      { scope: 'az', why: 'Active broker in one AZ, standby in another for high availability' },
      { scope: 'onprem', why: 'Made for moving on-premises apps that already use open messaging protocols' },
    ],
    oneLine:
      'Managed message broker for RabbitMQ and ActiveMQ. Gives queues and topics over open protocols (MQTT, AMQP, STOMP, OpenWire, WSS).',
    where:
      'Brokers run on servers inside your VPC subnets, so they are not serverless and can fail. ' +
      'Use a Multi-AZ setup (active + standby) for high availability.',
    builtOn: {
      text: 'Each broker runs a real open-source engine: Apache ActiveMQ Classic or RabbitMQ. AWS sets it up, patches it and upgrades it in your maintenance window.',
      parts: [{ name: 'Apache ActiveMQ Classic' }, { name: 'RabbitMQ' }],
    },
    variants: [
      {
        title: 'Broker engines',
        rows: [
          { name: 'Amazon MQ for ActiveMQ', pick: 'App uses ActiveMQ / JMS, OpenWire, STOMP, MQTT, AMQP', note: 'Active/standby across 2 AZs with EFS as shared storage' },
          { name: 'Amazon MQ for RabbitMQ', pick: 'App uses RabbitMQ / AMQP', note: 'High availability uses a cluster deployment' },
        ],
      },
      {
        title: 'Deployment',
        rows: [
          { name: 'Single-instance broker', pick: 'Dev / test', note: 'One AZ. Storage on EBS or EFS (ActiveMQ)' },
          { name: 'Active/standby (Multi-AZ)', pick: 'Production, must survive an AZ failure', note: 'Standby takes over on failure. ActiveMQ: both mount the same EFS, so no data lost' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon SQS', serviceId: 'sqs', diff: 'AWS-only API, serverless, scales almost without limit. Pick for new cloud-native apps.' },
      { name: 'Amazon SNS', serviceId: 'sns', diff: 'AWS-only pub/sub API, serverless. MQ gives queues and topics in one broker with open protocols.' },
      { name: 'Amazon MSK', serviceId: 'msk', diff: 'Managed Apache Kafka for streaming. MQ is for classic message brokers (RabbitMQ / ActiveMQ).' },
    ],
    tips: [
      'Move an on-premises app using MQTT / AMQP / STOMP / OpenWire / WSS without code changes -> Amazon MQ.',
      'New cloud-native app -> SQS / SNS, not MQ (MQ scales less).',
      'High availability -> active/standby in two AZs, EFS shared storage (ActiveMQ).',
    ],
    diagrams: ['mq-active-standby'],
    links: [
      { to: 'efs', kind: 'stores', label: 'shared storage' },
      { to: 'sqs', kind: 'alternative', label: 'cloud-native' },
    ],
    aliases: ['RabbitMQ', 'ActiveMQ', 'message broker', 'MQTT', 'AMQP', 'STOMP', 'OpenWire', 'JMS'],
  },

  // ---------- AppFlow ----------
  {
    id: 'appflow',
    name: 'Amazon AppFlow',
    icon: 'Arch_Amazon-AppFlow',
    job: 'integration',
    home: 'region',
    status: 'full',
    notes: 'Messaging & Mobile Services',
    oneLine:
      'Moves data between SaaS apps (Salesforce, SAP, Zendesk, Slack, ServiceNow) and AWS, with no integration code.',
    where:
      'Regional, fully managed. Data is encrypted and goes over the public internet or privately over AWS PrivateLink.',
    variants: [
      {
        title: 'How a flow runs',
        rows: [
          { name: 'On schedule', pick: 'Regular copies, e.g. every night' },
          { name: 'On event', pick: 'Copy when something changes in the SaaS app' },
          { name: 'On demand', pick: 'Run it by hand when needed' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Glue', serviceId: 'glue', diff: 'Glue is ETL you build over data stores. AppFlow is ready-made connectors for SaaS apps.' },
      { name: 'AWS DataSync', serviceId: 'datasync', diff: 'DataSync copies files (NFS, SMB, S3...). AppFlow copies records out of SaaS apps.' },
    ],
    tips: [
      'Salesforce (or other SaaS) data into S3 / Redshift with no code -> AppFlow.',
      'Built-in filtering and validation, so light transforms need no Lambda.',
      'Private transfer -> AppFlow over PrivateLink.',
    ],
    diagrams: ['appflow-saas'],
    links: [
      { to: 's3', kind: 'sends', label: 'loads data' },
      { to: 'redshift', kind: 'sends', label: 'loads data' },
      { to: 'privatelink', kind: 'uses', label: 'private transfer' },
    ],
    aliases: ['Salesforce', 'SaaS integration'],
  },

  // ---------- SES ----------
  {
    id: 'ses',
    name: 'Amazon Simple Email Service',
    short: 'SES',
    icon: 'Arch_Amazon-Simple-Email-Service',
    job: 'integration',
    home: 'region',
    status: 'full',
    notes: 'Messaging & Mobile Services',
    oneLine:
      'Send email at scale (transactional, marketing, bulk) and receive inbound email.',
    where:
      'Regional, fully managed. Apps call the SES API or the SMTP interface.',
    variants: [
      {
        title: 'Sending IP options',
        rows: [
          { name: 'Shared IP', pick: 'Default, most senders', note: 'IPs shared with other SES customers' },
          { name: 'Dedicated IP', pick: 'High volume and you want full control of your sender reputation' },
          { name: 'Customer-owned IP', pick: 'Bring your own IP range' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon SNS', serviceId: 'sns', diff: 'SNS email is for simple alerts to subscribers who confirmed. SES is a full email service.' },
      { name: 'Amazon Pinpoint', serviceId: 'pinpoint', diff: 'Pinpoint ran full campaigns (segments, templates, schedules) over email, SMS, push. With SES your app decides who gets what.' },
    ],
    tips: [
      'Send transactional, marketing or bulk email from an app -> SES.',
      'Email authentication: SES supports DKIM and SPF.',
      'Reputation dashboard, bounce, delivery and open statistics are built in.',
    ],
    diagrams: ['ses-email'],
    links: [
      { to: 'pinpoint', kind: 'alternative', label: 'campaigns' },
    ],
    aliases: ['email', 'SMTP', 'DKIM', 'SPF', 'Simple Email Service'],
  },

  // ---------- Pinpoint ----------
  {
    id: 'pinpoint',
    name: 'Amazon Pinpoint',
    icon: 'Arch_Amazon-Pinpoint',
    job: 'integration',
    home: 'region',
    status: 'full',
    notes: 'Messaging & Mobile Services',
    oneLine:
      'Two-way marketing messages: email, SMS, push, voice, in-app. Segments, templates, schedules and campaigns are handled for you.',
    where:
      'Regional. AWS ended support for Pinpoint on 30 October 2026. ' +
      'Its SMS, voice, push and OTP APIs live on as AWS End User Messaging. Exam questions may still name Pinpoint.',
    lookAlikes: [
      { name: 'Amazon SNS', serviceId: 'sns', diff: 'With SNS your app decides audience, content and timing per message. Pinpoint managed campaigns and segments.' },
      { name: 'Amazon SES', serviceId: 'ses', diff: 'SES is email only, and your app manages who gets what.' },
    ],
    numbers: [
      { label: 'Scale', value: 'billions of messages per day' },
      { label: 'End of support', value: '30 October 2026' },
    ],
    tips: [
      'Marketing campaign with segments, SMS, push, replies -> Pinpoint (in course and exam wording).',
      'Main use case in the course: SMS, two-way (receive replies).',
      'Delivery events go to SNS, Firehose or CloudWatch Logs for automation.',
    ],
    links: [
      { to: 'sns', kind: 'sends', label: 'events' },
      { to: 'firehose', kind: 'sends', label: 'events' },
      { to: 'ses', kind: 'alternative', label: 'email only' },
    ],
    aliases: ['AWS End User Messaging', 'SMS', 'marketing campaigns', 'push notifications'],
  },

  // ---------- Amplify ----------
  {
    id: 'amplify',
    name: 'AWS Amplify',
    icon: 'Arch_AWS-Amplify',
    job: 'integration',
    home: 'region',
    status: 'full',
    notes: 'Messaging & Mobile Services',
    touches: [
      { scope: 'edge', why: 'Hosted apps are served through CloudFront' },
    ],
    oneLine:
      'One-stop tool to build, connect and host web and mobile apps on AWS. Think "Elastic Beanstalk for web and mobile apps".',
    where:
      'Regional. The CLI builds a backend from services you know (Cognito, S3, AppSync / API Gateway, DynamoDB, Lambda). ' +
      'Hosting deploys your front end behind CloudFront.',
    variants: [
      {
        title: 'Parts',
        rows: [
          { name: 'Amplify CLI (backend)', pick: 'Add auth, storage, API, functions, analytics, AI/ML to an app', note: 'Creates Cognito, S3, AppSync or API Gateway, DynamoDB, Lambda for you' },
          { name: 'Amplify libraries (frontend)', pick: 'Web or mobile code talks to that backend', note: 'Many frameworks' },
          { name: 'Amplify Hosting (console)', pick: 'CI/CD and hosting from GitHub, CodeCommit, Bitbucket, GitLab or upload', note: 'Served through CloudFront' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Elastic Beanstalk', serviceId: 'elastic-beanstalk', diff: 'Beanstalk runs server apps on EC2 + ELB + ASG. Amplify is for web and mobile front ends with a serverless backend.' },
      { name: 'AWS Device Farm', serviceId: 'device-farm', diff: 'Device Farm only tests apps on real devices. Amplify builds and hosts them.' },
    ],
    tips: [
      'Build and host a web or mobile app fast, with auth, storage and API wired up -> Amplify.',
      'Mental model: Elastic Beanstalk for web and mobile apps.',
    ],
    diagrams: ['amplify-web-app'],
    links: [
      { to: 'cognito', kind: 'uses', label: 'auth' },
      { to: 's3', kind: 'stores', label: 'storage' },
      { to: 'api-gateway', kind: 'uses', label: 'REST API' },
      { to: 'dynamodb', kind: 'stores', label: 'data' },
      { to: 'cloudfront', kind: 'uses', label: 'hosting' },
    ],
    aliases: ['Amplify Hosting', 'Amplify CLI', 'Amplify Studio', 'AppSync', 'GraphQL'],
  },

  // ---------- Device Farm (grey) ----------
  {
    id: 'device-farm',
    name: 'AWS Device Farm',
    icon: 'Arch_AWS-Device-Farm',
    job: 'integration',
    home: 'region',
    status: 'grey',
    oneLine:
      'Test Android, iOS and web apps on real phones, tablets and desktop browsers hosted by AWS.',
    where:
      'Regional, runs in US West (Oregon) only. You upload the app and tests; AWS runs them on real devices.',
    variants: [
      {
        title: 'Testing modes',
        rows: [
          { name: 'Automated testing', pick: 'Run your test scripts on many devices at once', note: 'Gives logs, screenshots, videos and performance data' },
          { name: 'Remote access', pick: 'Tap and swipe on a real device from your browser', note: 'Manual testing and bug reproduction' },
        ],
      },
    ],
    tips: [
      'Test a mobile app on many real devices without buying them -> Device Farm.',
      'Run tests in parallel on many devices to speed up testing -> Device Farm.',
    ],
    aliases: ['mobile testing', 'real device testing'],
  },
];
