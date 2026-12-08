import type { Service } from '../../types';

export const managementServices: Service[] = [
  // ---------- CloudWatch ----------
  {
    id: 'cloudwatch',
    name: 'Amazon CloudWatch',
    icon: 'Arch_Amazon-CloudWatch',
    job: 'management',
    home: 'region',
    status: 'full',
    notes: 'CloudWatch',
    touches: [
      { scope: 'onprem', why: 'The CloudWatch agent also runs on your own servers. Network Synthetic Monitor checks links to your data center' },
      { scope: 'vpc', why: 'VPC Flow Logs land in CloudWatch Logs' },
      { scope: 'subnet-private', why: 'The agent on each EC2 instance sends RAM, disk and logs (needs an IAM role)' },
    ],
    oneLine: 'Watches how things perform. Collects metrics and logs, draws dashboards, and fires alarms.',
    where:
      'A regional service: metrics, logs and alarms live in one region. ' +
      'Dashboards can show metrics from many regions and accounts. ' +
      'No logs leave an EC2 instance until you install the agent.',
    variants: [
      {
        title: 'Metrics',
        rows: [
          { name: 'AWS metric', pick: 'Built-in numbers every service sends, e.g. EC2 CPUUtilization', note: 'Grouped in a namespace per service. Up to 30 dimensions (e.g. instance ID) per metric' },
          { name: 'Basic vs detailed monitoring (EC2)', pick: 'Need data every 1 minute instead of every 5', note: 'Detailed = 1 minute, extra cost. Basic = 5 minutes' },
          { name: 'Custom metric', pick: 'AWS does not send it, e.g. EC2 RAM usage', note: 'Push it with the SDK/CLI or the Unified Agent' },
          { name: 'Dashboard', pick: 'See many metrics on one screen' },
          { name: 'Metric stream', pick: 'Near real-time copy of metrics out of CloudWatch', note: 'To Amazon Data Firehose (was Kinesis Data Firehose) -> S3, Redshift, OpenSearch. Or to Datadog, Splunk, New Relic...' },
        ],
      },
      {
        title: 'Logs',
        rows: [
          { name: 'Log group / log stream', pick: 'Group = one app. Stream = one instance, file or container', note: 'Retention per group: 1 day to 10 years, or never expire. Encrypted by default, KMS key optional' },
          { name: 'Metric filter', pick: 'Count a word in logs (e.g. "ERROR") and alarm on it', note: 'Only new log lines, not history' },
          { name: 'Logs Insights', pick: 'Search and chart past logs with a query language', note: 'Historical only, not real time. Can query many log groups, even across accounts' },
          { name: 'Live Tail', pick: 'Watch log lines arrive in real time while debugging', note: 'Charged after a free allowance' },
          { name: 'Export task', pick: 'Batch copy of logs to S3', note: 'Can take up to 12 hours. Not real time' },
          { name: 'Subscription filter', pick: 'Real-time stream of logs', note: 'To Kinesis Data Streams, Data Firehose or Lambda (then OpenSearch, S3). Also for cross-account / cross-region log aggregation' },
        ],
      },
      {
        title: 'Agents (installed on EC2 or on-premises)',
        rows: [
          { name: 'CloudWatch Unified Agent', pick: 'Logs plus system metrics: RAM, swap, processes, disk, netstat', note: 'The current agent. Central config kept in SSM Parameter Store. Needs an IAM role' },
          { name: 'CloudWatch Logs Agent', pick: 'Old: logs only', note: 'Effectively deprecated. No system metrics' },
        ],
      },
      {
        title: 'Alarms',
        rows: [
          { name: 'Metric alarm', pick: 'Act when one metric crosses a threshold', note: 'States: OK, INSUFFICIENT_DATA, ALARM. Static threshold or anomaly detection. "M out of N" data points' },
          { name: 'Composite alarm', pick: 'Cut alarm noise: alert only when several alarms agree', note: 'Watches other alarms with AND / OR, e.g. CPU high AND IOPS high' },
          { name: 'Alarm action: EC2', pick: 'Stop, terminate, reboot or recover an instance', note: 'Instance status check fails (inside the OS) -> reboot. System status check fails (AWS hardware) -> recover' },
          { name: 'Alarm action: Auto Scaling', pick: 'Scale out or in' },
          { name: 'Alarm action: SNS', pick: 'Notify people, or fan out to Lambda' },
          { name: 'EC2 recovery', pick: 'Alarm on the system status check moves the instance to new hardware', note: 'Keeps private, public and Elastic IP, metadata and placement group' },
        ],
      },
      {
        title: 'Insights and other monitors',
        rows: [
          { name: 'Container Insights', pick: 'Metrics and logs from containers', note: 'ECS, EKS, Kubernetes on EC2, Fargate. On Kubernetes uses a containerized agent' },
          { name: 'Lambda Insights', pick: 'Troubleshoot Lambda: memory, CPU, cold starts', note: 'Added as a Lambda layer' },
          { name: 'Contributor Insights', pick: 'Top-N contributors in logs, e.g. top 10 IPs in VPC Flow Logs', note: 'Built on CloudWatch Logs' },
          { name: 'Application Insights', pick: 'Auto dashboard of problems for an app (Java, .NET, IIS, databases)', note: 'Findings go to EventBridge and SSM OpsCenter' },
          { name: 'Network Synthetic Monitor', pick: 'Packet loss, latency, jitter between your data center and AWS', note: 'Over Direct Connect or Site-to-Site VPN. No agent. ICMP or TCP probes' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS CloudTrail', serviceId: 'cloudtrail', diff: 'Who made which API call. CloudWatch = how is it performing.' },
      { name: 'AWS Config', serviceId: 'config', diff: 'What config changed and is it compliant. CloudWatch = metrics, logs, alarms.' },
      { name: 'Amazon EventBridge', serviceId: 'eventbridge', diff: 'Routes events to targets (was CloudWatch Events). CloudWatch alarms watch metrics.' },
      { name: 'AWS X-Ray', serviceId: 'xray', diff: 'Traces one request across many services. CloudWatch = metrics and logs.' },
    ],
    numbers: [
      { label: 'EC2 metrics', value: 'every 5 min (basic), 1 min (detailed, paid)' },
      { label: 'Dimensions per metric', value: 'up to 30' },
      { label: 'Log retention', value: '1 day to 10 years, or never expire' },
      { label: 'Export task to S3', value: 'up to 12 hours' },
      { label: 'High-resolution alarm period', value: '10 s, 30 s or multiples of 60 s' },
      { label: 'Alarm states', value: 'OK, INSUFFICIENT_DATA, ALARM' },
    ],
    tips: [
      'EC2 RAM, swap or processes = custom metric or CloudWatch Unified Agent. Not sent by default.',
      'Logs to S3 in batch = export task. Real time = subscription filter -> Kinesis / Firehose / Lambda.',
      'Logs Insights = query past logs. Not a real-time engine.',
      'Alert on a word in logs = metric filter + alarm -> SNS.',
      'Reduce alarm noise = composite alarm (AND / OR).',
      'Recover an EC2 instance and keep its IPs = alarm on system status check with recover action.',
      'Instance status check failed = reboot action. System status check failed = recover action.',
      '"Top N" IPs or URLs = Contributor Insights.',
    ],
    diagrams: ['cloudwatch-agent-alarm', 'cloudwatch-metric-filter', 'cloudwatch-logs-central'],
    links: [
      { to: 'sns', kind: 'sends', label: 'alarm notify' },
      { to: 'asg', kind: 'sends', label: 'scaling action' },
      { to: 'ec2', kind: 'uses', label: 'agent, recover' },
      { to: 'firehose', kind: 'sends', label: 'metric/log stream' },
      { to: 's3', kind: 'stores', label: 'log export' },
      { to: 'lambda', kind: 'sends', label: 'subscription filter' },
    ],
    aliases: ['CW', 'CloudWatch Logs', 'CloudWatch Alarms', 'CloudWatch Agent', 'Unified Agent', 'Logs Insights', 'Container Insights', 'Contributor Insights'],
  },

  // ---------- CloudTrail ----------
  {
    id: 'cloudtrail',
    name: 'AWS CloudTrail',
    icon: 'Arch_AWS-CloudTrail',
    job: 'management',
    home: 'region',
    status: 'full',
    notes: 'CloudTrail & Config',
    touches: [
      { scope: 'global', why: 'Also records calls to global services such as IAM' },
    ],
    oneLine: 'Records every API call in your account: who did what, when, from where. For audit and compliance.',
    where:
      'On by default in every account. Event history keeps 90 days per region in the console. ' +
      'A trail can cover all regions or one region, and sends logs to S3 and/or CloudWatch Logs.',
    variants: [
      {
        title: 'Event types',
        rows: [
          { name: 'Management events', pick: 'Changes to resources: create subnet, attach policy, terminate instance', note: 'Logged by default. Split into Read and Write' },
          { name: 'Data events', pick: 'S3 object calls (GetObject, PutObject, DeleteObject), Lambda Invoke', note: 'Off by default (high volume). Turn on per trail' },
          { name: 'Insights events', pick: 'Spot unusual activity, e.g. a burst of IAM actions or hitting limits', note: 'Paid, must enable. Learns a baseline from write management events. Can raise EventBridge events' },
        ],
      },
      {
        title: 'Where events go',
        rows: [
          { name: 'Event history', pick: 'Quick look at the last 90 days', note: 'Management events only. Free' },
          { name: 'Trail -> S3', pick: 'Keep longer than 90 days, e.g. a yearly audit', note: 'Query with Athena' },
          { name: 'Trail -> CloudWatch Logs', pick: 'Metric filters and alarms on API calls' },
          { name: 'EventBridge rule', pick: 'React to one API call, e.g. alert when someone deletes a table' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon CloudWatch', serviceId: 'cloudwatch', diff: 'Performance metrics, logs and alarms. Not who called which API.' },
      { name: 'AWS Config', serviceId: 'config', diff: 'Timeline of resource config and compliance. CloudTrail shows the API call that caused the change.' },
      { name: 'Amazon GuardDuty', serviceId: 'guardduty', diff: 'Reads CloudTrail (and other logs) to find threats for you. CloudTrail only records.' },
    ],
    numbers: [
      { label: 'Event history', value: '90 days of management events' },
      { label: 'Data events', value: 'off by default' },
      { label: 'Insights events', value: 'off by default, paid' },
    ],
    tips: [
      '"Who terminated this instance / deleted this bucket?" = CloudTrail.',
      'Audit older than 90 days = trail to S3, query with Athena.',
      'Alert on a specific API call = CloudTrail + EventBridge rule.',
      'S3 object-level or Lambda invoke logging = enable data events.',
      'Unusual API activity = CloudTrail Insights.',
    ],
    diagrams: ['cloudtrail-api-alert', 'cloudtrail-audit'],
    links: [
      { to: 's3', kind: 'stores', label: 'trail logs' },
      { to: 'cloudwatch', kind: 'sends', label: 'trail logs' },
      { to: 'eventbridge', kind: 'sends', label: 'API events' },
      { to: 'athena', kind: 'uses', label: 'query old logs' },
    ],
    aliases: ['audit log', 'API audit', 'CloudTrail Insights', 'trail'],
  },

  // ---------- Config ----------
  {
    id: 'config',
    name: 'AWS Config',
    icon: 'Arch_AWS-Config',
    job: 'management',
    home: 'region',
    status: 'full',
    notes: 'CloudTrail & Config',
    touches: [
      { scope: 'global', why: 'Can also record global resources: IAM users, groups, roles, policies' },
    ],
    oneLine: 'Records how each resource is configured over time, and checks it against compliance rules.',
    where:
      'Per region: turn it on in each region. An aggregator gathers results from many regions and accounts into one place. ' +
      'History is stored in S3 (query with Athena).',
    builtOn: {
      text: 'Custom rules run your own Lambda function (or a Guard policy). Remediation runs a Systems Manager Automation runbook.',
      parts: [{ name: 'Lambda (custom rules)', serviceId: 'lambda' }, { name: 'Systems Manager Automation', serviceId: 'systems-manager' }],
      diagrams: ['config-remediation'],
    },
    variants: [
      {
        title: 'Rules',
        rows: [
          { name: 'AWS managed rule', pick: 'Common checks, e.g. restricted-ssh, approved-amis-by-id, EBS volume type', note: 'Hundreds available (the lecture says "over 75"; the list is much longer now)' },
          { name: 'Custom rule (Lambda)', pick: 'Your own check that no managed rule covers' },
          { name: 'Trigger: on change', pick: 'Check each time the resource config changes' },
          { name: 'Trigger: periodic', pick: 'Check on a schedule, e.g. every 2 hours' },
        ],
      },
      {
        title: 'What to do when non-compliant',
        rows: [
          { name: 'Remediation (SSM Automation)', pick: 'Fix it, e.g. deactivate IAM keys older than 90 days', note: 'Manual or automatic, with retries. AWS-managed or custom runbook (custom can call Lambda)' },
          { name: 'EventBridge rule', pick: 'React to non-compliance events' },
          { name: 'SNS topic', pick: 'Send all changes and compliance updates to admins (filter the topic)' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS CloudTrail', serviceId: 'cloudtrail', diff: 'Who made the API call. Config shows what the resource looks like now and before.' },
      { name: 'Amazon CloudWatch', serviceId: 'cloudwatch', diff: 'Performance metrics and logs, not configuration compliance.' },
      { name: 'IAM / SCPs', serviceId: 'iam', diff: 'Block actions before they happen. Config only detects and reports after.' },
      { name: 'AWS Trusted Advisor', serviceId: 'trusted-advisor', diff: 'Fixed AWS best-practice checks for the account. Config runs your chosen rules on each resource.' },
    ],
    numbers: [
      { label: 'Configuration item', value: '$0.003 each (continuous recording)' },
      { label: 'Rule evaluation', value: '$0.001 each (first 100,000 per month)' },
      { label: 'Free tier', value: 'none' },
      { label: 'Remediation retries', value: 'up to 5' },
    ],
    tips: [
      '"What changed, when, and is it compliant?" = Config.',
      'Config does NOT prevent actions. To block, use IAM or SCPs.',
      'Auto-fix non-compliant resources = Config rule + SSM Automation remediation.',
      'Many accounts and regions in one view = Config aggregator.',
      'Unrestricted SSH on security groups, public buckets = Config rules.',
    ],
    diagrams: ['config-remediation'],
    links: [
      { to: 'systems-manager', kind: 'uses', label: 'Automation fix' },
      { to: 'lambda', kind: 'uses', label: 'custom rules' },
      { to: 's3', kind: 'stores', label: 'config history' },
      { to: 'sns', kind: 'sends', label: 'changes' },
      { to: 'eventbridge', kind: 'sends', label: 'non-compliance' },
      { to: 'cloudtrail', kind: 'uses', label: 'who changed it' },
    ],
    aliases: ['Config rules', 'compliance', 'configuration history', 'aggregator'],
  },

  // ---------- CloudFormation ----------
  {
    id: 'cloudformation',
    name: 'AWS CloudFormation',
    icon: 'Arch_AWS-CloudFormation',
    job: 'management',
    home: 'region',
    status: 'full',
    notes: 'CloudFormation',
    oneLine: 'Infrastructure as code. Describe resources in a template; CloudFormation builds them in the right order.',
    where:
      'A stack lives in one region. AMI IDs and AZ names are per region, so hard-coded values tie a template to one region. ' +
      'Use the same template to repeat a setup across regions or accounts.',
    variants: [
      {
        title: 'Building blocks',
        rows: [
          { name: 'Template', pick: 'The code (YAML/JSON) that declares what you want', note: 'Declarative: you say what, not how' },
          { name: 'Stack', pick: 'One deployed copy of a template', note: 'Delete the stack = delete all its resources in the right order. Stack tags flow to every resource' },
          { name: 'Parameters', pick: 'Reuse one template with different inputs (dev, prod)', note: 'Can read values from SSM Parameter Store' },
          { name: 'Change set', pick: 'Preview what an update will add, change or remove', note: 'Watch for "Replacement = true": old resource deleted, new one made' },
          { name: 'Service role', pick: 'Least privilege: CloudFormation acts with its own IAM role', note: 'User needs only CloudFormation permissions + iam:PassRole. Cannot be removed from the stack later' },
          { name: 'Custom resource', pick: 'A resource CloudFormation does not support yet' },
          { name: 'StackSets', pick: 'Deploy one template to many accounts and regions in one go' },
          { name: 'Infrastructure Composer', pick: 'See a template as a diagram, or draw one', note: 'Was Application Composer' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Elastic Beanstalk', serviceId: 'elastic-beanstalk', diff: 'Runs your app code on a ready platform. CloudFormation builds any resources you declare.' },
      { name: 'AWS Service Catalog', serviceId: 'service-catalog', diff: 'A shop of approved CloudFormation products that users can launch themselves.' },
      { name: 'AWS Systems Manager', serviceId: 'systems-manager', diff: 'Manages what runs on servers (patches, commands). CloudFormation creates the resources.' },
    ],
    tips: [
      'Repeat the same architecture in many environments, regions or accounts = CloudFormation.',
      'Users create stacks without direct resource rights = service role + iam:PassRole.',
      'Preview an update before it runs = change set.',
      'Do not change stack resources by hand. Update the template.',
      'Save cost on dev: delete the stack at night, recreate it in the morning.',
    ],
    diagrams: ['cloudformation-change-set', 'cloudformation-stacksets'],
    links: [
      { to: 'iam', kind: 'uses', label: 'service role' },
      { to: 'systems-manager', kind: 'uses', label: 'parameters' },
    ],
    aliases: ['CFN', 'IaC', 'infrastructure as code', 'stack', 'template', 'StackSets', 'Application Composer'],
  },

  // ---------- Systems Manager ----------
  {
    id: 'systems-manager',
    name: 'AWS Systems Manager',
    short: 'SSM',
    icon: 'Arch_AWS-Systems-Manager',
    job: 'management',
    home: 'region',
    status: 'full',
    notes: 'Systems Manager',
    touches: [
      { scope: 'onprem', why: 'On-premises servers with the SSM Agent become managed nodes too' },
      { scope: 'subnet-private', why: 'The SSM Agent on each EC2 instance talks to SSM. No inbound port needed' },
    ],
    oneLine: 'One place to manage a fleet of servers: shell access, run commands, patch, schedule tasks, and store config.',
    where:
      'A regional service. Works on EC2 and on-premises servers that run the SSM Agent ("managed nodes", seen in Fleet Manager). ' +
      'EC2 needs an instance profile with the AmazonSSMManagedInstanceCore policy.',
    builtOn: {
      text: 'The SSM Agent on each server takes jobs from Systems Manager and runs them. Parameter Store SecureString values are encrypted with a KMS key (default aws/ssm).',
      parts: [{ name: 'SSM Agent' }, { name: 'KMS', serviceId: 'kms' }],
    },
    variants: [
      {
        title: 'Features',
        rows: [
          { name: 'Session Manager', pick: 'Shell on a server with no SSH, no bastion, no keys', note: 'Port 22 can stay closed. Session logs to S3 or CloudWatch Logs. Linux, macOS, Windows' },
          { name: 'Run Command', pick: 'Run a script or command on many servers at once', note: 'No SSH. Output to S3 / CloudWatch Logs, status to SNS. Logged in CloudTrail. EventBridge can trigger it' },
          { name: 'Patch Manager', pick: 'Patch OS, apps and security updates; get a compliance report', note: 'On demand or in a maintenance window. Uses the AWS-RunPatchBaseline document' },
          { name: 'Maintenance Windows', pick: 'Schedule when tasks run', note: 'Schedule + duration + targets + tasks' },
          { name: 'Automation', pick: 'Runbooks for ops tasks: restart instances, make an AMI, snapshot EBS or RDS', note: 'Started by console, SDK, EventBridge, maintenance window, or AWS Config remediation' },
          { name: 'Parameter Store', pick: 'Store config and secrets by path, e.g. /my-app/prod/db-password', note: 'Serverless. Versioned. IAM per path. EventBridge notifications. CloudFormation can read it' },
          { name: 'Fleet Manager', pick: 'See and manage all your managed nodes' },
        ],
      },
      {
        title: 'Parameter Store tiers',
        rows: [
          { name: 'Standard', pick: 'Most config values', note: 'Free. Up to 10,000 parameters, 4 KB each. No policies, no cross-account sharing' },
          { name: 'Advanced', pick: 'Big values, expiry policies, or sharing with other accounts', note: '$0.05 per parameter per month (from the lecture). Up to 100,000, 8 KB each. Can upgrade Standard -> Advanced, not back' },
        ],
      },
      {
        title: 'Parameter Store types and options',
        rows: [
          { name: 'String', pick: 'Plain text value' },
          { name: 'StringList', pick: 'Comma-separated list' },
          { name: 'SecureString', pick: 'Secrets, encrypted with KMS', note: 'Default key alias/aws/ssm or your own. Reader also needs KMS permission' },
          { name: 'Parameter policy (Advanced only)', pick: 'Expire a password (TTL) or warn if it is old', note: 'With EventBridge: e.g. warn 15 days before expiry, or if unchanged for 20 days' },
          { name: 'Get by path', pick: 'Read a whole branch, e.g. all /my-app/dev/ values', note: 'Add the recursive flag for nested levels' },
          { name: 'Public parameters', pick: 'AWS-published values, e.g. latest Amazon Linux AMI ID per region' },
        ],
      },
      {
        title: 'Ways to get a shell on EC2',
        rows: [
          { name: 'SSH', pick: 'Classic terminal access', note: 'Port 22 open, permanent SSH key' },
          { name: 'EC2 Instance Connect', pick: 'Browser shell', note: 'Port 22 open, temporary key pushed' },
          { name: 'Session Manager', pick: 'Most secure: nothing open inbound', note: 'No port 22, no keys. Needs SSM Agent + IAM role' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Secrets Manager', serviceId: 'secrets-manager', diff: 'For secrets with automatic rotation (Lambda) and RDS/Aurora integration. $0.40 per secret per month. Parameter Store has no rotation.' },
      { name: 'AWS CloudFormation', serviceId: 'cloudformation', diff: 'Creates resources from templates. SSM manages what runs on servers.' },
    ],
    numbers: [
      { label: 'Parameter Store Standard', value: 'free, 10,000 params, 4 KB each' },
      { label: 'Parameter Store Advanced', value: '100,000 params, 8 KB each, $0.05 per param per month' },
      { label: 'Session Manager inbound ports', value: 'none (port 22 can stay closed)' },
      { label: 'EC2 IAM policy', value: 'AmazonSSMManagedInstanceCore' },
    ],
    tips: [
      'Shell with no port 22, no bastion, no SSH keys = Session Manager.',
      'Run a script on 100 servers = Run Command.',
      'Patch on a schedule + compliance report = Patch Manager + Maintenance Window.',
      'AWS Config auto-remediation = SSM Automation runbook.',
      'Cheap config and secrets by path, no rotation = Parameter Store. Rotation = Secrets Manager.',
      'Parameter expiry (TTL) = Advanced tier only.',
    ],
    diagrams: ['systems-manager-session-manager', 'systems-manager-patching'],
    links: [
      { to: 'ec2', kind: 'uses', label: 'manages nodes' },
      { to: 'kms', kind: 'uses', label: 'SecureString' },
      { to: 's3', kind: 'stores', label: 'session/command logs' },
      { to: 'cloudwatch', kind: 'sends', label: 'logs' },
      { to: 'secrets-manager', kind: 'alternative', label: 'Parameter Store' },
    ],
    aliases: ['Simple Systems Manager', 'SSM Agent', 'Parameter Store', 'SSM Parameter Store', 'Session Manager', 'Run Command', 'Patch Manager', 'Maintenance Windows', 'Automation runbook', 'OpsCenter'],
  },

  // ---------- Trusted Advisor ----------
  {
    id: 'trusted-advisor',
    name: 'AWS Trusted Advisor',
    icon: 'Arch_AWS-Trusted-Advisor',
    job: 'management',
    home: 'global',
    status: 'full',
    notes: 'Well-Architected & Trusted Advisor',
    oneLine: 'Automatic checks on your account with advice: cost, security, limits and more. Nothing to install.',
    where: 'Account-wide, from the console. How many checks you see depends on your support plan.',
    variants: [
      {
        title: 'Check categories',
        rows: [
          { name: 'Cost optimization', pick: 'Idle or under-used resources', note: 'Includes Reserved Instance expiration: RIs ending in the next 30 days or ended in the last 30' },
          { name: 'Performance', pick: 'Speed and throughput advice' },
          { name: 'Security', pick: 'Public EBS/RDS snapshots, root account use, open security group ports, S3 bucket permissions' },
          { name: 'Fault tolerance', pick: 'Resilience gaps' },
          { name: 'Service limits', pick: 'Close to a quota, e.g. ASG, CloudFormation stacks, DynamoDB capacity' },
          { name: 'Operational excellence', pick: 'Operations best practices' },
        ],
      },
      {
        title: 'Access by support plan',
        rows: [
          { name: 'Basic (and Developer)', pick: 'Free core checks', note: 'All service limits checks plus selected security and fault tolerance checks' },
          { name: 'Business / Enterprise', pick: 'Full set of checks + AWS Support API access', note: 'AWS now names this Business Support+, Enterprise Support or Unified Operations. Exam may use the old names' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Well-Architected Tool', serviceId: 'well-architected', diff: 'You answer questions about one workload. Trusted Advisor scans the account automatically.' },
      { name: 'AWS Config', serviceId: 'config', diff: 'Your own rules on each resource, with history. Trusted Advisor = fixed AWS checks.' },
      { name: 'AWS Compute Optimizer', serviceId: 'compute-optimizer', diff: 'Right-sizing advice for compute only, from usage data.' },
    ],
    numbers: [
      { label: 'Categories', value: '6' },
      { label: 'Full checks + Support API', value: 'Business / Enterprise support plan' },
    ],
    tips: [
      'Account-wide best-practice checks across 6 categories = Trusted Advisor.',
      'All checks or programmatic access (Support API) = Business or Enterprise support.',
      'Free tier sees service limits and a few core security checks.',
      'Warn before Reserved Instances run out = Trusted Advisor RI expiration check. RIs do not auto-renew; usage falls back to On-Demand price.',
      'Note: AWS says Developer and Business Support end on 1 January 2027 (replaced by Business Support+).',
    ],
    links: [
      { to: 'well-architected', kind: 'alternative', label: 'often confused' },
    ],
    aliases: ['TA', 'support plan checks'],
  },

  // ---------- Well-Architected Tool ----------
  {
    id: 'well-architected',
    name: 'AWS Well-Architected Tool',
    icon: 'Arch_AWS-Well-Architected-Tool',
    job: 'management',
    home: 'global',
    status: 'full',
    notes: 'Well-Architected & Trusted Advisor',
    oneLine: 'Review a workload against the six pillars of the Well-Architected Framework, and get an improvement plan.',
    where: 'A console tool. You define a workload (owner, environment, regions, account IDs) and answer questions about it.',
    variants: [
      {
        title: 'The six pillars (know the names)',
        rows: [
          { name: 'Operational Excellence', pick: 'Run and improve operations' },
          { name: 'Security', pick: 'Protect data and systems' },
          { name: 'Reliability', pick: 'Recover from failure, meet demand' },
          { name: 'Performance Efficiency', pick: 'Use resources efficiently as needs change' },
          { name: 'Cost Optimization', pick: 'Avoid waste' },
          { name: 'Sustainability', pick: 'Reduce environmental impact' },
        ],
      },
      {
        title: 'Tool parts',
        rows: [
          { name: 'Lens', pick: 'A set of questions', note: 'Well-Architected Framework, Serverless, SaaS, FTR, or your own custom lens' },
          { name: 'Risks', pick: 'High and medium risks found from your answers' },
          { name: 'Improvement plan', pick: 'What to fix, linked to the framework' },
          { name: 'Milestone', pick: 'Save a snapshot of the review to track progress' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Trusted Advisor', serviceId: 'trusted-advisor', diff: 'Automatic account scan. The Well-Architected Tool is a guided question review of one workload.' },
    ],
    numbers: [
      { label: 'Pillars', value: '6' },
    ],
    tips: [
      'Memorize the six pillar names. Sustainability is the newest.',
      'Pillars work together, not as trade-offs.',
      'Design principles: stop guessing capacity, test at production scale, automate, evolve, use data, game days.',
      'Review a workload against best practices = Well-Architected Tool.',
    ],
    links: [
      { to: 'trusted-advisor', kind: 'alternative', label: 'often confused' },
    ],
    aliases: ['Well-Architected Framework', 'WAF review', 'six pillars', 'WA Tool'],
  },

  // ---------- CLI ----------
  {
    id: 'cli',
    name: 'AWS Command Line Interface',
    short: 'CLI',
    icon: 'Arch_AWS-Command-Line-Interface',
    job: 'management',
    home: 'onprem',
    status: 'full',
    notes: 'AWS CLI & CloudShell',
    touches: [
      { scope: 'region', why: 'CloudShell runs in the console, in the region you are in (not every region has it)' },
    ],
    oneLine: 'Control AWS by typing commands that start with "aws", e.g. aws s3 cp. Good for scripts.',
    where:
      'Installed on your laptop or server. Calls AWS public APIs over the internet. ' +
      'It has exactly the same rights as the user whose access keys it uses.',
    variants: [
      {
        title: 'Ways to reach AWS',
        rows: [
          { name: 'Management Console', pick: 'Click in a web browser', note: 'Username + password (+ MFA)' },
          { name: 'AWS CLI', pick: 'Commands in a terminal, scripts, automation', note: 'Uses access keys. Use version 2. Built on the Python SDK (Boto)' },
          { name: 'AWS SDK', pick: 'Call AWS from your own app code', note: 'Uses access keys. JavaScript, Python, Java, Go, .NET, C++ and more; also mobile and IoT SDKs' },
          { name: 'AWS CloudShell', pick: 'Free terminal in the browser, no setup', note: 'CLI preinstalled. Uses your console login, no keys. Home folder files persist. Upload/download files. Not in every region' },
        ],
      },
      {
        title: 'Credentials',
        rows: [
          { name: 'Access key ID', pick: 'Like a username for CLI/SDK' },
          { name: 'Secret access key', pick: 'Like a password for CLI/SDK', note: 'Shown only once at creation. Never share' },
          { name: 'IAM role', pick: 'Code running on AWS (EC2, Lambda)', note: 'Never put access keys on an instance' },
          { name: 'IAM Identity Center login', pick: 'CLI v2 for people, with short-lived credentials', note: 'AWS suggests this or CloudShell instead of long-term keys' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS CloudShell', diff: 'The CLI already set up in the browser. No install, no access keys.' },
      { name: 'Session Manager', serviceId: 'systems-manager', diff: 'A shell on your EC2 server. The CLI / CloudShell call AWS APIs, not log in to servers.' },
    ],
    numbers: [
      { label: 'Secret access key', value: 'shown once only' },
      { label: 'CloudShell price', value: 'free' },
    ],
    tips: [
      'Access keys power the CLI and SDK. Keep them secret.',
      'Apps on EC2 or Lambda = IAM role, never access keys.',
      'Free browser terminal with your console rights = CloudShell.',
      'Remove a user\'s permission -> the same call fails in console and CLI.',
    ],
    links: [
      { to: 'iam', kind: 'uses', label: 'access keys' },
      { to: 'identity-center', kind: 'uses', label: 'SSO login' },
    ],
    aliases: ['AWS CLI', 'CloudShell', 'AWS CloudShell', 'SDK', 'Boto3', 'access keys', 'Management Console', 'aws configure'],
  },

  // ---------- Grey services ----------
  {
    id: 'codedeploy',
    name: 'AWS CodeDeploy',
    icon: 'Arch_AWS-CodeDeploy',
    job: 'management',
    home: 'region',
    status: 'grey',
    oneLine: 'Deploys new app versions to EC2, on-premises servers, Lambda or ECS, with automatic rollback.',
    where: 'Regional. EC2 and on-premises servers need the CodeDeploy agent. Lambda and ECS need no agent.',
    variants: [
      {
        title: 'Deployment types',
        rows: [
          { name: 'In-place', pick: 'Update the app on the same servers, a few at a time', note: 'EC2 and on-premises only. Servers go out of service while updated' },
          { name: 'Blue/green', pick: 'Build a new (green) set, then move traffic from the old (blue) set', note: 'EC2 behind a load balancer, Lambda, ECS. Easy rollback to blue' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Load balancer weights / Lambda aliases', serviceId: 'elb', diff: 'CodeDeploy does not split traffic itself. It moves traffic through an ALB / NLB target group, a Lambda alias, or ECS behind a load balancer.' },
      { name: 'AWS Elastic Beanstalk', serviceId: 'elastic-beanstalk', diff: 'Runs the whole app platform for you. CodeDeploy only pushes code to compute you already have.' },
    ],
    tips: [
      'Deploy code to EC2 / on-premises / Lambda / ECS with rollback = CodeDeploy.',
      'CodeDeploy has a blue/green type, but it is not a traffic router. Blue/green with no DNS caching = ALB weighted target groups or Global Accelerator.',
    ],
    links: [
      { to: 'ec2', kind: 'uses', label: 'deploys to' },
      { to: 'lambda', kind: 'uses', label: 'alias traffic shift' },
      { to: 'elb', kind: 'uses', label: 'blue/green traffic' },
    ],
    aliases: ['deployment', 'blue/green deployment', 'in-place deployment', 'CodeDeploy agent', 'appspec'],
  },
  {
    id: 'health-dashboard',
    name: 'AWS Health Dashboard',
    icon: 'Arch_AWS-Health-Dashboard',
    job: 'management',
    home: 'global',
    status: 'grey',
    oneLine: 'Shows AWS service problems and planned events, both for everyone and for the resources in your account.',
    where: 'Global view in the console. Account events also go to EventBridge.',
    variants: [
      {
        title: 'Two views',
        rows: [
          { name: 'Service health', pick: 'Is a service down in a region, for everyone?', note: 'Was the Service Health Dashboard' },
          { name: 'Your account health', pick: 'Events that hit your resources, e.g. scheduled EC2 maintenance', note: 'Was the Personal Health Dashboard' },
        ],
      },
    ],
    tips: [
      'AWS outage or maintenance affecting YOUR resources = AWS Health Dashboard (account view).',
      'Automate a response to a Health event = EventBridge rule on AWS Health events.',
    ],
    links: [
      { to: 'eventbridge', kind: 'sends', label: 'health events' },
    ],
    aliases: ['Personal Health Dashboard', 'PHD', 'Service Health Dashboard', 'AWS Health'],
  },
  {
    id: 'license-manager',
    name: 'AWS License Manager',
    icon: 'Arch_AWS-License-Manager',
    job: 'management',
    home: 'region',
    status: 'grey',
    oneLine: 'Tracks and limits software licences (e.g. Microsoft, Oracle) you use on AWS and on premises.',
    where: 'Regional. Can track usage across accounts in AWS Organizations.',
    tips: [
      'Stop going over licence counts when you bring your own licence (BYOL) = License Manager rules.',
      'Per-socket / per-core licences often pair with EC2 Dedicated Hosts.',
    ],
    links: [
      { to: 'ec2', kind: 'uses', label: 'tracks licences' },
    ],
    aliases: ['BYOL', 'licence', 'license tracking'],
  },
  {
    id: 'grafana',
    name: 'Amazon Managed Grafana',
    icon: 'Arch_Amazon-Managed-Grafana',
    job: 'management',
    home: 'region',
    status: 'grey',
    oneLine: 'Managed Grafana: dashboards that pull data from many sources such as CloudWatch and Prometheus.',
    where: 'Regional. You create a workspace. Users sign in with IAM Identity Center or SAML.',
    tips: [
      'Grafana dashboards without running Grafana servers = Managed Grafana.',
      'Often paired with Managed Service for Prometheus for container metrics.',
    ],
    links: [
      { to: 'cloudwatch', kind: 'uses', label: 'data source' },
      { to: 'prometheus', kind: 'uses', label: 'data source' },
    ],
    aliases: ['AMG', 'Grafana'],
  },
  {
    id: 'prometheus',
    name: 'Amazon Managed Service for Prometheus',
    icon: 'Arch_Amazon-Managed-Service-for-Prometheus',
    job: 'management',
    home: 'region',
    status: 'grey',
    oneLine: 'Managed, Prometheus-compatible store for container metrics. Query with PromQL.',
    where: 'Regional. You create a workspace. Data is stored across several AZs.',
    tips: [
      'Already use Prometheus on Kubernetes and want no servers to run = Managed Service for Prometheus.',
      'Show the metrics in dashboards = Amazon Managed Grafana.',
    ],
    links: [
      { to: 'eks', kind: 'uses', label: 'collects metrics' },
    ],
    aliases: ['AMP', 'Prometheus', 'PromQL'],
  },
  {
    id: 'proton',
    name: 'AWS Proton',
    icon: 'Arch_AWS-Proton',
    job: 'management',
    home: 'region',
    status: 'grey',
    oneLine: 'Platform teams publish standard templates; developers deploy containers or serverless apps from them.',
    where: 'Regional. Templates are built on CloudFormation (or Terraform).',
    tips: [
      'Mostly a distractor. Self-service standard stacks for many teams is usually Service Catalog.',
      'AWS has announced end of support for Proton. Check its current status.',
    ],
    links: [
      { to: 'cloudformation', kind: 'uses', label: 'templates' },
    ],
  },
  {
    id: 'service-catalog',
    name: 'AWS Service Catalog',
    icon: 'Arch_AWS-Service-Catalog',
    job: 'management',
    home: 'region',
    status: 'grey',
    oneLine: 'A self-service shop of approved products. Admins publish CloudFormation templates; users launch only those.',
    where: 'Regional. Portfolios can be shared with other accounts, e.g. through AWS Organizations.',
    builtOn: {
      text: 'Launching a product makes a CloudFormation stack. Terraform configs also work as products.',
      parts: [{ name: 'CloudFormation', serviceId: 'cloudformation' }],
    },
    variants: [
      {
        title: 'Parts',
        rows: [
          { name: 'Product', pick: 'One CloudFormation template users can launch' },
          { name: 'Portfolio', pick: 'A set of products, with who may use them (IAM)' },
          { name: 'Launch constraint', pick: 'Users launch with a set IAM role, not their own rights', note: 'Users need no direct rights on the resources' },
        ],
      },
    ],
    tips: [
      'Let users launch only approved, pre-set stacks = Service Catalog.',
      'Governance + self-service + CloudFormation in one question = Service Catalog.',
    ],
    links: [
      { to: 'cloudformation', kind: 'uses', label: 'products' },
    ],
  },
  {
    id: 'xray',
    name: 'AWS X-Ray',
    icon: 'Arch_AWS-X-Ray',
    job: 'management',
    home: 'region',
    status: 'grey',
    oneLine: 'Traces one request as it passes through many services. Shows a service map, delays and errors.',
    where: 'Regional. Apps send trace data with the SDK or an agent (e.g. X-Ray daemon or OpenTelemetry collector). Lambda and API Gateway have a tracing switch.',
    tips: [
      'Find which microservice is slow or failing = X-Ray tracing.',
      'Distributed tracing / service map = X-Ray. Metrics and logs = CloudWatch.',
      'The app needs IAM permission to send traces.',
    ],
    links: [
      { to: 'lambda', kind: 'uses', label: 'traces' },
      { to: 'api-gateway', kind: 'uses', label: 'traces' },
    ],
    aliases: ['tracing', 'distributed tracing', 'service map'],
  },
];
