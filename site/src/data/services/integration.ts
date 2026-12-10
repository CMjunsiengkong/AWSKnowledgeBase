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
      { scope: 'onprem', why: 'On-premises servers can be producers (senders) or consumers (receivers). They reach SQS over its HTTPS API.' },
      { scope: 'vpc', why: 'Consumers usually run on EC2 instances in an Auto Scaling group inside your VPC.' },
    ],
    oneLine:
      'A message queue. Producers (senders) put messages into the queue. ' +
      'Consumers (receivers) pull the messages out, process them, then delete them. ' +
      'On the exam, SQS is the standard answer for "decouple".',
    where:
      'SQS is regional and fully managed, with no servers to run. Each queue lives in one region. ' +
      'Consumers must pull (poll) the queue for messages. SQS never pushes messages to consumers.',
    variants: [
      {
        title: 'Queue types',
        rows: [
          { name: 'Standard queue', pick: 'Default. You need max throughput, and order and duplicates do not matter', note: 'Unlimited throughput. At-least-once delivery (duplicates possible). Best-effort order' },
          { name: 'FIFO queue', short: 'FIFO', pick: 'Order matters and no duplicates allowed', note: 'Name must end in .fifo. Order is kept per message group ID. Exactly-once processing with a deduplication ID (5-minute window) or content-based deduplication' },
          { name: 'FIFO high throughput mode', pick: 'You need FIFO, but more than 3,000 messages/s', note: 'Raises FIFO limits a lot (up to 70,000 messages per second in some regions)' },
        ],
      },
      {
        title: 'Settings that come up',
        rows: [
          { name: 'Visibility timeout', pick: 'Hide a received message from other consumers while one consumer works on it', note: 'Default 30 s, range 0 s to 12 h. If the consumer does not delete the message in time, the message shows up again (duplicate). The consumer can extend the timeout with ChangeMessageVisibility' },
          { name: 'Long polling', pick: 'Always prefer long polling: fewer API calls, lower cost, lower latency', note: 'The receive call waits 1 to 20 s (20 s best) for a message. Set it on the queue, or per call with WaitTimeSeconds' },
          { name: 'Short polling', pick: 'Rarely. The receive call returns at once, even if the queue is empty', note: 'Many empty responses mean more API calls and more cost' },
          { name: 'Delivery delay (delay queue)', pick: 'Consumers must not see new messages straight away', note: 'Up to 15 minutes' },
          { name: 'Dead-letter queue', short: 'DLQ', pick: 'Park messages that keep failing so they stop looping', note: 'After a set number of receives (redrive policy), SQS moves the message to the DLQ for debugging' },
          { name: 'Message retention', pick: 'How long unread messages are kept', note: 'Default 4 days, max 14 days. After that, the message is lost' },
        ],
      },
      {
        title: 'Encryption and access',
        rows: [
          { name: 'SSE-SQS', pick: 'Default encryption at rest, with a key owned by SQS', note: 'Like SSE-S3' },
          { name: 'SSE-KMS', pick: 'You need your own key or key audit', note: 'Uses the aws/sqs key or your own KMS key. The data key reuse period cuts KMS calls' },
          { name: 'SQS access policy', pick: 'Cross-account access, or let SNS / S3 events write to the queue', note: 'A resource policy, like an S3 bucket policy' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon SNS', serviceId: 'sns', diff: 'SNS pushes one message to many subscribers and keeps nothing. SQS holds messages until one consumer pulls and deletes them.' },
      { name: 'Amazon Kinesis Data Streams', serviceId: 'kinesis-data-streams', diff: 'Kinesis is a real-time stream with replay (up to 365 days) and order per shard. SQS messages are gone once deleted.' },
      { name: 'Amazon MQ', serviceId: 'mq', diff: 'Amazon MQ is managed RabbitMQ/ActiveMQ for open protocols (AMQP, MQTT...). MQ scales less than SQS. Pick MQ to move an existing app without code changes.' },
      { name: 'Amazon EventBridge', serviceId: 'eventbridge', diff: 'EventBridge routes events by rules to many targets. EventBridge does not hold work for consumers to pull, but SQS does.' },
    ],
    numbers: [
      { label: 'Retention', value: '4 days default, max 14 days' },
      { label: 'Visibility timeout', value: '30 s default, 0 s to 12 h' },
      { label: 'Long polling wait', value: '1 to 20 s' },
      { label: 'Message size', value: 'max 1 MiB (up to 2 GB via S3 with the Extended Client Library)' },
      { label: 'Messages per poll', value: 'up to 10' },
      { label: 'FIFO throughput', value: '300 msg/s, 3,000 msg/s with batching (more with high throughput mode)' },
      { label: 'FIFO deduplication window', value: '5 minutes' },
      { label: 'Queue name', value: 'max 80 characters, including the .fifo suffix' },
      { label: 'Delivery delay', value: 'up to 15 minutes' },
    ],
    tips: [
      'If the question says "decouple", "sudden spike" or "must not lose requests", pick SQS.',
      'If the question says scale EC2 consumers on queue length, pick a CloudWatch alarm on the ApproximateNumberOfMessages metric that scales the Auto Scaling group.',
      'If the question says the database gets too many writes, pick SQS in front as a buffer. Delete the message only after the insert works.',
      'If the question says a message is processed twice, the visibility timeout is too short. Pick a longer timeout, or extend it with ChangeMessageVisibility.',
      'If the question says too many empty receives or high API cost, pick long polling (WaitTimeSeconds up to 20).',
      'If the question says order and no duplicates, pick a FIFO queue (name ends in .fifo).',
      'If the question says a standard queue must become FIFO, you cannot convert the queue. Pick a new FIFO queue, and move producers and consumers to the new queue.',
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
      'Publish/subscribe (pub/sub). When you publish a message once to a topic, SNS pushes a copy to every subscriber.',
    where:
      'SNS is regional and fully managed. A topic lives in one region. The topic can still deliver to SQS queues in other regions if permissions allow. ' +
      'SNS pushes messages, so subscribers do not poll. SNS does not store messages, so a message that cannot be delivered can be lost.',
    variants: [
      {
        title: 'Topic types',
        rows: [
          { name: 'Standard topic', pick: 'Default. Many subscriber types, highest throughput', note: 'Best-effort order, at-least-once delivery' },
          { name: 'FIFO topic', short: 'FIFO', pick: 'Fan-out that must keep order and drop duplicates', note: 'Name ends in .fifo. Order is kept per message group ID. Uses a deduplication ID or content-based deduplication. Only SQS queues (standard or FIFO) can subscribe' },
        ],
      },
      {
        title: 'Subscriber types (protocols)',
        rows: [
          { name: 'SQS', pick: 'Fan-out with storage and retries', note: 'The queue access policy must allow the topic to write to the queue' },
          { name: 'Lambda', pick: 'Run code on each message' },
          { name: 'Amazon Data Firehose', pick: 'Save messages to S3, Redshift and other Firehose targets' },
          { name: 'HTTP / HTTPS', pick: 'Call your own web endpoint' },
          { name: 'Email / Email-JSON', pick: 'Simple alerts to people', note: 'The recipient must confirm the subscription first' },
          { name: 'SMS / mobile push', pick: 'Text messages, app push (Apple APNS, Google, Amazon ADM)', note: 'Mobile push uses a platform application and endpoint' },
        ],
      },
      {
        title: 'Patterns and options',
        rows: [
          { name: 'Fan-out (SNS + SQS)', pick: 'Many services must each get every message, with no loss', note: 'One topic sends to many SQS queues. You can add queues later without touching the producer' },
          { name: 'Message filtering', pick: 'Each subscriber needs only part of the messages', note: 'JSON filter policy on the subscription. A subscription with no policy gets every message. Works on FIFO topics too' },
          { name: 'Encryption', pick: 'Data at rest must be encrypted', note: 'HTTPS in flight, KMS at rest, client-side encryption optional' },
          { name: 'SNS access policy', pick: 'Cross-account publish, or let S3 events write to the topic', note: 'A resource policy, like an S3 bucket policy' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon SQS', serviceId: 'sqs', diff: 'SQS stores messages and consumers pull them. SNS pushes copies to many subscribers and stores nothing.' },
      { name: 'Amazon EventBridge', serviceId: 'eventbridge', diff: 'EventBridge matches events by rules, takes SaaS events, and has archive/replay and schedules. SNS is simple fan-out by topic.' },
      { name: 'Amazon Kinesis Data Streams', serviceId: 'kinesis-data-streams', diff: 'Kinesis is a stream with storage and replay for real-time big data. SNS keeps nothing.' },
      { name: 'Amazon SES / Pinpoint', serviceId: 'ses', diff: 'SES is for real email at scale (marketing, bulk). SNS email is for simple alerts.' },
    ],
    numbers: [
      { label: 'Subscriptions per topic', value: 'about 12.5 million (the exam does not test this limit)' },
      { label: 'Topics per account', value: '100,000 (can raise)' },
      { label: 'FIFO topic throughput', value: 'like SQS FIFO (lecture: about 300 publishes/s)' },
    ],
    tips: [
      'If the question says one event goes to many receivers, pick SNS. If each receiver needs its own buffer, pick SNS + SQS fan-out.',
      'If the question says fan-out with order and no duplicates, pick an SNS FIFO topic that sends to SQS FIFO queues.',
      'If the question says one S3 event must reach many queues, pick an SNS topic: S3 sends the event to the topic, and the topic sends to many SQS queues (because S3 allows one rule per event type + prefix).',
      'If the question says subscribers want different subsets, pick filter policies, not more topics.',
      'If the question says save topic messages to S3, pick SNS to Firehose to S3.',
      'If the question says Lambda on a FIFO topic, pick an SQS FIFO queue subscribed to the topic, and trigger Lambda from the queue.',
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
      { scope: 'global', why: 'EventBridge works cross-account and cross-region. A central bus in an AWS Organization can take events from other accounts.' },
    ],
    oneLine:
      'Event router (it used to be called CloudWatch Events). EventBridge takes in events, or runs on a schedule. ' +
      'Rules match the events, and EventBridge sends the matching events to targets.',
    where:
      'EventBridge is regional. Each region has its own default event bus. ' +
      'If events come from other accounts or regions, the receiving bus needs a resource-based policy.',
    builtOn: {
      text:
        'Each region has a default event bus. AWS services put events on the default bus even if you set nothing up. API call events from CloudTrail arrive only if a trail is logging. ' +
        'The bus only routes events. Rules send matching events to targets, with retries and an optional dead-letter queue. If no rule matches an event, the event is dropped, unless you add an archive.',
      parts: [
        { name: 'CloudTrail (API call events)', serviceId: 'cloudtrail' },
        { name: 'Rules + targets' },
        { name: 'Dead-letter queue (SQS)', serviceId: 'sqs' },
      ],
      diagrams: ['built-eventbridge-default-bus'],
    },
    variants: [
      {
        title: 'Event bus types',
        rows: [
          { name: 'Default event bus', pick: 'React to AWS service events (EC2 state change, S3 upload, CodeBuild failure...)', note: 'One default bus per region, already there' },
          { name: 'Partner event bus', pick: 'React to SaaS events (Zendesk, Datadog, Auth0...)', note: 'Events from outside AWS' },
          { name: 'Custom event bus', pick: 'Your own apps send their own events', note: 'Same rules and targets as the other bus types' },
        ],
      },
      {
        title: 'Ways to trigger',
        rows: [
          { name: 'Event pattern rule', pick: 'React when something happens', note: 'Filters on the event JSON, e.g. if state = terminated, send to SNS' },
          { name: 'Schedule (cron or rate)', pick: 'Run a job at set times, e.g. Lambda every hour', note: 'Old way: a schedule rule on a bus' },
          { name: 'EventBridge Scheduler', pick: 'Newer scheduler for one-time or recurring jobs', note: 'Cron-based or rate-based, with an optional flexible time window' },
          { name: 'CloudTrail API call events', pick: 'Alert on any API call, e.g. DeleteTable, AssumeRole, AuthorizeSecurityGroupIngress', note: 'Needs a CloudTrail trail that is logging. Read-only calls (Get, List, Describe) reach only the rules set to receive all management events' },
        ],
      },
      {
        title: 'Extra features',
        rows: [
          { name: 'Archive and replay', pick: 'Keep events, then replay the events to debug or retest a fixed function', note: 'Archive all events or a filtered set. Retention is fixed days or forever' },
          { name: 'Schema Registry', pick: 'Developers need code that knows the event shape', note: 'Infers event schemas, versions them, generates code' },
          { name: 'Pipes', pick: 'Point-to-point: one source to one target', note: 'Optional filter and enrichment in the middle' },
          { name: 'API destinations', pick: 'Send events to an external HTTP endpoint' },
          { name: 'Target retry + dead-letter queue', pick: 'Do not lose events when a target fails', note: 'The DLQ is an SQS queue' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon SNS', serviceId: 'sns', diff: 'SNS is simple pub/sub by topic. EventBridge filters by rules, and has SaaS sources, schedules and archive/replay.' },
      { name: 'Amazon CloudWatch alarms', serviceId: 'cloudwatch', diff: 'Alarms watch metric numbers. EventBridge reacts to events (state changes, API calls).' },
      { name: 'AWS CloudTrail', serviceId: 'cloudtrail', diff: 'CloudTrail records API calls. EventBridge reacts to those API calls in near real time.' },
      { name: 'AWS Step Functions', serviceId: 'step-functions', diff: 'Step Functions runs a multi-step workflow. EventBridge only routes one event to targets.' },
    ],
    numbers: [
      { label: 'Default buses', value: 'one per region' },
      { label: 'Archive retention', value: 'fixed days or forever' },
    ],
    tips: [
      'If an old question says "CloudWatch Events", it means EventBridge.',
      'If the question says run a Lambda on a cron or every N hours (serverless), pick an EventBridge schedule.',
      'If the question says alert on any API call (e.g. root sign-in, table deleted), pick a CloudTrail trail + an EventBridge rule that sends to SNS.',
      'If the question says react to SaaS app events (Zendesk, Datadog), pick a partner event bus.',
      'If the question says collect events from many accounts in one place, pick a central bus with a resource-based policy.',
      'If the question says replay past events, pick archive and replay.',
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
      'Serverless visual workflow. You draw the steps as a graph, and Step Functions runs the steps: in order, in parallel, with conditions, retries and error handling.',
    where:
      'Step Functions is regional and serverless. It mostly orchestrates (coordinates) Lambda functions. ' +
      'Step Functions can also call ECS tasks, EC2, SQS, API Gateway, on-premises servers and many AWS APIs.',
    variants: [
      {
        title: 'Workflow types',
        rows: [
          { name: 'Standard workflow', pick: 'Long-running or auditable jobs, human approval steps', note: 'A run can last up to 1 year. Exactly-once step execution' },
          { name: 'Express workflow', pick: 'Short, very high-volume jobs (event or stream processing)', note: 'Up to 5 minutes per run. At-least-once (async) or at-most-once (sync)' },
        ],
      },
      {
        title: 'What a workflow can do',
        rows: [
          { name: 'Sequence and parallel', pick: 'Steps one after another, or many at once' },
          { name: 'Conditions (choice)', pick: 'Branch on the result of a step' },
          { name: 'Retries, catch, timeouts', pick: 'Handle failures without writing failure-handling code in each Lambda' },
          { name: 'Human approval', pick: 'Pause until a person says yes (continue) or no (fail)' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Lambda', serviceId: 'lambda', diff: 'Lambda runs one function (max 15 min). Step Functions chains many steps and handles errors between them.' },
      { name: 'Amazon EventBridge', serviceId: 'eventbridge', diff: 'EventBridge routes one event to targets. EventBridge keeps no multi-step state.' },
      { name: 'Amazon SQS', serviceId: 'sqs', diff: 'SQS buffers work between two parts. It does not define the order of many steps.' },
    ],
    numbers: [
      { label: 'Standard workflow', value: 'up to 1 year per run' },
      { label: 'Express workflow', value: 'up to 5 minutes per run' },
    ],
    tips: [
      'If the question says orchestrate many Lambda functions with retries, branches and approvals, pick Step Functions.',
      'If the question says a human approval step in a serverless process, pick Step Functions.',
      'If the question says order fulfillment, data processing pipelines or multi-step web app logic, pick Step Functions.',
      'If the question has Lambda functions calling each other directly in a chain, pick Step Functions instead.',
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
      { scope: 'az', why: 'The active broker runs in one AZ, and a standby broker runs in another AZ, for high availability.' },
      { scope: 'onprem', why: 'Amazon MQ is made for moving on-premises apps that already use open messaging protocols.' },
    ],
    oneLine:
      'Managed message broker for RabbitMQ and ActiveMQ. Amazon MQ gives queues and topics over open protocols (MQTT, AMQP, STOMP, OpenWire, WSS).',
    where:
      'Brokers run on servers inside your VPC subnets. So Amazon MQ is not serverless, and a broker can fail. ' +
      'Use a Multi-AZ setup (active + standby) for high availability.',
    builtOn: {
      text: 'Each broker runs a real open-source engine: Apache ActiveMQ Classic or RabbitMQ. AWS sets up, patches and upgrades the engine in your maintenance window.',
      parts: [{ name: 'Apache ActiveMQ Classic' }, { name: 'RabbitMQ' }],
      diagrams: ['built-mq-broker'],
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
          { name: 'Single-instance broker', pick: 'Dev / test', note: 'One AZ. Storage on EBS, or EFS (ActiveMQ only)' },
          { name: 'Active/standby (Multi-AZ)', pick: 'Production, must survive an AZ failure', note: 'The standby takes over on failure. With ActiveMQ, both brokers mount the same EFS, so no data is lost' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon SQS', serviceId: 'sqs', diff: 'SQS is an AWS-only API, serverless, and scales almost without limit. Pick SQS for new cloud-native apps.' },
      { name: 'Amazon SNS', serviceId: 'sns', diff: 'SNS is an AWS-only pub/sub API, serverless. MQ gives queues and topics in one broker with open protocols.' },
      { name: 'Amazon MSK', serviceId: 'msk', diff: 'Managed Apache Kafka for streaming. MQ is for classic message brokers (RabbitMQ / ActiveMQ).' },
    ],
    tips: [
      'If the question says move an on-premises app using MQTT / AMQP / STOMP / OpenWire / WSS without code changes, pick Amazon MQ.',
      'If the question says new cloud-native app, pick SQS / SNS, not MQ (because MQ scales less).',
      'If the question says high availability for Amazon MQ, pick active/standby brokers in two AZs with EFS shared storage (ActiveMQ).',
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
      'AppFlow moves data between SaaS apps (Salesforce, SAP, Zendesk, Slack, ServiceNow) and AWS, with no integration code.',
    where:
      'AppFlow is regional and fully managed. Data is encrypted. The data goes over the public internet, or privately over AWS PrivateLink.',
    variants: [
      {
        title: 'How a flow runs',
        rows: [
          { name: 'On schedule', pick: 'Regular copies, e.g. every night' },
          { name: 'On event', pick: 'Copy when something changes in the SaaS app' },
          { name: 'On demand', pick: 'Run the flow by hand when needed' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Glue', serviceId: 'glue', diff: 'Glue is ETL you build over data stores. AppFlow is ready-made connectors for SaaS apps.' },
      { name: 'AWS DataSync', serviceId: 'datasync', diff: 'DataSync copies files (NFS, SMB, S3...). AppFlow copies records out of SaaS apps.' },
    ],
    tips: [
      'If the question says Salesforce (or other SaaS) data into S3 / Redshift with no code, pick AppFlow.',
      'If the question says filter or validate SaaS data on the way in, pick AppFlow built-in filtering and validation. Light transforms need no Lambda.',
      'If the question says private transfer of SaaS data, pick AppFlow over PrivateLink.',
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
      'SES sends email at scale (transactional, marketing, bulk) and receives inbound email.',
    where:
      'SES is regional and fully managed. Apps call the SES API or the SMTP interface.',
    variants: [
      {
        title: 'Sending IP options',
        rows: [
          { name: 'Shared IP', pick: 'Default, most senders', note: 'The IPs are shared with other SES customers' },
          { name: 'Dedicated IP', pick: 'High volume, and you want full control of your sender reputation' },
          { name: 'Customer-owned IP', pick: 'Bring your own IP range' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon SNS', serviceId: 'sns', diff: 'SNS email is for simple alerts to subscribers who confirmed. SES is a full email service.' },
      { name: 'Amazon Pinpoint', serviceId: 'pinpoint', diff: 'Pinpoint ran full campaigns (segments, templates, schedules) over email, SMS and push. With SES, your app decides who gets what.' },
    ],
    tips: [
      'If the question says send transactional, marketing or bulk email from an app, pick SES.',
      'If the question says email authentication, pick SES with DKIM and SPF. SES supports both.',
      'If the question says reputation dashboard, or bounce, delivery and open statistics, pick SES. These are built in.',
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
      'Two-way marketing messages: email, SMS, push, voice, in-app. Pinpoint handles segments, templates, schedules and campaigns for you.',
    where:
      'Pinpoint is regional. AWS ended support for Pinpoint on 30 October 2026. ' +
      'The Pinpoint SMS, voice, push and OTP APIs live on as AWS End User Messaging. Exam questions may still name Pinpoint.',
    lookAlikes: [
      { name: 'Amazon SNS', serviceId: 'sns', diff: 'With SNS, your app decides audience, content and timing for each message. Pinpoint managed campaigns and segments for you.' },
      { name: 'Amazon SES', serviceId: 'ses', diff: 'SES is email only, and your app manages who gets what.' },
    ],
    numbers: [
      { label: 'Scale', value: 'billions of messages per day' },
      { label: 'End of support', value: '30 October 2026' },
    ],
    tips: [
      'If the question says marketing campaign with segments, SMS, push and replies, pick Pinpoint (in course and exam wording).',
      'If the question says two-way SMS (receive replies), pick Pinpoint. Two-way SMS is the main use case in the course.',
      'If the question says automate on Pinpoint delivery events, send the events to SNS, Firehose or CloudWatch Logs.',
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
      { scope: 'edge', why: 'Amplify serves hosted apps through CloudFront.' },
    ],
    oneLine:
      'One-stop tool to build, connect and host web and mobile apps on AWS. Think of Amplify as "Elastic Beanstalk for web and mobile apps".',
    where:
      'Amplify is regional. The Amplify CLI builds a backend from services you know (Cognito, S3, AppSync / API Gateway, DynamoDB, Lambda). ' +
      'Amplify Hosting deploys your front end behind CloudFront.',
    variants: [
      {
        title: 'Parts',
        rows: [
          { name: 'Amplify CLI (backend)', pick: 'Add auth, storage, API, functions, analytics, AI/ML to an app', note: 'Creates Cognito, S3, AppSync or API Gateway, DynamoDB and Lambda for you' },
          { name: 'Amplify libraries (frontend)', pick: 'Your web or mobile code talks to the Amplify backend', note: 'Many frameworks' },
          { name: 'Amplify Hosting (console)', pick: 'CI/CD and hosting from GitHub, CodeCommit, Bitbucket, GitLab or upload', note: 'Served through CloudFront' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Elastic Beanstalk', serviceId: 'elastic-beanstalk', diff: 'Beanstalk runs server apps on EC2 + ELB + ASG. Amplify is for web and mobile front ends with a serverless backend.' },
      { name: 'AWS Device Farm', serviceId: 'device-farm', diff: 'Device Farm only tests apps on real devices. Amplify builds and hosts them.' },
    ],
    tips: [
      'If the question says build and host a web or mobile app fast, with auth, storage and API wired up, pick Amplify.',
      'If the question says "Elastic Beanstalk for web and mobile apps", pick Amplify.',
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
      'Device Farm tests Android, iOS and web apps on real phones, tablets and desktop browsers hosted by AWS.',
    where:
      'Device Farm is regional, and runs in US West (Oregon) only. You upload the app and the tests. AWS runs the tests on real devices.',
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
      'If the question says test a mobile app on many real devices without buying the devices, pick Device Farm.',
      'If the question says run tests in parallel on many devices to speed up testing, pick Device Farm.',
    ],
    aliases: ['mobile testing', 'real device testing'],
  },
];
