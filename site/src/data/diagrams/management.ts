import type { Diagram } from '../../types';
import { E, G, I, N } from './h';

const CW = 'Arch_Amazon-CloudWatch';
const LOGS = 'Res_Amazon-CloudWatch_Logs';
const ALARM = 'Res_Amazon-CloudWatch_Alarm';
const TOPIC = 'Res_Amazon-Simple-Notification-Service_Topic';
const BUCKET = 'Res_Amazon-Simple-Storage-Service_Bucket';
const EC2 = 'Res_Amazon-EC2_Instance';
const EB_RULE = 'Res_Amazon-EventBridge_Rule';
const STACK = 'Res_AWS-CloudFormation_Stack';

export const managementDiagrams: Diagram[] = [
  // ---------------- CloudWatch ----------------
  {
    id: 'cloudwatch-agent-alarm',
    serviceId: 'cloudwatch',
    title: 'CloudWatch Unified Agent + alarm actions',
    caption:
      'The CloudWatch Unified Agent runs on EC2 and on on-prem servers. The agent sends extra metrics like RAM and disk used, plus log files. ' +
      'An alarm watches a metric. When the alarm is in ALARM state, the alarm can notify SNS, scale an Auto Scaling group, or recover, reboot or stop the instance. ' +
      'Exam hint: memory metrics need the agent. The server needs an IAM role (or access keys on-prem).',
    nodes: [
      G('aws', 'cloud', 0, 0, 220, 150, 'AWS'),
      I('ec2', 25, 42, 'Res_Amazon-EC2_Instance-with-CloudWatch', 'EC2 instance', 'Unified Agent + IAM role', { w: 170 }),
      G('dc', 'onprem', 0, 190, 220, 150, 'On-premises'),
      I('srv', 25, 232, 'Res_Server', 'On-prem server', 'Unified Agent', { w: 170 }),
      I('metrics', 340, 40, CW, 'CloudWatch Metrics', 'CPU, RAM, disk used, swap', { w: 190 }),
      I('logs', 500, 240, LOGS, 'CloudWatch Logs', 'app + system log files', { w: 190 }),
      I('alarm', 760, 140, ALARM, 'CloudWatch alarm', 'RAM > 80% for 5 min', { w: 170 }),
      I('sns', 1030, 0, TOPIC, 'SNS topic', 'email the on-call team', { w: 170 }),
      I('asg', 1030, 140, 'Arch_Amazon-EC2-Auto-Scaling', 'Auto Scaling group', 'add or remove EC2', { w: 170 }),
      I('act', 1030, 280, EC2, 'EC2 action', 'recover / reboot / stop', { w: 170 }),
      N('n', 0, 380, 420, 'Default EC2 metrics have no RAM or disk used. You need the agent.'),
    ],
    edges: [
      E('ec2', 'metrics', '1. metrics'),
      E('srv', 'metrics'),
      E('ec2', 'logs', undefined, { dashed: true }),
      E('srv', 'logs', '1. logs', { dashed: true }),
      E('metrics', 'alarm', '2. watch metric'),
      E('alarm', 'sns', '3. notify'),
      E('alarm', 'asg', '3. scale'),
      E('alarm', 'act', '3. fix instance'),
    ],
  },
  {
    id: 'cloudwatch-metric-filter',
    serviceId: 'cloudwatch',
    title: 'Alert on log errors: metric filter + alarm',
    caption:
      'The app writes logs to a log group. A metric filter counts lines that match "ERROR" and adds the count to a custom metric. ' +
      'An alarm on that custom metric sends an SNS alert when errors pass a limit. ' +
      'Exam hint: "alert when a word appears in logs" means a metric filter plus an alarm. The metric filter only counts new log lines.',
    nodes: [
      I('app', 0, 0, EC2, 'App on EC2', 'writes ERROR lines'),
      I('lg', 290, 0, LOGS, 'Log group', '/app/prod'),
      I('mf', 580, 0, 'Res_Amazon-CloudWatch_Rule', 'Metric filter', 'pattern: "ERROR"'),
      I('metric', 580, 230, CW, 'Custom metric', 'ErrorCount'),
      I('alarm', 870, 230, ALARM, 'Alarm', 'ErrorCount > 10 in 5 min', { w: 180 }),
      I('sns', 1170, 230, TOPIC, 'SNS topic', 'email / chat alert'),
      N('n', 0, 250, 420, 'Metric filters count only new log lines, never old ones.'),
    ],
    edges: [
      E('app', 'lg', '1. log lines'),
      E('lg', 'mf', '2. match'),
      E('mf', 'metric', '3. +1 per match'),
      E('metric', 'alarm', '4. check'),
      E('alarm', 'sns', '5. ALARM'),
    ],
  },
  {
    id: 'cloudwatch-logs-central',
    serviceId: 'cloudwatch',
    title: 'Central logging: subscription filters to Firehose',
    caption:
      'Each account has a subscription filter on its log groups. The subscription filter streams matching log events in near real time to Data Firehose in a central logging account. ' +
      'Firehose delivers to one S3 bucket for archive and to OpenSearch for search. ' +
      'Cross-account streaming needs a log destination with an access policy. An export task to S3 is batch (up to 12 hours), not real time.',
    nodes: [
      G('a1', 'plain', 0, 0, 240, 150, 'Account A'),
      I('lg1', 45, 42, LOGS, 'Log group', 'subscription filter'),
      G('a2', 'plain', 0, 190, 240, 150, 'Account B'),
      I('lg2', 45, 232, LOGS, 'Log group', 'subscription filter'),
      G('a3', 'plain', 0, 380, 240, 150, 'Account C'),
      I('lg3', 45, 422, LOGS, 'Log group', 'subscription filter'),
      G('central', 'plain', 340, 0, 540, 530, 'Central logging account'),
      I('fh', 400, 217, 'Arch_Amazon-Data-Firehose', 'Data Firehose', 'near real time'),
      I('s3', 670, 80, BUCKET, 'Central S3 bucket', 'long-term archive', { w: 170 }),
      I('os', 670, 360, 'Arch_Amazon-OpenSearch-Service', 'OpenSearch', 'search + dashboards', { w: 170 }),
      N('n', 0, 570, 520, 'Export task to S3 is batch (up to 12 h). Real time = subscription filter.'),
    ],
    edges: [
      E('lg1', 'fh'),
      E('lg2', 'fh', '1. stream'),
      E('lg3', 'fh'),
      E('fh', 's3', '2. archive'),
      E('fh', 'os', '2. index'),
    ],
  },

  // ---------------- CloudTrail ----------------
  {
    id: 'cloudtrail-api-alert',
    serviceId: 'cloudtrail',
    title: 'Alert on a risky API call: CloudTrail + EventBridge',
    caption:
      'Someone deletes a bucket or logs in as root. CloudTrail records the API call and sends the call as an event to EventBridge. ' +
      'An EventBridge rule matches that call. The rule then triggers SNS to alert people, or Lambda to react. ' +
      'Exam hint: "alert when a specific API is called" means CloudTrail plus an EventBridge rule.',
    nodes: [
      I('user', 0, 120, 'Res_User', 'Root user / admin', 'calls DeleteBucket', { w: 170 }),
      I('ct', 290, 120, 'Arch_AWS-CloudTrail', 'CloudTrail', 'records the API call'),
      I('eb', 540, 120, EB_RULE, 'EventBridge rule', 'match: DeleteBucket', { w: 170 }),
      I('sns', 820, 0, TOPIC, 'SNS topic', 'email security team', { w: 170 }),
      I('lam', 820, 240, 'Arch_AWS-Lambda', 'Lambda', 'react: log, tag, fix', { w: 170 }),
      N('n', 200, 290, 320, 'Management events (DeleteBucket, console login) are logged by default. Data events are not.'),
    ],
    edges: [
      E('user', 'ct', '1. API call'),
      E('ct', 'eb', '2. event'),
      E('eb', 'sns', '3. notify'),
      E('eb', 'lam', '3. invoke'),
    ],
  },
  {
    id: 'cloudtrail-audit',
    serviceId: 'cloudtrail',
    title: 'Long-term audit: trail to S3, query with Athena',
    caption:
      'Event history in the console keeps only 90 days. A trail for all regions writes log files to S3. ' +
      'Log file integrity validation proves nobody changed the log files. ' +
      'The trail can also stream to CloudWatch Logs for search and alarms. ' +
      'Exam hint: audit older than 90 days means a trail to S3, queried with Athena.',
    nodes: [
      I('api', 0, 170, 'Res_Users', 'API activity', 'every region, every user', { w: 170 }),
      I('hist', 270, 0, 'Arch_AWS-CloudTrail', 'Event history', 'console, 90 days only', { w: 170 }),
      I('trail', 270, 190, 'Arch_AWS-CloudTrail', 'Trail', 'applies to all regions', { w: 170 }),
      I('s3', 540, 100, BUCKET, 'S3 bucket', 'log file integrity validation', { w: 200 }),
      I('cwl', 540, 310, LOGS, 'CloudWatch Logs', 'search + metric filters', { w: 200 }),
      I('athena', 840, 100, 'Arch_Amazon-Athena', 'Athena', 'SQL on old events', { w: 170 }),
      N('n', 840, 300, 220, 'Event history = 90 days. Older audit = S3 + Athena.'),
    ],
    edges: [
      E('api', 'hist', 'always on', { dashed: true }),
      E('api', 'trail', '1. API calls'),
      E('trail', 's3', '2. log files'),
      E('trail', 'cwl', '2. optional stream', { dashed: true }),
      E('s3', 'athena', '3. query'),
    ],
  },

  // ---------------- Config ----------------
  {
    id: 'config-remediation',
    serviceId: 'config',
    title: 'Config rule finds a bad change, SSM fixes it',
    caption:
      'Someone opens SSH to the world. AWS Config records the new configuration item and checks the configuration item against a rule. ' +
      'The resource becomes NON_COMPLIANT. Then an SSM Automation document fixes the resource, and EventBridge sends an SNS alert. ' +
      'An aggregator shows compliance for many accounts and regions in one place. Exam hint: Config detects and fixes, but Config does not block the change.',
    nodes: [
      I('sg', 0, 150, 'Res_Firewall', 'Security group change', 'port 22 open to 0.0.0.0/0', { w: 190 }),
      I('config', 290, 150, 'Arch_AWS-Config', 'AWS Config', 'records config item', { w: 170 }),
      I('rule', 580, 150, 'Res_Document', 'Config rule', 'restricted-ssh', { w: 170, tone: 'bad' }),
      I('rem', 850, 20, 'Res_AWS-Systems-Manager_Automation', 'SSM Automation', 'removes the bad rule', { w: 180, tone: 'good' }),
      I('eb', 850, 280, EB_RULE, 'EventBridge rule', 'on NON_COMPLIANT', { w: 180 }),
      I('sns', 1130, 280, TOPIC, 'SNS topic', 'alert the team'),
      I('agg', 290, 360, 'Res_AWS-Organizations_Management-Account', 'Config aggregator', 'many accounts + regions', { w: 170 }),
      N('n', 580, 420, 240, 'Config detects and fixes. It does not prevent the change.'),
    ],
    edges: [
      E('sg', 'config', '1. change'),
      E('config', 'rule', '2. evaluate'),
      E('rule', 'rem', '3. auto-remediate', { tone: 'good' }),
      E('rule', 'eb', '3. NON_COMPLIANT', { tone: 'bad' }),
      E('eb', 'sns', '4. alert'),
      E('config', 'agg', 'one view', { dashed: true }),
    ],
  },

  // ---------------- CloudFormation ----------------
  {
    id: 'cloudformation-change-set',
    serviceId: 'cloudformation',
    title: 'Safe updates: template, change set, then stack',
    caption:
      'The template lives in S3 or Git. Before an update, you create a change set to preview what will be added, changed or replaced. ' +
      'When you execute the change set, CloudFormation updates the stack. The stack creates resources in the right order using a service role. ' +
      'Drift detection finds manual changes. Deleting the stack deletes all its resources.',
    nodes: [
      I('dev', 0, 150, 'Res_User', 'DevOps engineer', 'edits code, not console'),
      I('tpl', 255, 150, 'Res_AWS-CloudFormation_Template', 'Template', 'in S3 or a Git repo'),
      I('cs', 510, 150, 'Res_AWS-CloudFormation_Change-Set', 'Change set', 'preview: add, modify, replace', { w: 190 }),
      I('stack', 805, 150, STACK, 'Stack', 'delete stack removes all'),
      I('role', 795, 0, 'Res_AWS-Identity-Access-Management_Role', 'Service role', 'CFN acts with this role', { w: 170 }),
      G('res', 'plain', 1110, 40, 220, 440, 'Stack resources'),
      I('r1', 1145, 85, 'Res_Firewall', 'Security group'),
      I('r2', 1145, 221, EC2, 'EC2 instance'),
      I('r3', 1145, 357, BUCKET, 'S3 bucket'),
      N('n', 510, 330, 260, 'Drift detection: finds resources changed by hand outside CloudFormation.'),
    ],
    edges: [
      E('dev', 'tpl', '1. commit'),
      E('tpl', 'cs', '2. create'),
      E('cs', 'stack', '3. execute'),
      E('stack', 'role', 'assumes', { dashed: true }),
      E('stack', 'res', '4. create in order'),
    ],
  },
  {
    id: 'cloudformation-stacksets',
    serviceId: 'cloudformation',
    title: 'StackSets: one template to many accounts and regions',
    caption:
      'An admin account creates a StackSet from one template. CloudFormation deploys a stack instance into each target account and region in the Organization. ' +
      'When automatic deployment is on, an account that joins the target OU gets the stack by itself. ' +
      'Exam hint: same resources in many accounts or regions means StackSets.',
    nodes: [
      I('admin', 0, 200, 'Res_AWS-Organizations_Management-Account', 'Admin account', 'management or delegated admin', { w: 200 }),
      I('ss', 300, 200, 'Arch_AWS-CloudFormation', 'StackSet', 'one template'),
      G('org', 'cloud', 620, 0, 440, 580, 'AWS Organization'),
      G('accA', 'plain', 650, 40, 380, 150, 'Account A'),
      I('a1', 670, 82, STACK, 'Stack instance', 'us-east-1'),
      I('a2', 850, 82, STACK, 'Stack instance', 'eu-west-1'),
      G('accB', 'plain', 650, 220, 380, 150, 'Account B'),
      I('b1', 670, 262, STACK, 'Stack instance', 'us-east-1'),
      I('b2', 850, 262, STACK, 'Stack instance', 'eu-west-1'),
      G('accN', 'plain', 650, 400, 240, 150, 'New account joins the OU'),
      I('n1', 690, 442, STACK, 'Stack instance', 'auto-deployed', { tone: 'good' }),
      N('n', 0, 380, 420, 'One operation creates, updates or deletes stacks in all target accounts and regions.'),
    ],
    edges: [
      E('admin', 'ss', '1. create'),
      E('ss', 'accA', '2. deploy'),
      E('ss', 'accB'),
      E('ss', 'accN', 'auto-deploy', { dashed: true, tone: 'good' }),
    ],
  },

  // ---------------- Systems Manager ----------------
  {
    id: 'systems-manager-session-manager',
    serviceId: 'systems-manager',
    title: 'Session Manager: shell on a private EC2, no SSH',
    caption:
      'The admin starts a session from the console or CLI. The SSM Agent on the instance talks out over HTTPS, so you need no port 22, no bastion and no SSH keys. ' +
      'IAM decides who can open a session. If the instance is in a private subnet, the instance needs VPC endpoints (ssm, ssmmessages, ec2messages) or a NAT gateway. ' +
      'Session logs can go to S3 or CloudWatch Logs.',
    nodes: [
      I('admin', 0, 130, 'Res_User', 'Admin', 'console or AWS CLI'),
      I('ssm', 275, 130, 'Res_AWS-Systems-Manager_Session-Manager', 'Session Manager', 'IAM checks who may connect', { w: 180 }),
      G('vpc', 'vpc', 695, 0, 580, 310, 'VPC'),
      G('priv', 'private', 715, 40, 540, 250, 'Private subnet', 'no inbound port 22'),
      I('vpce', 740, 120, 'Res_Amazon-VPC_Endpoints', 'VPC endpoints', 'ssm, ssmmessages, ec2messages', { w: 230 }),
      I('ec2', 1075, 120, EC2, 'EC2 + SSM Agent', 'IAM role for SSM', { w: 160 }),
      I('s3', 170, 380, BUCKET, 'S3 bucket', 'session logs'),
      I('cwl', 380, 380, LOGS, 'CloudWatch Logs', 'session logs'),
      N('n', 660, 380, 280, 'No SSH key, no bastion, no open port. Access is by IAM.', 'good'),
    ],
    edges: [
      E('admin', 'ssm', '1. start session'),
      E('vpce', 'ssm', '2. agent connects out (HTTPS 443)'),
      E('vpce', 'ec2', '3. shell'),
      E('ssm', 's3', '4. logs', { dashed: true }),
      E('ssm', 'cwl', undefined, { dashed: true }),
    ],
  },
  {
    id: 'systems-manager-patching',
    serviceId: 'systems-manager',
    title: 'Patch a fleet on a schedule with Patch Manager',
    caption:
      'A maintenance window sets when patching may run. Patch Manager uses a patch baseline to decide which patches are approved. ' +
      'Run Command runs AWS-RunPatchBaseline on EC2 and on-prem servers, picked by tag. ' +
      'Each server reports back, and the reports build a patch compliance report. Every server needs the SSM Agent and an IAM role.',
    nodes: [
      I('mw', 0, 170, 'Res_AWS-Systems-Manager_Maintenance-Windows', 'Maintenance Window', 'Sun 02:00, 3 hours', { w: 180 }),
      I('pm', 310, 170, 'Res_AWS-Systems-Manager_Patch-Manager', 'Patch Manager', 'patch baseline', { w: 170 }),
      I('rc', 615, 170, 'Res_AWS-Systems-Manager_Run-Command', 'Run Command', 'AWS-RunPatchBaseline', { w: 180 }),
      G('aws', 'cloud', 905, 0, 260, 150, 'AWS'),
      I('fleet', 935, 42, 'Res_Amazon-EC2_Instances', 'EC2 fleet', 'tag Patch Group = prod', { w: 200 }),
      G('dc', 'onprem', 905, 190, 260, 150, 'On-premises'),
      I('onp', 935, 232, 'Res_Servers', 'On-prem servers', 'SSM Agent, hybrid activation', { w: 200 }),
      I('rep', 1040, 400, 'Res_Document', 'Compliance report', 'missing / installed patches', { w: 190 }),
      N('n', 0, 340, 300, 'Same SSM Agent as Session Manager. No SSH needed.'),
    ],
    edges: [
      E('mw', 'pm', '1. on schedule'),
      E('pm', 'rc', '2. run baseline'),
      E('rc', 'aws', '3. by tag'),
      E('rc', 'dc'),
      E('aws', 'rep', '4. compliance', { dashed: true, from: 'r', to: 'r' }),
      E('dc', 'rep', '4. compliance', { dashed: true }),
    ],
  },

  // ---------------- Built on (behind the scenes) ----------------
  {
    id: 'built-cloudtrail-two-stores',
    serviceId: 'cloudtrail',
    title: 'Behind CloudTrail: one event per API call, kept in two places',
    caption:
      'Every API call (console, CLI, SDK, or one AWS service calling another) becomes one event. The event records who, when, which service and action, region, source IP, and the result. ' +
      'Event history keeps 90 days of management events in each region. Event history is on from day one, free, and cannot be edited. Your trails do not change Event history. You search Event history one region at a time. ' +
      'A trail is optional. A trail writes log files to your S3 bucket (about every 5 minutes), can add data events, and also passes events to the EventBridge default bus. ' +
      'The bus does not keep the events, so a rule must catch them. Global services such as IAM log their events in us-east-1. ' +
      'Exam hint: if you need events older than 90 days, data events, or alerts on an API call, you need a trail.',
    nodes: [
      I('call', 0, 200, 'Res_Users', 'Any API call', 'console, CLI, SDK, services', { w: 190 }),
      I('ct', 300, 200, 'Arch_AWS-CloudTrail', 'CloudTrail', 'one event per call', { w: 170 }),
      I('hist', 620, 0, 'Res_Documents', 'Event history', 'always on, free, 90 days', { w: 200, tone: 'good' }),
      I('trail', 620, 200, 'Arch_AWS-CloudTrail', 'Trail (optional)', 'you make it, stop or delete it', { w: 200 }),
      I('s3', 960, 200, BUCKET, 'Your S3 bucket', 'kept as long as you like', { w: 190, tone: 'good' }),
      I('bus', 620, 410, 'Res_Amazon-EventBridge_Default-Event-Bus', 'EventBridge default bus', 'routes only, keeps nothing', { w: 200 }),
      I('rule', 1010, 410, EB_RULE, 'Rule', 'match -> target', { w: 170 }),
      N('n', 0, 410, 500, 'Stored: event history (AWS side) and your S3 bucket. The bus stores nothing.'),
    ],
    edges: [
      E('call', 'ct', '1. API call'),
      E('ct', 'hist', '2. always', { from: 'r', to: 'l' }),
      E('ct', 'trail', '2. if a trail exists'),
      E('trail', 's3', '3a. log files'),
      E('trail', 'bus', '3b. copy', { from: 'b', to: 't' }),
      E('bus', 'rule', '4. if a rule matches', { dashed: true }),
    ],
  },
  {
    id: 'built-config-recorder',
    serviceId: 'config',
    title: 'Behind AWS Config: recorder, configuration items, rules',
    caption:
      'Config calls the Describe and List APIs of your resources. Config saves each state as a configuration item: settings, links to other resources, and tags. ' +
      'Recording is continuous (every change) or daily. Configuration items go to your S3 bucket and to a change stream on SNS. In S3, Config writes a history file every 6 hours, plus snapshots on request. ' +
      'Rules check configuration items on each change or on a schedule. A rule can be AWS managed, your own Lambda, or a Guard policy. ' +
      'A resource that fails a rule is NON_COMPLIANT, and an SSM Automation runbook can fix that resource. ' +
      'Exam hint: Config records and judges. Config does not block the change.',
    nodes: [
      I('res', 0, 200, 'Res_Firewall', 'Your resource', 'e.g. a security group'),
      I('rec', 270, 200, 'Arch_AWS-Config', 'Config recorder', 'Describe / List calls', { w: 170 }),
      I('ci', 560, 200, 'Res_Documents', 'Configuration item', 'settings, links, tags', { w: 180, tone: 'good' }),
      I('s3', 880, 0, BUCKET, 'Your S3 bucket', 'history every 6 h + snapshots', { w: 210 }),
      I('sns', 880, 200, TOPIC, 'SNS topic', 'change stream', { w: 210 }),
      I('rule', 880, 400, 'Res_Document', 'Config rule', 'managed, Lambda or Guard', { w: 210 }),
      I('fix', 1190, 400, 'Res_AWS-Systems-Manager_Automation', 'SSM Automation', 'optional fix', { w: 170 }),
      N('n', 0, 400, 500, 'Recording: continuous (every change) or daily. Config does not block changes.'),
    ],
    edges: [
      E('res', 'rec', '1. change'),
      E('rec', 'ci', '2. record'),
      E('ci', 's3', '3. deliver', { from: 'r', to: 'l' }),
      E('ci', 'sns', '3. stream'),
      E('ci', 'rule', '4. evaluate', { from: 'r', to: 'l' }),
      E('rule', 'fix', '5. fix', { dashed: true }),
    ],
  },
  {
    id: 'built-ssm-agent',
    serviceId: 'systems-manager',
    title: 'Behind Systems Manager: the SSM Agent calls out and picks up jobs',
    caption:
      'Systems Manager never logs in to your server. Instead, the SSM Agent on each server makes outbound HTTPS calls (port 443) to Systems Manager. ' +
      'The agent picks up waiting jobs, runs the jobs, and reports back. ' +
      'The server needs an IAM role (instance profile) with AmazonSSMManagedInstanceCore. The server also needs a path to Systems Manager: internet, NAT, or VPC endpoints. ' +
      'On-premises servers run the same agent after a hybrid activation (an activation code that registers the server). ' +
      'Exam hint: if the question says no SSH, no bastion and port 22 closed, pick Session Manager or Run Command.',
    nodes: [
      I('you', 0, 170, 'Res_User', 'You', 'Run Command, Session', { w: 170 }),
      I('ssm', 300, 170, 'Arch_AWS-Systems-Manager', 'Systems Manager', 'holds the job', { w: 170 }),
      G('vpc', 'private', 680, 100, 340, 240, 'Private subnet'),
      I('ec2', 750, 170, EC2, 'EC2 + SSM Agent', 'role: SSMManagedInstanceCore', { w: 200, tone: 'good' }),
      G('dc', 'onprem', 215, 380, 340, 200, 'On-premises'),
      I('srv', 285, 430, 'Res_Server', 'Server + SSM Agent', 'hybrid activation', { w: 200 }),
      N('n', 0, 0, 470, 'The agent only calls out. No inbound port is needed.'),
    ],
    edges: [
      E('you', 'ssm', '1. send job'),
      E('ec2', 'ssm', '2. agent pulls job', { heads: 'both' }),
      E('srv', 'ssm', 'same way', { dashed: true, heads: 'both', from: 't', to: 'b' }),
    ],
  },
  {
    id: 'built-ssm-parameter-kms',
    serviceId: 'systems-manager',
    title: 'Behind Parameter Store SecureString: KMS does the encryption',
    caption:
      'A SecureString value is encrypted with a KMS key: the AWS managed key aws/ssm by default, or your own key. ' +
      'When your app asks for the value with decryption on, Parameter Store calls KMS to decrypt the value and returns plain text. ' +
      'KMS encrypts Standard parameters (up to 4 KB) directly. Advanced parameters use envelope encryption instead (a data key encrypts the value, and the KMS key encrypts the data key). ' +
      'Exam hint: with your own KMS key, the caller also needs kms:Decrypt on that key.',
    nodes: [
      I('app', 0, 120, 'Arch_AWS-Lambda', 'Your app', 'Lambda or EC2'),
      I('ps', 300, 120, 'Res_AWS-Systems-Manager_Parameter-Store', 'Parameter Store', '/my-app/prod/db-password', { w: 210 }),
      I('kms', 660, 120, 'Arch_AWS-Key-Management-Service', 'KMS key', 'default: aws/ssm', { w: 170, tone: 'good' }),
      N('n', 0, 300, 830, 'The value is stored encrypted. Plain text exists only in the reply to your app.'),
    ],
    edges: [
      E('app', 'ps', '1. get, decrypt', { heads: 'both' }),
      E('ps', 'kms', '2. Decrypt', { heads: 'both' }),
    ],
  },
  {
    id: 'built-service-catalog-stack',
    serviceId: 'service-catalog',
    title: 'Behind Service Catalog: each launch is a CloudFormation stack',
    caption:
      'An admin turns a CloudFormation template into a product and puts the product in a portfolio. The portfolio says who may launch the product. ' +
      'When a user launches the product, Service Catalog creates a CloudFormation stack. The stack usually runs with a launch role, not the user\'s own rights. ' +
      'The stack makes the real resources. Terraform configurations can also be products. ' +
      'Exam hint: if users must launch only approved setups, without rights on EC2 or RDS, pick Service Catalog with a launch constraint.',
    nodes: [
      I('admin', 0, 0, 'Res_User', 'Admin'),
      I('prod', 280, 0, 'Res_AWS-CloudFormation_Template', 'Product', 'CloudFormation template', { w: 180 }),
      I('pf', 580, 0, 'Arch_AWS-Service-Catalog', 'Portfolio', 'who may launch what', { w: 170 }),
      I('stack', 880, 0, STACK, 'CloudFormation stack', 'made with the launch role', { w: 200, tone: 'good' }),
      I('res', 1180, 0, EC2, 'Resources', 'EC2, RDS, ...'),
      I('user', 580, 230, 'Res_Users', 'End user', 'no rights on EC2 or RDS', { w: 170 }),
      N('n', 0, 250, 460, 'The stack is the "provisioned product" the user sees.'),
    ],
    edges: [
      E('admin', 'prod', '1. upload'),
      E('prod', 'pf', '2. add'),
      E('user', 'pf', '3. launch', { from: 't', to: 'b' }),
      E('pf', 'stack', '4. create'),
      E('stack', 'res', '5. build'),
    ],
  },
];
