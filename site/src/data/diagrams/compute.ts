import type { Diagram } from '../../types';
import { E, G, I, N } from './h';

const EC2 = 'Res_Amazon-EC2_Instance';
const ALB = 'Res_Elastic-Load-Balancing_Application-Load-Balancer';
const SQS = 'Arch_Amazon-Simple-Queue-Service';
const SNS = 'Arch_Amazon-Simple-Notification-Service';
const S3 = 'Arch_Amazon-Simple-Storage-Service';
const BUCKET = 'Res_Amazon-Simple-Storage-Service_Bucket';
const DDB = 'Arch_Amazon-DynamoDB';
const LAMBDA = 'Arch_AWS-Lambda';
const RDS = 'Arch_Amazon-RDS';
const ASG = 'Arch_Amazon-EC2-Auto-Scaling';
const ALARM = 'Res_Amazon-CloudWatch_Alarm';
const APP = 'Res_Generic-Application';
const TASK = 'Res_Amazon-Elastic-Container-Service_Task';
const ECR = 'Arch_Amazon-Elastic-Container-Registry';
const RULE = 'Res_Amazon-EventBridge_Rule';
const POD = 'Res_Amazon-Elastic-Container-Service_Container-1';

export const computeDiagrams: Diagram[] = [
  // ---------- EC2 Auto Scaling ----------
  {
    id: 'asg-alarm-scaling',
    serviceId: 'asg',
    title: 'Auto Scaling on a CloudWatch alarm behind an ALB',
    caption:
      'The ALB spreads traffic over the instances in the Auto Scaling group. A target tracking policy keeps average CPU near 40%. ' +
      'When CPU goes above, the alarm fires and the ASG adds an instance; when it falls, the ASG removes one. ' +
      'New instances register with the ALB target group by themselves. Exam hint: target tracking is the simplest policy and creates the alarms for you.',
    nodes: [
      I('users', 0, 150, 'Res_Users', 'Users'),
      I('alb', 230, 150, ALB, 'Application Load Balancer', 'target group', { h: 110 }),
      G('asg', 'asg', 520, 0, 390, 370, 'Auto Scaling group', 'min 1, desired 2, max 4'),
      I('e1', 550, 60, EC2, 'EC2'),
      I('e2', 730, 60, EC2, 'EC2'),
      I('e3', 730, 240, EC2, 'New EC2', 'added on scale-out', { tone: 'muted' }),
      I('cw', 1060, 60, ALARM, 'CloudWatch alarm', 'avg CPU > 40%'),
      I('policy', 1060, 240, ASG, 'Scaling policy', 'target tracking, CPU 40%'),
      N('tt', 520, 400, 300, 'Target tracking makes the high and low alarms for you.'),
    ],
    edges: [
      E('users', 'alb', 'HTTPS'),
      E('alb', 'asg', 'spreads traffic'),
      E('asg', 'cw', '1. CPU metric', { from: 'r', to: 'l' }),
      E('cw', 'policy', '2. alarm fires', { from: 'b', to: 't' }),
      E('policy', 'e3', '3. add / remove EC2', { from: 'l', to: 'r' }),
    ],
  },
  {
    id: 'asg-health-replace',
    serviceId: 'asg',
    title: 'ELB health check: ASG replaces an unhealthy instance',
    caption:
      'The ALB health-checks each instance. When one fails, the ASG (with health check type set to ELB) marks it unhealthy. ' +
      'The ASG terminates it and launches a new one from the launch template, so capacity comes back by itself. ' +
      'Exam hint: by default the ASG only uses EC2 status checks; turn on ELB health checks to catch a broken app.',
    nodes: [
      I('users', 0, 170, 'Res_Users', 'Users'),
      I('alb', 230, 170, ALB, 'Application Load Balancer', 'health check: /health', { h: 110 }),
      G('asg', 'asg', 550, 0, 430, 420, 'Auto Scaling group', 'health check type: ELB'),
      I('bad', 580, 60, EC2, 'EC2 (unhealthy)', 'fails /health', { tone: 'bad' }),
      I('ok', 580, 280, EC2, 'EC2 (healthy)'),
      I('new', 790, 280, EC2, 'New EC2', 'from launch template', { tone: 'good' }),
      I('svc', 1090, 170, ASG, 'EC2 Auto Scaling'),
      N('def', 0, 330, 300, 'Default is EC2 status checks only. Set ELB health checks to catch app failures.'),
    ],
    edges: [
      E('users', 'alb', 'HTTPS'),
      E('alb', 'bad', '1. health check fails', { tone: 'bad', dashed: true }),
      E('alb', 'ok', 'traffic'),
      E('svc', 'bad', '2. terminate', { tone: 'bad', from: 't', to: 'r' }),
      E('svc', 'new', '3. launch replacement', { tone: 'good', from: 'b', to: 'r' }),
    ],
  },
  {
    id: 'asg-queue-scaling',
    serviceId: 'asg',
    title: 'Scale EC2 workers on SQS backlog per instance',
    caption:
      'Producers put jobs in an SQS queue and EC2 workers poll it. A custom metric divides queue depth by the number of running workers. ' +
      'Target tracking keeps that number near a target (here 10 messages per worker), adding workers when the backlog grows and removing them when it shrinks. ' +
      'Exam hint: scale on backlog per instance, not on CPU, for queue workers.',
    nodes: [
      I('prod', 0, 260, APP, 'Producer app', 'sends jobs'),
      I('sqs', 270, 260, SQS, 'SQS queue', 'ApproximateNumberOfMessages', { w: 190 }),
      I('cw', 280, 30, 'Arch_Amazon-CloudWatch', 'Backlog per instance', 'queue depth / InService', { w: 170 }),
      I('policy', 600, 30, ASG, 'Target tracking policy', 'target: 10 msgs per worker', { w: 180 }),
      G('asg', 'asg', 600, 200, 600, 220, 'Auto Scaling group', 'EC2 workers'),
      I('w1', 625, 270, EC2, 'Worker'),
      I('w2', 815, 270, EC2, 'Worker'),
      I('w3', 1005, 270, EC2, 'New worker', 'added as backlog grows', { tone: 'muted' }),
      N('rule', 900, 40, 260, 'Use backlog per instance, not raw queue length.'),
    ],
    edges: [
      E('prod', 'sqs', '1. send jobs'),
      E('sqs', 'asg', '2. workers poll', { from: 'r', to: 'l' }),
      E('sqs', 'cw', '3. metric', { from: 't', to: 'b' }),
      E('cw', 'policy', 'alarm'),
      E('policy', 'asg', '4. scale out / in', { from: 'b', to: 't' }),
    ],
  },

  // ---------- Lambda ----------
  {
    id: 'lambda-s3-thumbnail',
    serviceId: 'lambda',
    title: 'Serverless thumbnails: S3 event triggers Lambda',
    caption:
      'A user uploads a photo to S3. The S3 event notification invokes a Lambda function, which makes a thumbnail and saves it to another bucket. ' +
      'It also writes the metadata (name, size, date) to DynamoDB. No servers run while nothing is uploaded. ' +
      'Exam hint: S3 event -> Lambda is the classic serverless file-processing answer.',
    nodes: [
      I('user', 0, 120, 'Res_Users', 'User', 'uploads photo.jpg'),
      I('src', 240, 120, BUCKET, 'Source bucket', 'uploads/photo.jpg'),
      I('fn', 500, 120, LAMBDA, 'Lambda function', 'resize image'),
      I('thumb', 780, 10, BUCKET, 'Thumbnail bucket', 'thumbs/photo.jpg'),
      I('ddb', 780, 230, DDB, 'DynamoDB table', 'name, size, date'),
      N('loop', 0, 300, 330, 'Write thumbnails to another bucket (or prefix), or the upload event fires again in a loop.'),
    ],
    edges: [
      E('user', 'src', '1. upload'),
      E('src', 'fn', '2. S3 event'),
      E('fn', 'thumb', '3. save thumbnail'),
      E('fn', 'ddb', '4. save metadata'),
    ],
  },
  {
    id: 'lambda-vpc-rds-proxy',
    serviceId: 'lambda',
    title: 'Lambda in a VPC reaches RDS through RDS Proxy',
    caption:
      'Lambda is attached to private subnets of your VPC, so it gets an ENI and can reach private resources. ' +
      'Thousands of invocations connect to RDS Proxy, which keeps a small pool of shared connections to the database. Credentials stay in Secrets Manager. ' +
      'Exam hint: "too many connections" from Lambda = RDS Proxy. The proxy is never public, so Lambda must be in the VPC.',
    nodes: [
      I('clients', 0, 150, 'Res_Users', 'Clients', 'thousands of requests'),
      G('vpc', 'vpc', 280, 0, 900, 380, 'VPC'),
      G('lsub', 'private', 305, 40, 230, 300, 'Private subnets (Lambda)'),
      I('fn', 345, 150, LAMBDA, 'Lambda functions', 'ENI in each subnet'),
      G('dbsub', 'private', 655, 40, 500, 300, 'Private subnets (database)'),
      I('proxy', 685, 150, 'Res_Amazon-RDS-Proxy-Instance', 'RDS Proxy', 'connection pool'),
      I('rds', 975, 150, RDS, 'RDS database', 'Multi-AZ'),
      I('sec', 685, 480, 'Arch_AWS-Secrets-Manager', 'Secrets Manager', 'DB user + password'),
      N('pub', 0, 300, 220, 'RDS Proxy is never public: Lambda must be in the VPC.'),
    ],
    edges: [
      E('clients', 'fn', '1. invoke'),
      E('fn', 'proxy', '2. SQL, IAM auth'),
      E('proxy', 'rds', '3. pooled conns'),
      E('proxy', 'sec', 'reads credentials', { dashed: true, from: 'b', to: 't' }),
    ],
  },
  {
    id: 'lambda-serverless-api',
    serviceId: 'lambda',
    title: 'Serverless REST API: API Gateway, Lambda, DynamoDB',
    caption:
      'Users call a REST API on API Gateway. It checks the user (here with Cognito), applies throttling, and invokes a Lambda function. ' +
      'The function reads and writes a DynamoDB table. Every part scales by itself and you pay per request. ' +
      'Exam hint: "serverless API with no servers to manage" = API Gateway + Lambda + DynamoDB.',
    nodes: [
      I('users', 0, 120, 'Res_Users', 'Users', 'mobile / web app'),
      I('api', 300, 120, 'Arch_Amazon-API-Gateway', 'API Gateway', 'REST API, throttling'),
      I('fn', 580, 120, LAMBDA, 'Lambda function', 'business logic'),
      I('ddb', 860, 120, DDB, 'DynamoDB table', 'on-demand capacity'),
      I('cog', 300, 330, 'Arch_Amazon-Cognito', 'Cognito user pool', 'sign-in, JWT token'),
      N('pay', 580, 330, 280, 'No servers: each part scales by itself; pay per request.'),
    ],
    edges: [
      E('users', 'api', '1. HTTPS /orders'),
      E('api', 'fn', '2. invoke'),
      E('fn', 'ddb', '3. Get / PutItem'),
      E('api', 'cog', 'check token', { dashed: true, from: 'b', to: 't' }),
    ],
  },

  // ---------- Elastic Beanstalk ----------
  {
    id: 'eb-web-worker',
    serviceId: 'elastic-beanstalk',
    title: 'Beanstalk web tier + worker tier linked by SQS',
    caption:
      'The web environment serves users through a load balancer and an Auto Scaling group. Slow jobs (video encode, email) go into an SQS queue. ' +
      'The worker environment has a daemon on each instance that pulls messages and POSTs them to your app on localhost. ' +
      'Exam hint: "decouple long tasks" in Beanstalk = worker tier. Periodic tasks go in cron.yaml.',
    nodes: [
      I('users', 0, 170, 'Res_Users', 'Users'),
      G('web', 'plain', 240, 0, 440, 420, 'Web server environment', 'ELB + ASG'),
      I('alb', 270, 170, ALB, 'Load balancer'),
      I('w1', 500, 60, EC2, 'Web EC2'),
      I('w2', 500, 280, EC2, 'Web EC2'),
      I('sqs', 790, 170, SQS, 'SQS queue', 'job messages'),
      G('worker', 'plain', 1100, 0, 330, 420, 'Worker environment', 'SQS daemon on each EC2'),
      I('k1', 1160, 60, EC2, 'Worker EC2'),
      I('k2', 1160, 280, EC2, 'Worker EC2'),
    ],
    edges: [
      E('users', 'alb', 'HTTPS'),
      E('alb', 'w1'),
      E('alb', 'w2'),
      E('w1', 'sqs', '1. send job'),
      E('w2', 'sqs'),
      E('sqs', 'k1', '2. daemon pulls'),
      E('sqs', 'k2'),
    ],
  },
  {
    id: 'eb-blue-green',
    serviceId: 'elastic-beanstalk',
    title: 'Beanstalk blue/green: swap environment URLs',
    caption:
      'Blue runs v1 and serves users. You deploy v2 to a new green environment and test it on its own URL. ' +
      'Then "Swap environment URLs" swaps the CNAMEs, so users go to green. To roll back, swap again. ' +
      'Exam hint: zero downtime and instant rollback = blue/green with a URL swap. Keep the database outside the environments.',
    nodes: [
      I('users', 0, 200, 'Res_Users', 'Users'),
      I('dns', 280, 200, 'Arch_Amazon-Route-53', 'Environment URL', 'myapp.elasticbeanstalk.com', { w: 190 }),
      G('blue', 'plain', 610, 0, 440, 180, 'Blue environment: v1'),
      I('balb', 635, 60, ALB, 'Load balancer'),
      I('bec2', 865, 60, EC2, 'EC2 (v1)'),
      G('green', 'plain', 610, 260, 440, 180, 'Green environment: v2'),
      I('galb', 635, 320, ALB, 'Load balancer'),
      I('gec2', 865, 320, EC2, 'EC2 (v2)', undefined, { tone: 'good' }),
      N('back', 0, 360, 330, 'Swap back to roll back. Delete blue only when green is stable.'),
    ],
    edges: [
      E('users', 'dns', '1. DNS lookup'),
      E('dns', 'balb', 'before swap', { dashed: true, tone: 'muted' }),
      E('dns', 'galb', '2. after URL swap', { tone: 'good' }),
      E('balb', 'bec2'),
      E('galb', 'gec2'),
    ],
  },

  {
    id: 'built-eb-cloudformation',
    serviceId: 'elastic-beanstalk',
    title: 'Under Beanstalk: one CloudFormation stack builds the web stack',
    caption:
      'You upload code. Beanstalk writes a CloudFormation template for the environment. CloudFormation then builds normal resources in your account: ' +
      'load balancer, Auto Scaling group, launch template, security group, and EC2 from the group. Resources you add in .ebextensions join the same template. ' +
      'Exam hint: Beanstalk itself is free; you pay for what the stack builds.',
    nodes: [
      I('dev', 0, 150, 'Res_Users', 'You', 'upload code'),
      I('eb', 230, 150, 'Arch_AWS-Elastic-Beanstalk', 'Elastic Beanstalk', 'environment'),
      I('cfn', 500, 150, 'Res_AWS-CloudFormation_Stack', 'CloudFormation stack', 'made by Beanstalk', { w: 170, h: 110 }),
      G('res', 'plain', 800, 0, 520, 400, 'Resources in your account'),
      I('alb', 830, 50, ALB, 'Load balancer', 'AWSEBLoadBalancer'),
      N('sg', 830, 420, 260, 'Security group: AWSEBSecurityGroup'),
      I('asg', 830, 260, ASG, 'Auto Scaling group', 'AWSEBAutoScalingGroup'),
      I('ec2', 1110, 260, EC2, 'EC2 instances', 'from launch template'),
      N('ebx', 230, 330, 390, '.ebextensions Resources: added to the same template. Any CloudFormation type works.'),
    ],
    edges: [
      E('dev', 'eb', '1. code'),
      E('eb', 'cfn', '2. template'),
      E('cfn', 'res', '3. builds'),
      E('asg', 'ec2', 'launches'),
      E('alb', 'ec2', 'traffic', { dashed: true, from: 'r', to: 't' }),
    ],
  },

  // ---------- Batch ----------
  {
    id: 'batch-spot-jobs',
    serviceId: 'batch',
    title: 'AWS Batch: S3 upload starts a job on Spot instances',
    caption:
      'A file lands in the input bucket. An EventBridge rule submits a job to a Batch job queue. ' +
      'Batch launches the right size of Spot instances in a managed compute environment, runs the Docker job, writes results to S3, then scales back to zero. ' +
      'Exam hint: long batch jobs with no 15-minute limit and low cost = Batch on Spot.',
    nodes: [
      I('user', 0, 0, 'Res_Users', 'User', 'uploads raw data'),
      I('in', 0, 200, BUCKET, 'Input bucket'),
      I('ev', 245, 200, RULE, 'EventBridge rule', 'Object Created'),
      I('queue', 515, 200, 'Arch_AWS-Batch', 'Batch job queue', 'SubmitJob'),
      G('ce', 'plain', 765, 30, 280, 420, 'Compute environment', 'managed, Spot'),
      I('s1', 830, 90, 'Res_Amazon-EC2_Spot-Instance', 'Spot instance', 'runs Docker job'),
      I('s2', 830, 310, 'Res_Amazon-EC2_Spot-Instance', 'Spot instance', 'runs Docker job'),
      I('out', 1190, 200, BUCKET, 'Output bucket', 'results/'),
      N('lim', 0, 350, 300, 'No 15-minute limit like Lambda. Batch picks CPU and memory per job.'),
    ],
    edges: [
      E('user', 'in', '1. upload'),
      E('in', 'ev', '2. event'),
      E('ev', 'queue', '3. submit job'),
      E('queue', 'ce', '4. launch'),
      E('s1', 'out', '5. results'),
      E('s2', 'out'),
    ],
  },

  // ---------- Outposts ----------
  {
    id: 'outposts-extend-vpc',
    serviceId: 'outposts',
    title: 'Outposts: a subnet of your VPC in your own data center',
    caption:
      'AWS installs and manages an Outpost rack in your data center. You create a subnet of your VPC on it and run EC2 and EBS there with the same APIs. ' +
      'The service link connects the Outpost back to its parent Region for management and VPC traffic. Local servers reach it through the local gateway with low latency. ' +
      'Exam hint: same AWS services on premises, low latency or data residency = Outposts.',
    nodes: [
      G('region', 'region', 0, 0, 500, 440, 'AWS Region (parent)'),
      G('vpc', 'vpc', 25, 40, 450, 380, 'VPC 10.0.0.0/16'),
      G('az', 'az', 50, 80, 400, 320, 'AZ a'),
      G('sub', 'private', 75, 120, 350, 250, 'Subnet 10.0.1.0/24'),
      I('ec2', 175, 190, EC2, 'EC2 in the Region'),
      G('dc', 'onprem', 640, 0, 710, 440, 'Your data center'),
      G('rack', 'plain', 665, 40, 330, 380, 'Outpost rack', 'AWS-managed, anchored to AZ a'),
      G('osub', 'private', 690, 100, 270, 300, 'Subnet 10.0.3.0/24 (same VPC)'),
      I('oec2', 780, 150, EC2, 'EC2 on the Outpost'),
      I('ebs', 780, 290, 'Res_Amazon-Elastic-Block-Store_Volume', 'EBS volume', 'stored on the rack'),
      I('lapp', 1170, 150, 'Res_Servers', 'Local servers', 'factory systems'),
    ],
    edges: [
      E('oec2', 'ec2', 'service link'),
      E('lapp', 'oec2', 'local gateway'),
      E('oec2', 'ebs', undefined, { from: 'b', to: 't' }),
    ],
  },

  // ---------- VMware Cloud on AWS ----------
  {
    id: 'vmware-hybrid',
    serviceId: 'vmware-cloud',
    title: 'VMware Cloud on AWS: extend vSphere into AWS',
    caption:
      'Your vSphere data center connects to a VMware SDDC that runs on AWS bare metal in an AWS Region. You move VMs with the same VMware tools (vCenter, vMotion, HCX). ' +
      'VMs in the SDDC can use native AWS services such as S3 and RDS over the private AWS network. ' +
      'Exam hint: existing VMware, keep the same tools, extend or migrate to AWS or use it for DR = VMware Cloud on AWS.',
    nodes: [
      G('dc', 'onprem', 0, 0, 230, 380, 'Your data center'),
      I('vs', 40, 140, 'Res_Servers', 'vSphere cluster', 'VMs, vCenter'),
      G('region', 'region', 500, 0, 810, 380, 'AWS Region'),
      G('sddc', 'plain', 525, 40, 370, 320, 'VMware Cloud on AWS SDDC', 'vSphere + vSAN + NSX'),
      I('vm', 635, 140, 'Res_Servers', 'VMs', 'same tools as on-prem'),
      I('s3', 1130, 50, S3, 'Amazon S3', 'backups, files'),
      I('rds', 1130, 240, RDS, 'Amazon RDS', 'managed database'),
      N('same', 0, 420, 300, 'Same VMware skills and tools on both sides; no re-platform.'),
    ],
    edges: [
      E('vs', 'vm', 'vMotion / HCX over DX or VPN'),
      E('vm', 's3', 'private AWS network'),
      E('vm', 'rds', 'app data'),
    ],
  },

  // ---------- ECS ----------
  {
    id: 'ecs-fargate-alb',
    serviceId: 'ecs',
    title: 'ECS on Fargate behind an ALB across 2 AZs',
    caption:
      'An ECS service keeps 4 Fargate tasks running, spread over two AZs. Each task has its own ENI and private IP, and registers with the ALB target group by IP. ' +
      'Tasks pull the container image from ECR. If a task or an AZ fails, the service starts new tasks. ' +
      'Exam hint: least management for containers = Fargate; the ALB is the default load balancer for ECS.',
    nodes: [
      I('users', 0, 230, 'Res_Users', 'Users'),
      G('vpc', 'vpc', 240, 0, 770, 500, 'VPC'),
      I('alb', 280, 230, ALB, 'Application Load Balancer', 'public subnets', { w: 170, h: 110 }),
      G('aza', 'az', 560, 40, 420, 200, 'AZ a: private subnet'),
      I('t1', 590, 100, TASK, 'Fargate task', 'own ENI + private IP'),
      I('t2', 790, 100, TASK, 'Fargate task', 'own ENI + private IP'),
      G('azb', 'az', 560, 270, 420, 200, 'AZ b: private subnet'),
      I('t3', 590, 330, TASK, 'Fargate task', 'own ENI + private IP'),
      I('t4', 790, 330, TASK, 'Fargate task', 'own ENI + private IP'),
      I('ecr', 1120, 200, ECR, 'Amazon ECR', 'myapp:1.4'),
      N('svc', 0, 400, 210, 'ECS service: desired count 4'),
    ],
    edges: [
      E('users', 'alb', 'HTTPS'),
      E('alb', 'aza', 'targets by IP'),
      E('alb', 'azb', 'targets by IP'),
      E('aza', 'ecr', 'pull image', { dashed: true }),
      E('azb', 'ecr', 'pull image', { dashed: true }),
    ],
  },
  {
    id: 'ecs-event-task',
    serviceId: 'ecs',
    title: 'S3 upload runs an ECS task through EventBridge',
    caption:
      'A file uploaded to S3 sends an event to EventBridge. A rule matches it and runs a Fargate task in the ECS cluster. ' +
      'The task role lets the container read the object and write the result to DynamoDB. Nothing runs between uploads. ' +
      'Exam hint: serverless processing in containers (no 15-minute Lambda limit) = EventBridge -> ECS task on Fargate.',
    nodes: [
      I('user', 0, 40, 'Res_Users', 'User', 'uploads file'),
      I('s3', 250, 40, BUCKET, 'S3 bucket'),
      I('rule', 500, 40, RULE, 'EventBridge rule', 'Object Created'),
      G('cluster', 'plain', 770, 140, 230, 196, 'ECS cluster', 'Fargate'),
      I('task', 810, 200, TASK, 'ECS task', 'task role: S3 + DynamoDB'),
      I('ddb', 1140, 200, DDB, 'DynamoDB table', 'results'),
    ],
    edges: [
      E('user', 's3', '1. upload'),
      E('s3', 'rule', '2. event'),
      E('rule', 'task', '3. run task'),
      E('task', 's3', 'read object', { dashed: true, from: 'b', to: 'b' }),
      E('task', 'ddb', '4. write result'),
    ],
  },
  {
    id: 'ecs-queue-scaling',
    serviceId: 'ecs',
    title: 'ECS service scales on SQS queue depth',
    caption:
      'Producers send messages to an SQS queue and ECS tasks poll it. A CloudWatch alarm on the queue depth triggers service auto scaling. ' +
      'More messages means more tasks; an empty queue scales them back in. ' +
      'Exam hint: SQS + ECS service auto scaling = decoupled workers that grow with the backlog.',
    nodes: [
      I('prod', 0, 260, APP, 'Producer app', 'sends messages'),
      I('sqs', 230, 260, SQS, 'SQS queue'),
      I('cw', 230, 30, ALARM, 'CloudWatch alarm', 'queue depth > 100'),
      I('scale', 480, 30, 'Arch_AWS-Application-Auto-Scaling', 'Service auto scaling', 'step or target tracking', { w: 170 }),
      G('svc', 'plain', 510, 200, 620, 220, 'ECS service', 'Fargate tasks'),
      I('t1', 535, 270, TASK, 'Task'),
      I('t2', 730, 270, TASK, 'Task'),
      I('t3', 925, 270, TASK, 'New task', 'added as queue grows', { tone: 'muted' }),
    ],
    edges: [
      E('prod', 'sqs', '1. send'),
      E('sqs', 'svc', '2. tasks poll', { from: 'r', to: 'l' }),
      E('sqs', 'cw', '3. queue depth', { from: 't', to: 'b' }),
      E('cw', 'scale', 'alarm'),
      E('scale', 'svc', '4. change desired count', { from: 'b', to: 't' }),
    ],
  },

  // ---------- EKS ----------
  {
    id: 'eks-cluster',
    serviceId: 'eks',
    title: 'EKS cluster: managed control plane, node groups in 2 AZs',
    caption:
      'AWS runs the Kubernetes control plane in its own VPC. Your worker nodes are EC2 instances in managed node groups, in private subnets across two AZs. ' +
      'An ALB (made by the AWS Load Balancer Controller) sends traffic to the pods. ' +
      'Exam hint: Kubernetes or "cloud-agnostic containers" = EKS. Use Fargate instead of nodes to manage nothing.',
    nodes: [
      I('users', 0, 280, 'Res_Users', 'Users'),
      G('region', 'region', 250, 0, 1105, 600, 'Region'),
      G('vpc', 'vpc', 275, 40, 705, 540, 'Your VPC'),
      I('alb', 305, 280, ALB, 'ALB', 'from LB Controller'),
      G('aza', 'az', 555, 80, 400, 220, 'AZ a: private subnet'),
      I('n1', 585, 140, EC2, 'Worker node', 'managed node group'),
      I('n2', 775, 140, EC2, 'Worker node', 'runs pods'),
      G('azb', 'az', 555, 330, 400, 220, 'AZ b: private subnet'),
      I('n3', 585, 390, EC2, 'Worker node', 'managed node group'),
      I('n4', 775, 390, EC2, 'Worker node', 'runs pods'),
      G('cpvpc', 'plain', 1105, 90, 230, 190, 'AWS-managed VPC'),
      I('cp', 1145, 140, 'Arch_Amazon-Elastic-Kubernetes-Service', 'EKS control plane', 'API server, etcd'),
    ],
    edges: [
      E('users', 'alb', 'HTTPS'),
      E('alb', 'aza', 'to pods'),
      E('alb', 'azb', 'to pods'),
      E('cp', 'n2', 'kubelet <-> API', { dashed: true, from: 'l', to: 'r', heads: 'both' }),
    ],
  },
  {
    id: 'eks-storage',
    serviceId: 'eks',
    title: 'EKS pods use EBS or EFS through CSI drivers',
    caption:
      'A pod asks for storage with a PersistentVolumeClaim. The StorageClass names a CSI driver add-on, which creates the volume. ' +
      'EBS gives one pod on one node its own disk in one AZ. EFS gives many pods in many AZs one shared file system. ' +
      'Exam hint: EFS is the only one of these that works with EKS on Fargate.',
    nodes: [
      G('region', 'region', 0, 0, 780, 560, 'Region'),
      G('aza', 'az', 25, 40, 400, 330, 'AZ a'),
      I('podA', 50, 100, POD, 'Pod A (EC2 node)', 'database, own disk'),
      I('podB', 250, 100, POD, 'Pod B (EC2 node)', 'web, shared files'),
      I('ebs', 50, 250, 'Res_Amazon-Elastic-Block-Store_Volume', 'EBS volume', 'one AZ, one node'),
      G('azb', 'az', 455, 40, 300, 200, 'AZ b'),
      I('podC', 530, 100, POD, 'Pod C (Fargate)', 'web, shared files'),
      I('efs', 365, 440, 'Arch_Amazon-EFS', 'EFS file system', 'multi-AZ, shared'),
      N('sc', 820, 40, 230, 'Pods ask via a StorageClass that names the CSI driver add-on.'),
    ],
    edges: [
      E('podA', 'ebs', 'EBS CSI', { from: 'b', to: 't' }),
      E('podB', 'efs', 'EFS CSI', { from: 'b', to: 't' }),
      E('podC', 'efs', 'EFS: only one for Fargate', { from: 'b', to: 't' }),
    ],
  },

  // ---------- ECR ----------
  {
    id: 'ecr-pipeline',
    serviceId: 'ecr',
    title: 'Image pipeline: CI pushes to ECR, ECS and EKS pull',
    caption:
      'CI builds the Docker image and pushes it to an ECR repository. ECR scans it for vulnerabilities on push and keeps old tags in check with lifecycle rules. ' +
      'ECS and EKS pull the image using IAM roles. Cross-Region replication copies images to a second Region for DR or low-latency pulls. ' +
      'Exam hint: private Docker registry on AWS = ECR (images stored in S3 behind the scenes).',
    nodes: [
      I('dev', 0, 120, 'Res_User', 'Developer', 'git push'),
      I('ci', 250, 120, 'Arch_AWS-CodeBuild', 'CodeBuild / CI', 'docker build'),
      G('ra', 'region', 540, 0, 560, 320, 'Region A'),
      I('ecr', 580, 120, ECR, 'ECR repository', 'scan on push, lifecycle', { w: 170 }),
      I('ecs', 910, 40, 'Arch_Amazon-Elastic-Container-Service', 'ECS service'),
      I('eks', 910, 200, 'Arch_Amazon-Elastic-Kubernetes-Service', 'EKS cluster'),
      G('rb', 'region', 540, 420, 560, 180, 'Region B'),
      I('ecr2', 580, 470, ECR, 'ECR replica', undefined, { w: 170 }),
      I('ecs2', 910, 470, 'Arch_Amazon-Elastic-Container-Service', 'ECS (DR Region)'),
      N('iam', 0, 300, 300, 'Pulls need IAM: ECS task execution role or EKS node role.'),
    ],
    edges: [
      E('dev', 'ci', '1. commit'),
      E('ci', 'ecr', '2. docker push'),
      E('ecr', 'ecs', '3. pull image'),
      E('ecr', 'eks', '3. pull image'),
      E('ecr', 'ecr2', 'cross-Region replication', { dashed: true, from: 'b', to: 't' }),
      E('ecr2', 'ecs2', 'local pull'),
    ],
  },

  // ---------- Budgets ----------
  {
    id: 'budgets-alert-action',
    serviceId: 'budgets',
    title: 'Budget alerts by email, budget actions stop the spend',
    caption:
      'A monthly cost budget watches actual and forecasted spend. At 80% it sends an alert to an SNS topic that emails the team. ' +
      'At 100% a budget action runs: it attaches a deny IAM policy, applies an SCP, or stops EC2 and RDS instances. Actions can run by themselves or wait for approval. ' +
      'Exam hint: alert only = Budgets alert; stop spending automatically = budget action.',
    nodes: [
      I('budget', 0, 200, 'Arch_AWS-Budgets', 'AWS Budget', '$1,000 per month'),
      I('sns', 280, 40, SNS, 'SNS topic', 'alert at 80% actual'),
      I('email', 560, 40, 'Res_Email', 'Finance team', 'email'),
      I('action', 280, 380, 'Arch_AWS-Budgets', 'Budget action', 'at 100% of budget'),
      I('iam', 600, 240, 'Res_AWS-Identity-Access-Management_Permissions', 'Attach IAM policy', 'deny new resources'),
      I('scp', 600, 380, 'Arch_AWS-Organizations', 'Apply SCP', 'to an account or OU'),
      I('ec2', 600, 520, EC2, 'Stop EC2 / RDS', 'chosen instances'),
      N('appr', 840, 380, 220, 'Actions run by themselves or wait for approval.'),
    ],
    edges: [
      E('budget', 'sns', '1. 80% reached'),
      E('sns', 'email', 'email'),
      E('budget', 'action', '2. 100% reached', { tone: 'bad' }),
      E('action', 'iam'),
      E('action', 'scp'),
      E('action', 'ec2'),
    ],
  },

  // ---------- Cost Anomaly Detection ----------
  {
    id: 'cost-anomaly-alert',
    serviceId: 'cost-anomaly',
    title: 'Cost Anomaly Detection alerts the team on unusual spend',
    caption:
      'A cost monitor watches spend by service, account, tag or cost category. Machine learning learns your normal pattern, so you set no thresholds. ' +
      'When spend jumps, it sends an alert through SNS, or a daily or weekly email summary, with the root cause. ' +
      'Exam hint: "detect unusual spend automatically" = Cost Anomaly Detection.',
    nodes: [
      I('acct', 0, 150, 'Res_AWS-Organizations_Account', 'AWS accounts', 'spend by service / tag'),
      I('mon', 290, 150, 'Arch_AWS-Cost-Explorer', 'Anomaly monitor', 'ML learns normal spend'),
      I('sns', 560, 30, SNS, 'SNS topic', 'individual alerts'),
      I('mail', 560, 270, 'Res_Email', 'Email summary', 'daily or weekly'),
      I('team', 840, 150, 'Res_Users', 'FinOps / dev team', 'sees root cause'),
      N('nothr', 0, 330, 240, 'No thresholds to set: ML finds the spikes.'),
    ],
    edges: [
      E('acct', 'mon', '1. cost + usage'),
      E('mon', 'sns', '2. anomaly found'),
      E('mon', 'mail', '2. summary'),
      E('sns', 'team', '3. alert'),
      E('mail', 'team'),
    ],
  },

  // ---------- Instance Scheduler on AWS ----------
  {
    id: 'scheduler-stop-start',
    serviceId: 'instance-scheduler',
    title: 'Instance Scheduler: stop EC2 and RDS out of office hours',
    caption:
      'Schedules (for example 9am to 6pm, Monday to Friday) are stored in a DynamoDB table. A timer runs a Lambda function every few minutes. ' +
      'The function reads the schedules and stops or starts every EC2 and RDS instance whose Schedule tag matches. ' +
      'Exam hint: cut cost by stopping dev servers at night = Instance Scheduler on AWS (a CloudFormation solution, not a service).',
    nodes: [
      I('ddb', 240, 0, DDB, 'DynamoDB table', 'office-hours: 9-18 Mon-Fri', { w: 190 }),
      I('timer', 0, 160, 'Res_Amazon-EventBridge_Scheduler', 'EventBridge timer', 'every 5 minutes'),
      I('fn', 260, 160, LAMBDA, 'Scheduler Lambda', 'reads schedules'),
      G('res', 'plain', 560, 0, 330, 420, 'Tagged resources', 'Schedule = office-hours'),
      I('ec2', 600, 60, 'Res_Amazon-EC2_Instances', 'EC2 instances'),
      I('rds', 600, 260, RDS, 'RDS instances'),
      N('cfn', 560, 460, 330, 'Deployed with CloudFormation. Works across accounts and Regions.'),
    ],
    edges: [
      E('timer', 'fn', '1. trigger'),
      E('fn', 'ddb', '2. read schedule'),
      E('fn', 'ec2', '3. stop / start'),
      E('fn', 'rds', '3. stop / start'),
    ],
  },
];
