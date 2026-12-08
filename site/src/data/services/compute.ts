import type { Service } from '../../types';

export const computeServices: Service[] = [
  // ---------- compute ----------
  {
    id: 'asg',
    name: 'Amazon EC2 Auto Scaling',
    short: 'ASG',
    icon: 'Arch_Amazon-EC2-Auto-Scaling',
    job: 'compute',
    home: 'vpc',
    status: 'full',
    notes: 'ASG',
    aliases: ['Auto Scaling group', 'EC2 Auto Scaling', 'launch template'],
    touches: [
      { scope: 'az', why: 'You pick subnets in several AZs; the group spreads instances across them' },
    ],
    oneLine:
      'Adds EC2 instances when load rises and removes them when it falls. Replaces unhealthy instances. Keeps the count between min and max.',
    where:
      'An Auto Scaling group (ASG) lives in one region and one VPC. It can span many AZs: you choose subnets on the ASG, not in the launch template. ' +
      'Multi-AZ ASG = high availability. The ASG itself is free; you pay for the instances.',
    builtOn: {
      text: 'The group launches EC2 instances from a launch template (AMI, instance type, security group). A target tracking policy makes its own CloudWatch alarms. When an alarm fires, the group adds or removes instances.',
      parts: [{ name: 'Launch template' }, { name: 'EC2 instances', serviceId: 'ec2' }, { name: 'CloudWatch alarms', serviceId: 'cloudwatch' }],
      diagrams: ['asg-alarm-scaling'],
    },
    variants: [
      {
        title: 'Capacity settings',
        rows: [
          { name: 'Minimum capacity', pick: 'Fewest instances always running (e.g. 2)' },
          { name: 'Desired capacity', pick: 'The count the ASG aims for right now (e.g. 4)', note: 'Raise it -> ASG launches. Lower it -> ASG terminates. Must stay within min and max' },
          { name: 'Maximum capacity', pick: 'Upper limit for scale out (e.g. 7)', note: 'Policies can only add capacity if max is greater than min' },
        ],
      },
      {
        title: 'How instances are defined',
        rows: [
          { name: 'Launch template', pick: 'Always (current way)', note: 'AMI, instance type, user data, EBS volumes, security groups, SSH key pair, IAM role. Versioned' },
          { name: 'Launch configuration', pick: 'Never for new work: deprecated', note: 'Accounts created on or after 1 October 2024 cannot create new ones. Migrate to launch templates' },
        ],
      },
      {
        title: 'Scaling policies',
        rows: [
          { name: 'Target tracking', pick: 'Default choice: keep a metric near a target, e.g. average CPU 40%', note: 'Dynamic. Creates the CloudWatch alarms for you (high to scale out, low to scale in). AWS recommends it' },
          { name: 'Simple scaling', pick: 'One alarm -> one fixed change, e.g. add 2 instances or 10%', note: 'Dynamic. You create the CloudWatch alarm first. Waits for the cooldown' },
          { name: 'Step scaling', pick: 'Bigger breach -> bigger change, e.g. very high CPU add 10, high add 1', note: 'Dynamic. Several thresholds on one alarm' },
          { name: 'Scheduled', pick: 'Known future load, e.g. raise min to 10 at 5 pm every Friday', note: 'Changes min / desired / max at a set time, once or recurring' },
          { name: 'Predictive', pick: 'Load that repeats in a cycle (daily, weekly)', note: 'Machine learning forecast from past load, then launches capacity ahead of time' },
        ],
      },
      {
        title: 'Good metrics to scale on',
        rows: [
          { name: 'Average CPU utilization', pick: 'CPU-bound apps' },
          { name: 'RequestCountPerTarget', pick: 'Behind an ALB: keep requests per instance near a tested value (e.g. 1,000)' },
          { name: 'Average network in / out', pick: 'Network-bound apps: uploads, downloads' },
          { name: 'Custom CloudWatch metric', pick: 'Anything your app pushes, e.g. queue length per instance' },
        ],
      },
      {
        title: 'Health checks',
        rows: [
          { name: 'EC2 status checks', pick: 'Default: catches hardware or OS failure', note: 'Unhealthy -> ASG terminates and launches a new one' },
          { name: 'ELB health check', pick: 'ASG behind a load balancer: also catch a broken app', note: 'Turn it on. If the target group says unhealthy, the ASG replaces the instance' },
        ],
      },
      {
        title: 'Cooldown vs instance warmup',
        rows: [
          { name: 'Cooldown', pick: 'Simple scaling: wait for metrics to settle after an action', note: 'Default 300 s. No new launch or terminate during it. Shorten with a pre-baked AMI' },
          { name: 'Instance warmup', pick: 'Target tracking and step scaling', note: 'They can scale out at once; new instances do not count in metrics until warmed up' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Auto Scaling', serviceId: 'aws-auto-scaling', diff: 'One place to set scaling plans for many resource types (ASG, ECS, DynamoDB, Aurora). EC2 Auto Scaling only scales EC2.' },
      { name: 'Application Auto Scaling', diff: 'The engine that scales non-EC2 things: ECS tasks, DynamoDB capacity, Lambda provisioned concurrency, Aurora replicas.' },
      { name: 'Elastic Load Balancing', serviceId: 'elb', diff: 'Spreads traffic over instances. The ASG decides how many instances exist.' },
    ],
    numbers: [
      { label: 'Price', value: 'free; pay for the instances' },
      { label: 'Default cooldown', value: '300 seconds (simple scaling)' },
      { label: 'Example capacity', value: 'min 2, desired 4, max 7' },
      { label: 'Detailed monitoring', value: '1-minute metrics (faster reaction)' },
      { label: 'Launch configurations', value: 'blocked for accounts created from 1 Oct 2024' },
    ],
    tips: [
      'Replace instances that fail the load balancer check = enable ELB health checks on the ASG.',
      'New instances keep failing and get replaced in a loop = check the security group or user data script.',
      'Easiest policy = target tracking. Known date/time = scheduled. Repeating daily/weekly pattern = predictive.',
      'Scale on load per instance behind an ALB = RequestCountPerTarget.',
      'Start serving faster and shorten cooldown = pre-baked (golden) AMI.',
      'High availability for EC2 = ASG across several AZs behind a load balancer.',
    ],
    diagrams: ['asg-alarm-scaling', 'asg-health-replace', 'asg-queue-scaling'],
    links: [
      { to: 'ec2', kind: 'uses', label: 'launches' },
      { to: 'elb', kind: 'uses', label: 'target group' },
      { to: 'cloudwatch', kind: 'uses', label: 'alarms trigger' },
    ],
  },
  {
    id: 'lambda',
    name: 'AWS Lambda',
    icon: 'Arch_AWS-Lambda',
    job: 'compute',
    home: 'region',
    status: 'full',
    notes: 'Lambda',
    aliases: ['serverless function', 'FaaS', 'Lambda@Edge'],
    touches: [
      { scope: 'subnet-private', why: 'VPC-attached functions put an ENI in your subnets to reach RDS, ElastiCache, internal load balancers' },
      { scope: 'edge', why: 'Lambda@Edge runs your function at CloudFront edge locations' },
    ],
    oneLine:
      'Runs your code as a function when an event arrives. No servers to manage. Pay per request and per millisecond of run time.',
    where:
      'Regional. By default a function runs in an AWS-owned VPC: it reaches the internet and DynamoDB, but not private resources in your VPC. ' +
      'Attach it to your VPC (subnets + security group) to reach RDS, ElastiCache or internal load balancers.',
    builtOn: {
      text: 'Each function runs in its own isolated execution environment. AWS says Firecracker microVMs (tiny, fast virtual machines) power Lambda. Attach a function to your VPC and Lambda adds Hyperplane ENIs (network cards) in your subnets. Functions with the same subnets and security groups share one.',
      parts: [{ name: 'Firecracker microVM' }, { name: 'Lambda-owned VPC' }, { name: 'Hyperplane ENI in your subnets', serviceId: 'vpc' }],
      diagrams: ['lambda-vpc-rds-proxy'],
    },
    variants: [
      {
        title: 'Concurrency',
        rows: [
          { name: 'Unreserved (account pool)', pick: 'Default for every function', note: '1,000 per region, shared by all functions. One busy function can throttle the rest' },
          { name: 'Reserved concurrency', pick: 'Cap one function, and guarantee it that much', note: 'Taken out of the shared pool. Set to 0 = function always throttled' },
          { name: 'Provisioned concurrency', pick: 'No cold starts, steady low latency', note: 'Pre-warmed instances. Costs money. On an alias or version, not $LATEST. Can scale with Application Auto Scaling' },
        ],
      },
      {
        title: 'Packaging code',
        rows: [
          { name: 'ZIP package', pick: 'Default: code + libraries in one archive', note: '50 MB zipped direct upload, 250 MB unzipped' },
          { name: 'Lambda Layers', pick: 'Shared libraries, custom runtime or dependencies used by many functions', note: 'A ZIP added to the function. Up to 5 per function. Share to other accounts, your organization or public. Counts in the 250 MB unzipped limit' },
          { name: 'Container image', pick: 'Big dependencies, or you already build Docker images', note: 'Up to 10 GB, stored in ECR' },
        ],
      },
      {
        title: 'Cold start fixes',
        rows: [
          { name: 'SnapStart', pick: 'Slow init (e.g. Java) and you publish versions', note: 'Snapshot of memory and disk at publish, up to 10x faster start. Free for Java; Python and .NET pay for caching and restore. Not with provisioned concurrency or EFS' },
          { name: 'Provisioned concurrency', pick: 'Need warm instances at all times', note: 'Extra cost' },
          { name: 'Init outside the handler', pick: 'Always: SDK clients and DB connections', note: 'Reused by later calls on the same instance' },
        ],
      },
      {
        title: 'When over the limit (throttling)',
        rows: [
          { name: 'Synchronous call', pick: 'e.g. API Gateway, ALB, SDK', note: 'Caller gets 429 ThrottleError' },
          { name: 'Asynchronous call', pick: 'e.g. S3 event, SNS, EventBridge', note: 'Lambda retries up to 6 hours (backoff 1 s to 5 min), then dead-letter queue (DLQ)' },
        ],
      },
      {
        title: 'Edge functions (on CloudFront)',
        rows: [
          { name: 'CloudFront Functions', pick: 'Tiny, very high-scale viewer tweaks: headers, URL rewrite, cache key, JWT check', note: 'JavaScript only. Under 1 ms. Millions of requests/s. Viewer request/response only. No network or body access' },
          { name: 'Lambda@Edge', pick: 'Longer logic, libraries, calls to AWS, origin-side triggers, HTTP body', note: 'Node.js or Python. 5-30 s. Thousands of requests/s. Viewer and origin events. Write it in us-east-1' },
        ],
      },
      {
        title: 'Networking',
        rows: [
          { name: 'Default (AWS-owned VPC)', pick: 'Function only needs the internet, DynamoDB, S3, other public AWS APIs' },
          { name: 'In your VPC', pick: 'Function must reach private RDS, ElastiCache, internal ALB', note: 'Give VPC ID, subnets, security group. Lambda creates an ENI. Now follows VPC routing: no internet unless the subnet routes to a NAT gateway in a public subnet' },
          { name: 'With RDS Proxy', pick: 'Many functions open too many DB connections', note: 'Pools connections. Cuts failover time by up to 66%. IAM auth + Secrets Manager. Never public, so Lambda must be in the VPC' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon EC2', serviceId: 'ec2', diff: 'Servers that run all the time, no time limit. Lambda runs on demand, max 15 minutes.' },
      { name: 'AWS Batch', serviceId: 'batch', diff: 'No time limit, any Docker runtime, big disk. Runs on real EC2/Spot, not serverless.' },
      { name: 'Amazon ECS on Fargate', serviceId: 'ecs', diff: 'Serverless containers with no 15-minute limit. Exam prefers it for Docker images.' },
      { name: 'CloudFront Functions', serviceId: 'cloudfront', diff: 'Lighter and faster than Lambda@Edge, viewer events only, JavaScript.' },
    ],
    numbers: [
      { label: 'Max run time', value: '900 s (15 minutes)' },
      { label: 'Memory', value: '128 MB to 10,240 MB (1 MB steps); more RAM = more CPU' },
      { label: 'Disk /tmp', value: '512 MB to 10,240 MB' },
      { label: 'Deployment package', value: '50 MB zipped (direct upload), 250 MB unzipped (function + all layers)' },
      { label: 'Layers', value: 'up to 5 per function' },
      { label: 'Container image', value: 'up to 10 GB' },
      { label: 'Environment variables', value: '4 KB' },
      { label: 'Concurrency', value: '1,000 per region (raise by request; lower for new accounts)' },
      { label: 'Free tier', value: '1M requests + 400,000 GB-s per month' },
      { label: 'Price after free', value: '$0.20 per 1M requests, $1 per 600,000 GB-s; billed per 1 ms' },
    ],
    tips: [
      'Needs over 15 minutes, 10 GB RAM, or a huge package = not Lambda (use ECS/Fargate, Batch or EC2).',
      'Big files at run time = /tmp, not the deployment package.',
      'Lambda + RDS "too many connections" = RDS Proxy, with Lambda in the VPC.',
      'Cold start = SnapStart or provisioned concurrency.',
      'One function eats all concurrency and others throttle = reserved concurrency.',
      'Cron job without a server = EventBridge schedule -> Lambda.',
      'Give permissions with the execution role (like an EC2 instance role).',
      'Same libraries in many functions = Lambda Layers.',
      'Lambda in a VPC cannot reach the internet / public APIs = add a NAT gateway in a public subnet and route the private subnet to it.',
      'Slow function: raising memory is fine (more CPU too). Do not set the timeout far above the real run time.',
      'Catch a runaway function = CloudWatch alarm on ConcurrentExecutions or Invocations, plus an AWS Budgets daily cost alert.',
    ],
    diagrams: ['lambda-s3-thumbnail', 'lambda-vpc-rds-proxy', 'lambda-serverless-api'],
    links: [
      { to: 'api-gateway', kind: 'front', label: 'REST trigger' },
      { to: 'dynamodb', kind: 'stores', label: 'reads / writes' },
      { to: 'eventbridge', kind: 'uses', label: 'schedule / events' },
      { to: 'rds', kind: 'uses', label: 'via RDS Proxy' },
      { to: 'cloudwatch', kind: 'sends', label: 'logs + metrics' },
    ],
  },
  {
    id: 'elastic-beanstalk',
    name: 'AWS Elastic Beanstalk',
    icon: 'Arch_AWS-Elastic-Beanstalk',
    job: 'compute',
    home: 'region',
    status: 'full',
    notes: 'Elastic Beanstalk',
    aliases: ['EB', 'Beanstalk', 'PaaS'],
    touches: [
      { scope: 'vpc', why: 'It builds EC2, ASG, load balancer and optional RDS inside your VPC' },
    ],
    oneLine:
      'Upload your code; Beanstalk builds and runs the usual web stack (load balancer, ASG, EC2, optional RDS) for you. Platform as a service (PaaS).',
    where: 'Regional. Everything it builds is a normal resource in your account. Beanstalk is free; you pay for those resources. You still own the code and can change each component.',
    builtOn: {
      text: 'Beanstalk writes a CloudFormation template for each environment. CloudFormation builds the load balancer, Auto Scaling group, launch template and security group. Extra resources you put in .ebextensions go into the same template.',
      parts: [{ name: 'CloudFormation', serviceId: 'cloudformation' }, { name: 'EC2', serviceId: 'ec2' }, { name: 'Auto Scaling group', serviceId: 'asg' }, { name: 'Load balancer', serviceId: 'elb' }, { name: 'Security group' }],
      diagrams: ['built-eb-cloudformation'],
    },
    variants: [
      {
        title: 'Building blocks',
        rows: [
          { name: 'Application', pick: 'The top folder: environments, versions, configs' },
          { name: 'Application version', pick: 'One upload of your code (v1, v2, v3...)' },
          { name: 'Environment', pick: 'The running resources for one version at a time', note: 'Make several: dev, test, prod' },
        ],
      },
      {
        title: 'Environment tiers',
        rows: [
          { name: 'Web server tier', pick: 'Serve users over HTTP', note: 'ELB -> ASG of EC2. Normal ASG scaling' },
          { name: 'Worker tier', pick: 'Background jobs, no direct client access', note: 'Workers pull from an SQS queue. Scales on queue length. Web tier can push jobs to it' },
        ],
      },
      {
        title: 'Deployment presets',
        rows: [
          { name: 'Single instance', pick: 'Development', note: 'One EC2 with an Elastic IP, optional RDS. Free-tier friendly' },
          { name: 'High availability (with load balancer)', pick: 'Production', note: 'ELB across several AZs + ASG, optional Multi-AZ RDS' },
        ],
      },
      {
        title: 'Instance image',
        rows: [
          { name: 'Platform AMI', pick: 'Default', note: 'Beanstalk installs your packages at each launch, so new instances start slowly' },
          { name: 'Custom AMI', pick: 'Cut launch time: software pre-installed', note: 'Replace the platform AMI with your own (golden) AMI in the environment settings' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS CloudFormation', serviceId: 'cloudformation', diff: 'Deploys any infrastructure from a template. Beanstalk is about code and environments (and uses CloudFormation underneath).' },
      { name: 'Amazon ECS on Fargate', serviceId: 'ecs', diff: 'You run containers yourself; no pre-made web stack.' },
      { name: 'AWS Amplify', serviceId: 'amplify', diff: 'For web and mobile front ends with a managed backend, not a classic EC2 stack.' },
    ],
    numbers: [
      { label: 'Price', value: 'free; pay for EC2, ELB, RDS etc.' },
      { label: 'Versions per environment', value: 'one running at a time' },
    ],
    tips: [
      'Developer wants to deploy code without managing infrastructure = Elastic Beanstalk.',
      'Long background jobs off the web tier = worker environment with SQS.',
      'Fast instance start = golden AMI + user data for dynamic values. In Beanstalk = custom AMI in place of the platform AMI.',
      'Dev = single instance. Prod = high availability with load balancer.',
      'Platforms: Go, Java, .NET, Node.js, PHP, Python, Ruby, Docker.',
    ],
    diagrams: ['eb-web-worker', 'eb-blue-green'],
    links: [
      { to: 'cloudformation', kind: 'uses', label: 'deploys via' },
      { to: 'asg', kind: 'uses', label: 'creates' },
      { to: 'elb', kind: 'uses', label: 'creates' },
      { to: 'sqs', kind: 'uses', label: 'worker queue' },
    ],
  },
  {
    id: 'batch',
    name: 'AWS Batch',
    icon: 'Arch_AWS-Batch',
    job: 'compute',
    home: 'region',
    status: 'full',
    notes: 'Outposts & Batch',
    touches: [
      { scope: 'vpc', why: 'Its EC2/Spot instances or Fargate tasks run in your VPC subnets' },
    ],
    oneLine:
      'Runs batch jobs (with a start and an end) at any scale. You submit jobs to a queue; Batch launches the right EC2, Spot or Fargate capacity.',
    where: 'Regional. Managed, not serverless on EC2: real instances, run and sized by AWS. Jobs are Docker images.',
    builtOn: {
      text: 'Batch sits on top of ECS or EKS. A compute environment holds the ECS container instances (EC2 On-Demand or Spot) or uses Fargate. Batch picks and scales that capacity for you.',
      parts: [{ name: 'ECS', serviceId: 'ecs' }, { name: 'EKS', serviceId: 'eks' }, { name: 'EC2 / Spot', serviceId: 'ec2' }, { name: 'Fargate', serviceId: 'ecs' }],
    },
    variants: [
      {
        title: 'Where jobs run',
        rows: [
          { name: 'EC2 On-Demand', pick: 'Jobs that must not be interrupted' },
          { name: 'EC2 Spot', pick: 'Cheapest; jobs can be retried', note: 'Batch picks the right number of instances to cut cost' },
          { name: 'Fargate', pick: 'No instances to manage at all' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Lambda', serviceId: 'lambda', diff: 'Lambda: 15-minute limit, set runtimes, small disk, serverless. Batch: no limit, any Docker runtime, EBS/instance store disk.' },
      { name: 'Amazon ECS', serviceId: 'ecs', diff: 'Runs any container service. Batch adds job queues and scheduling on top of ECS/EKS.' },
      { name: 'Amazon EMR', serviceId: 'emr', diff: 'Big data frameworks (Spark, Hadoop). Batch is for generic jobs in containers.' },
    ],
    numbers: [
      { label: 'Time limit', value: 'none (Lambda: 15 min)' },
      { label: 'Scale', value: 'hundreds of thousands of jobs' },
    ],
    tips: [
      'Long-running or heavy job that does not fit Lambda = AWS Batch.',
      'Batch jobs = Docker images; compute = EC2, Spot or Fargate.',
      'Example: image lands in S3 -> Batch job processes it -> writes to another bucket.',
    ],
    diagrams: ['batch-spot-jobs'],
    links: [
      { to: 'ecs', kind: 'uses', label: 'runs jobs on' },
      { to: 'ec2', kind: 'uses', label: 'EC2 / Spot' },
      { to: 'lambda', kind: 'alternative', label: 'no 15-min limit' },
    ],
  },
  {
    id: 'outposts',
    name: 'AWS Outposts',
    icon: 'Arch_AWS-Outposts-family',
    job: 'compute',
    home: 'onprem',
    status: 'full',
    notes: 'Outposts & Batch',
    touches: [
      { scope: 'region', why: 'Each Outpost is an extension of one AWS Region, joined by a service link' },
    ],
    oneLine:
      'AWS hardware placed in your own data center. Same AWS services, APIs and tools, on premises.',
    where:
      'On premises, but managed by AWS and tied to a parent Region. AWS installs and manages the hardware. ' +
      'You own the physical security of the rack.',
    variants: [
      {
        title: 'Form factors',
        rows: [
          { name: 'Outposts rack', pick: 'Full set of local services', note: '42U rack. EC2, EBS, S3, ECS, EKS, RDS, EMR' },
          { name: 'Outposts server', pick: 'Small sites with little space', note: '1U/2U server. Fewer services, e.g. EC2 and ECS; no RDS, EBS, S3 or EKS nodes' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Wavelength', serviceId: 'wavelength', diff: 'AWS compute inside a telecom 5G network, not inside your own data center.' },
      { name: 'VMware Cloud on AWS', serviceId: 'vmware-cloud', diff: 'Your VMware stack running on AWS hardware in AWS Regions. Outposts is AWS stack in your building.' },
      { name: 'AWS Snow Family', serviceId: 'snow', diff: 'Portable devices for data transfer or edge work, not a permanent rack.' },
    ],
    numbers: [
      { label: 'Rack size', value: '42U' },
      { label: 'Server size', value: '1U or 2U' },
    ],
    tips: [
      'Same AWS APIs on premises + low latency + local processing + data residency = Outposts.',
      'Who secures the Outpost physically? You.',
      'Hybrid cloud with one skillset and one API = Outposts.',
    ],
    diagrams: ['outposts-extend-vpc'],
    links: [
      { to: 'ec2', kind: 'uses', label: 'runs locally' },
      { to: 's3', kind: 'stores', label: 'S3 on Outposts' },
    ],
  },
  {
    id: 'vmware-cloud',
    name: 'VMware Cloud on AWS',
    icon: 'Res_Servers',
    job: 'compute',
    home: 'region',
    status: 'full',
    notes: 'Migration Services',
    aliases: ['VMC on AWS', 'vSphere'],
    touches: [
      { scope: 'onprem', why: 'Extends your on-premises VMware (vSphere) data center into AWS' },
    ],
    oneLine:
      'Run your VMware vSphere workloads on AWS hardware, managed with the same VMware tools (vSphere, vSAN, NSX).',
    where:
      'Runs in AWS Regions on dedicated hardware. You manage it with VMware software, as you do on premises. ' +
      'The VMs can still use AWS services such as EC2, FSx, S3, RDS, Direct Connect, Redshift.',
    variants: [
      {
        title: 'Use cases',
        rows: [
          { name: 'Extend capacity', pick: 'Data center full; add compute and storage in the cloud' },
          { name: 'Migrate', pick: 'Move VMware-based workloads to AWS' },
          { name: 'Hybrid production', pick: 'Run across private, public and hybrid sites' },
          { name: 'Disaster recovery', pick: 'DR site in AWS with the same VMware tools' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Application Migration Service', serviceId: 'mgn', diff: 'Rehosts servers as native EC2 instances. VMware Cloud keeps them as VMware VMs.' },
      { name: 'VM Import/Export', diff: 'Turns single VM images into EC2 AMIs and back. No VMware layer stays.' },
      { name: 'AWS Outposts', serviceId: 'outposts', diff: 'AWS hardware in your data center, not VMware in AWS.' },
    ],
    tips: [
      'Existing VMware on premises + extend or migrate to AWS with the same tools = VMware Cloud on AWS.',
      'Want plain EC2 instances instead = Application Migration Service.',
    ],
    diagrams: ['vmware-hybrid'],
    links: [
      { to: 'direct-connect', kind: 'connects', label: 'to data center' },
      { to: 'mgn', kind: 'alternative', label: 'rehost to EC2' },
    ],
  },
  {
    id: 'serverless-app-repo',
    name: 'AWS Serverless Application Repository',
    short: 'SAR',
    icon: 'Arch_AWS-Serverless-Application-Repository',
    job: 'compute',
    home: 'region',
    status: 'grey',
    aliases: ['AWS SAM'],
    oneLine:
      'A catalog of ready-made serverless apps (mostly Lambda-based). Find one, set its parameters, deploy it to your account.',
    where:
      'Regional. Apps are packaged with AWS SAM (Serverless Application Model). Publish privately, share with chosen accounts, or make public.',
    tips: [
      'Share or reuse serverless apps across teams or accounts = Serverless Application Repository.',
      'Deploying an app from it creates a CloudFormation stack in your account.',
    ],
    links: [
      { to: 'lambda', kind: 'uses', label: 'deploys' },
      { to: 'cloudformation', kind: 'uses', label: 'stack' },
    ],
  },
  {
    id: 'wavelength',
    name: 'AWS Wavelength',
    icon: 'Arch_AWS-Wavelength',
    job: 'compute',
    home: 'edge',
    status: 'grey',
    touches: [
      { scope: 'vpc', why: 'A Wavelength Zone is used by adding a subnet of your VPC in it' },
    ],
    oneLine:
      'AWS compute and storage placed inside telecom carriers\' 5G networks. Ultra-low latency for mobile devices.',
    where:
      'In Wavelength Zones at the edge of a carrier\'s 5G network. You extend a VPC with a subnet there. ' +
      'Traffic from 5G devices does not leave the carrier network. A carrier gateway connects the subnet to the carrier network.',
    lookAlikes: [
      { name: 'AWS Outposts', serviceId: 'outposts', diff: 'AWS hardware in your own data center, not in a 5G network.' },
      { name: 'AWS Local Zones', diff: 'AWS infrastructure near big cities for low latency to general users, not tied to 5G carriers.' },
    ],
    tips: [
      '5G + single-digit-millisecond latency for mobile users = Wavelength.',
      'Use cases: game streaming, AR/VR, live video, connected cars.',
    ],
    links: [
      { to: 'ec2', kind: 'uses', label: 'runs at 5G edge' },
    ],
  },
  {
    id: 'aws-auto-scaling',
    name: 'AWS Auto Scaling',
    icon: 'Arch_AWS-Auto-Scaling',
    job: 'compute',
    home: 'region',
    status: 'grey',
    oneLine:
      'One console to set scaling for many resource types at once with scaling plans.',
    where:
      'Regional. Covers EC2 Auto Scaling groups, Spot Fleets, ECS services, DynamoDB tables and indexes, and Aurora replicas.',
    lookAlikes: [
      { name: 'Amazon EC2 Auto Scaling', serviceId: 'asg', diff: 'Scales only EC2 instances in an ASG.' },
      { name: 'Application Auto Scaling', diff: 'The API behind scaling of ECS, DynamoDB, Aurora, Lambda and more, one resource at a time.' },
    ],
    tips: [
      'Scale several resource types of one app together (EC2 + DynamoDB + Aurora) = AWS Auto Scaling scaling plan.',
      'Only EC2 instances = EC2 Auto Scaling group.',
    ],
    links: [
      { to: 'asg', kind: 'uses', label: 'scales' },
      { to: 'dynamodb', kind: 'uses', label: 'scales' },
    ],
  },
  {
    id: 'compute-optimizer',
    name: 'AWS Compute Optimizer',
    icon: 'Arch_AWS-Compute-Optimizer',
    job: 'compute',
    home: 'region',
    status: 'grey',
    aliases: ['right-sizing'],
    oneLine:
      'Uses machine learning on your CloudWatch metrics to suggest right-sized resources: cheaper or faster settings.',
    where:
      'Regional; you opt in. Gives advice for EC2 instances, Auto Scaling groups, EBS volumes, Lambda functions, ECS on Fargate and RDS. ' +
      'Memory advice for EC2 needs the CloudWatch agent.',
    builtOn: {
      text: 'It reads your CloudWatch metrics from the last 14 days, or up to 93 days with enhanced metrics. It adds the resource specs (vCPU, memory) and suggests a better size.',
      parts: [{ name: 'CloudWatch metrics', serviceId: 'cloudwatch' }],
    },
    lookAlikes: [
      { name: 'AWS Trusted Advisor', serviceId: 'trusted-advisor', diff: 'Broad best-practice checks (cost, security, limits). Compute Optimizer goes deep on sizing only.' },
      { name: 'AWS Cost Explorer', serviceId: 'cost-explorer', diff: 'Shows spend and Savings Plan advice. Compute Optimizer says which size to use.' },
      { name: 'AWS Cost Optimization Hub', serviceId: 'cost-optimization-hub', diff: 'One dashboard of all cost advice (idle, rightsizing, Savings Plans, RIs) across accounts and Regions. Uses Compute Optimizer advice inside.' },
    ],
    tips: [
      'Over-provisioned or under-provisioned EC2 / Lambda / EBS = Compute Optimizer recommendations.',
      'Right-size before buying Savings Plans or Reserved Instances.',
      'Which Savings Plan or RI to buy = not Compute Optimizer (no purchase-option advice). Use Cost Explorer or Cost Optimization Hub.',
    ],
    links: [
      { to: 'cloudwatch', kind: 'uses', label: 'reads metrics' },
      { to: 'ec2', kind: 'uses', label: 'right-sizes' },
    ],
  },

  // ---------- containers ----------
  {
    id: 'ecs',
    name: 'Amazon Elastic Container Service',
    short: 'ECS',
    icon: 'Arch_Amazon-Elastic-Container-Service',
    job: 'containers',
    home: 'region',
    status: 'full',
    notes: 'Containers (ECS, ECR, EKS)',
    aliases: ['Fargate', 'Docker', 'task definition'],
    touches: [
      { scope: 'subnet-private', why: 'Tasks and container instances run in your VPC subnets, usually private' },
      { scope: 'az', why: 'Spread tasks over several AZs for high availability' },
    ],
    oneLine:
      'AWS\'s own way to run Docker containers. You run tasks on a cluster; ECS places, starts and stops them.',
    where:
      'Regional control plane. Tasks run in your VPC subnets. A cluster gets capacity from EC2 instances or serverless Fargate. ' +
      'Each task gets its own ENI and private IP (awsvpc mode, required on Fargate).',
    builtOn: {
      text: 'On Fargate, each task has its own isolation boundary. It does not share its kernel, CPU, memory or ENI with another task. AWS says Firecracker microVMs power Fargate. On the EC2 launch type, tasks run on your own instances with the ECS agent.',
      parts: [{ name: 'Fargate' }, { name: 'Firecracker microVM' }, { name: 'EC2 container instances', serviceId: 'ec2' }],
    },
    variants: [
      {
        title: 'Launch types / capacity',
        rows: [
          { name: 'Fargate launch type', pick: 'Default exam answer: no servers to manage', note: 'Serverless. Task definition sets CPU + RAM. Scale = more tasks' },
          { name: 'Fargate Spot', short: 'FARGATE_SPOT', pick: 'Interruptible tasks at lower cost', note: 'A capacity provider on the cluster' },
          { name: 'EC2 launch type', pick: 'Need control of instances (type, GPU, AMI) or cheaper at steady scale', note: 'You provision and patch EC2. Each runs the ECS agent and registers as a container instance' },
          { name: 'ECS Managed Instances', pick: 'Want EC2 features but AWS manages the instances', note: 'Newer option. Needs an instance profile and an infrastructure role' },
        ],
      },
      {
        title: 'IAM roles',
        rows: [
          { name: 'EC2 instance profile', pick: 'EC2 launch type only, used by the ECS agent', note: 'Register with ECS, send logs to CloudWatch, pull from ECR, read Secrets Manager / Parameter Store' },
          { name: 'Task role', pick: 'Containers call AWS APIs (both launch types)', note: 'Set in the task definition. One role per task, e.g. task A -> S3, task B -> DynamoDB' },
          { name: 'Task execution role', pick: 'ECS itself pulls images and writes logs for the task', note: 'Auto-created if missing. Not the same as the task role' },
        ],
      },
      {
        title: 'Load balancer',
        rows: [
          { name: 'Application Load Balancer', short: 'ALB', pick: 'Default for most cases, works with Fargate', note: 'Tasks register as targets by private IP' },
          { name: 'Network Load Balancer', short: 'NLB', pick: 'Very high throughput, or with AWS PrivateLink' },
          { name: 'Classic Load Balancer', short: 'CLB', pick: 'Avoid', note: 'No advanced features. Cannot be used with Fargate' },
        ],
      },
      {
        title: 'Data persistence',
        rows: [
          { name: 'Amazon EFS volume', pick: 'Shared, persistent files across tasks and AZs', note: 'Works with EC2 and Fargate. Fargate + EFS = serverless multi-AZ shared storage' },
          { name: 'S3 bucket mounted as a file system', pick: 'Containers need file access to data already in S3', note: 'Newer. Fargate and ECS Managed Instances. Changes sync to the bucket' },
          { name: 'Fargate ephemeral storage', pick: 'Scratch space only', note: 'Lost when the task stops' },
        ],
      },
      {
        title: 'Scaling',
        rows: [
          { name: 'Service auto scaling', pick: 'Change the number of tasks', note: 'Application Auto Scaling. Metrics: service CPU, memory, ALB request count per target. Target tracking, step, scheduled' },
          { name: 'Cluster Capacity Provider', pick: 'EC2 launch type: add instances when tasks do not fit', note: 'Paired with an ASG. Better than plain ASG scaling' },
          { name: 'ASG scaling', pick: 'EC2 launch type, simple setup', note: 'Scales instances on e.g. CPU, not on task needs' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon EKS', serviceId: 'eks', diff: 'Managed Kubernetes. Pick it when you already use Kubernetes or want to be cloud-agnostic. ECS is AWS-only.' },
      { name: 'AWS Lambda', serviceId: 'lambda', diff: 'Functions, max 15 minutes. ECS runs long-lived containers.' },
      { name: 'Amazon ECR', serviceId: 'ecr', diff: 'Stores images. ECS runs them.' },
      { name: 'AWS Elastic Beanstalk', serviceId: 'elastic-beanstalk', diff: 'Builds a whole web stack from your code. ECS only runs containers.' },
      { name: 'AWS App Runner', serviceId: 'app-runner', diff: 'Even simpler: one container web service with built-in load balancing, HTTPS and scaling. No cluster, tasks or load balancer to set up.' },
    ],
    numbers: [
      { label: 'Fargate task max', value: '16 vCPU, 120 GB memory' },
      { label: 'Fargate ephemeral storage', value: '20 GiB default, up to 200 GiB' },
      { label: 'Service scaling metrics', value: '3: CPU, memory, ALB requests per target' },
      { label: 'Fargate billing', value: 'vCPU + memory you request, per second, from image pull start to task end' },
      { label: 'EC2 launch type billing', value: 'pay for the EC2 instances + EBS; no extra ECS charge' },
    ],
    tips: [
      'Run containers without managing servers = ECS on Fargate.',
      'Different AWS permissions per container = task role in the task definition.',
      'Shared persistent storage for Fargate tasks = EFS.',
      'EC2 launch type scaling = Cluster Capacity Provider (not just ASG).',
      'File in S3 -> EventBridge rule -> run a Fargate task = serverless processing.',
      'Queue-driven workers = ECS service scaling on SQS queue depth.',
    ],
    diagrams: ['ecs-fargate-alb', 'ecs-event-task', 'ecs-queue-scaling'],
    links: [
      { to: 'ecr', kind: 'uses', label: 'pulls images' },
      { to: 'elb', kind: 'uses', label: 'behind ALB / NLB' },
      { to: 'efs', kind: 'stores', label: 'shared volume' },
      { to: 'iam', kind: 'uses', label: 'task role' },
      { to: 'eventbridge', kind: 'uses', label: 'run task on event' },
    ],
  },
  {
    id: 'eks',
    name: 'Amazon Elastic Kubernetes Service',
    short: 'EKS',
    icon: 'Arch_Amazon-Elastic-Kubernetes-Service',
    job: 'containers',
    home: 'region',
    status: 'full',
    notes: 'Containers (ECS, ECR, EKS)',
    aliases: ['Kubernetes', 'K8s', 'pods'],
    touches: [
      { scope: 'subnet-private', why: 'Worker nodes and pods run in your VPC subnets, public and private, across AZs' },
      { scope: 'onprem', why: 'Same Kubernetes API you may already run on premises or in another cloud' },
    ],
    oneLine:
      'Managed Kubernetes. AWS runs the control plane; your pods run on EC2 nodes or on Fargate.',
    where:
      'Regional control plane managed by AWS. Nodes (EC2, often in an ASG) and pods sit in your VPC subnets across AZs. ' +
      'Pods are the EKS version of ECS tasks.',
    builtOn: {
      text: 'Each cluster gets its own control plane: at least 2 API servers and 3 etcd (cluster database) copies across 3 AZs.',
      parts: [{ name: 'AWS-run control plane' }, { name: 'EC2 nodes', serviceId: 'ec2' }, { name: 'Fargate', serviceId: 'ecs' }],
      diagrams: ['eks-cluster'],
    },
    variants: [
      {
        title: 'Launch types / node types',
        rows: [
          { name: 'Managed node groups', pick: 'EC2 nodes, AWS creates and updates them', note: 'In an ASG. On-Demand and Spot' },
          { name: 'Self-managed nodes', pick: 'Need a custom AMI or full control', note: 'You create and register nodes. EKS Optimized AMI or your own. On-Demand and Spot' },
          { name: 'Fargate', pick: 'No nodes at all: serverless pods', note: 'No maintenance. Only EFS for persistent storage' },
          { name: 'EKS Auto Mode', pick: 'Let EKS manage the infrastructure', note: 'Adds a node when a pod does not fit' },
        ],
      },
      {
        title: 'IAM roles',
        rows: [
          { name: 'Node IAM role', pick: 'EC2 worker nodes join the cluster and pull images', note: 'Instance profile on the nodes. Every pod on the node can use it: do not give app permissions here (breaks least privilege)' },
          { name: 'Pod-level role', pick: 'Each app (pod) gets its own AWS permissions', note: 'Like the ECS task role. Two ways: IAM roles for service accounts (IRSA) or EKS Pod Identity' },
          { name: 'IAM roles for service accounts', short: 'IRSA', pick: 'Pod role, the classic way', note: 'Kubernetes service account mapped to an IAM role through the cluster\'s OIDC identity provider' },
          { name: 'EKS Pod Identity', pick: 'Pod role, the newer and simpler way', note: 'Pod Identity Agent add-on; no OIDC provider to set up per cluster' },
        ],
      },
      {
        title: 'Load balancer',
        rows: [
          { name: 'Public load balancer', pick: 'Expose pods to the internet' },
          { name: 'Private load balancer', pick: 'Expose pods only inside the VPC' },
        ],
      },
      {
        title: 'Data persistence (StorageClass + CSI driver)',
        rows: [
          { name: 'Amazon EBS', pick: 'Block disk for one pod, one AZ', note: 'EBS CSI driver add-on. Not on Fargate' },
          { name: 'Amazon EFS', pick: 'Shared files across pods and AZs', note: 'The only option that works with Fargate' },
          { name: 'FSx for Lustre', pick: 'High-performance computing, ML data' },
          { name: 'FSx for NetApp ONTAP', pick: 'NetApp features, multi-protocol files' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon ECS', serviceId: 'ecs', diff: 'AWS-native, simpler API. EKS uses the open-source Kubernetes API.' },
      { name: 'Amazon ECR', serviceId: 'ecr', diff: 'Stores images. EKS runs them.' },
    ],
    tips: [
      'Kubernetes, pods, "cloud-agnostic" or "already use Kubernetes on premises" = EKS.',
      'Persistent storage for EKS on Fargate = EFS (only choice).',
      'Least node management = Fargate or managed node groups.',
      'Storage is defined with a StorageClass using a Container Storage Interface (CSI) driver.',
      'Each pod needs different AWS access, least privilege = IRSA (via OIDC) or EKS Pod Identity. Not the node role.',
      'Kubernetes RBAC controls the Kubernetes API, not AWS services. AWS access = IAM role.',
    ],
    diagrams: ['eks-cluster', 'eks-storage'],
    links: [
      { to: 'ecr', kind: 'uses', label: 'pulls images' },
      { to: 'ec2', kind: 'uses', label: 'worker nodes' },
      { to: 'elb', kind: 'uses', label: 'exposes pods' },
      { to: 'efs', kind: 'stores', label: 'shared volume' },
      { to: 'ecs', kind: 'alternative', label: 'AWS-native' },
    ],
  },
  {
    id: 'ecr',
    name: 'Amazon Elastic Container Registry',
    short: 'ECR',
    icon: 'Arch_Amazon-Elastic-Container-Registry',
    job: 'containers',
    home: 'region',
    status: 'full',
    notes: 'Containers (ECS, ECR, EKS)',
    aliases: ['Docker registry', 'container images'],
    oneLine:
      'Stores and manages Docker container images, private or public. ECS, EKS and Lambda pull images from it.',
    where:
      'Regional. Images are stored in S3 behind the scenes. Access is controlled with IAM.',
    variants: [
      {
        title: 'Repository types',
        rows: [
          { name: 'Private repository', pick: 'Images for your own accounts', note: 'IAM controls push / pull' },
          { name: 'ECR Public Gallery', pick: 'Share images with everyone', note: 'Alternative to Docker Hub' },
        ],
      },
      {
        title: 'Features',
        rows: [
          { name: 'Image vulnerability scanning', pick: 'Find CVEs in images' },
          { name: 'Image tags and versioning', pick: 'Track image versions' },
          { name: 'Lifecycle policies', pick: 'Delete old images automatically' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Docker Hub', diff: 'Public registry outside AWS (base images like Ubuntu, MySQL).' },
      { name: 'Amazon ECS / EKS', serviceId: 'ecs', diff: 'They run containers. ECR only stores images.' },
    ],
    tips: [
      '"Store Docker images" on AWS = ECR.',
      'Cannot pull an image = check IAM permissions of the instance profile or task execution role.',
    ],
    diagrams: ['ecr-pipeline'],
    links: [
      { to: 's3', kind: 'stores', label: 'images in' },
    ],
  },
  {
    id: 'app-runner',
    name: 'AWS App Runner',
    icon: 'Arch_AWS-App-Runner',
    job: 'containers',
    home: 'region',
    status: 'grey',
    oneLine:
      'Runs a container web app or API from source code or an image. Builds, deploys, load balances, scales and adds HTTPS for you.',
    where:
      'Regional, fully managed. Runs in an AWS-owned network. A VPC connector lets it reach private resources such as RDS in your VPC.',
    lookAlikes: [
      { name: 'Amazon ECS on Fargate', serviceId: 'ecs', diff: 'More control: tasks, services, your own load balancer and VPC. App Runner hides all of it.' },
      { name: 'AWS Lambda', serviceId: 'lambda', diff: 'Runs on events (S3, SQS, schedules) and scales to zero. S3 cannot call App Runner directly.' },
      { name: 'AWS Elastic Beanstalk', serviceId: 'elastic-beanstalk', diff: 'Builds EC2 + ELB + ASG you can see and change. App Runner has no servers to see.' },
    ],
    tips: [
      'Container web app or API, least operations, no cluster or load balancer to set up = App Runner.',
      'Process files when they land in S3 = Lambda (or EventBridge -> Fargate), not App Runner.',
      'Keeps instances warm, so you pay while idle = not the cheapest for rare, spiky jobs.',
    ],
    links: [
      { to: 'ecr', kind: 'uses', label: 'pulls images' },
      { to: 'ecs', kind: 'alternative', label: 'more control' },
    ],
  },

  // ---------- cost ----------
  {
    id: 'budgets',
    name: 'AWS Budgets',
    icon: 'Arch_AWS-Budgets',
    job: 'cost',
    home: 'global',
    status: 'full',
    notes: 'Cost Management & Billing',
    oneLine:
      'Sends alerts when actual or forecasted cost or usage crosses a threshold you set.',
    where:
      'Account-wide, in the Billing and Cost Management console (global). ' +
      'IAM users, even admins, cannot see billing data until the root user turns on IAM access to billing.',
    variants: [
      {
        title: 'Templates (as taught)',
        rows: [
          { name: 'Zero spend budget', pick: 'Free-tier learners', note: 'Email as soon as spend reaches $0.01' },
          { name: 'Monthly cost budget', pick: 'Cap a monthly amount, e.g. $10', note: 'Alerts at 85% actual, 100% actual, 100% forecasted' },
        ],
      },
      {
        title: 'Budget types',
        rows: [
          { name: 'Cost budget', pick: 'Track dollars spent' },
          { name: 'Usage budget', pick: 'Track usage, e.g. hours or GB' },
          { name: 'Savings Plans / Reservation budget', pick: 'Track utilization or coverage of your commitments' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Cost Explorer', serviceId: 'cost-explorer', diff: 'Analyzes and forecasts cost. Budgets alert you.' },
      { name: 'AWS Cost Anomaly Detection', serviceId: 'cost-anomaly', diff: 'Machine learning finds unusual spend, no threshold to set. Budgets need your threshold.' },
      { name: 'CloudWatch billing alarm', serviceId: 'cloudwatch', diff: 'Alarm on the estimated charges metric only. Budgets also cover forecasts and usage.' },
      { name: 'AWS Pricing Calculator', serviceId: 'pricing-calculator', diff: 'Estimates cost before you build. No monitoring or alerts.' },
    ],
    numbers: [
      { label: 'Zero spend alert', value: 'at $0.01' },
      { label: 'Monthly template alerts', value: '85% actual, 100% actual, 100% forecasted' },
    ],
    tips: [
      'Alert before you overspend, including forecast = AWS Budgets.',
      'IAM user cannot see billing = root must enable IAM access to billing information.',
      'Bills page = cost per service and per Region for one month.',
    ],
    diagrams: ['budgets-alert-action'],
    links: [
      { to: 'sns', kind: 'sends', label: 'alerts' },
    ],
  },
  {
    id: 'cost-explorer',
    name: 'AWS Cost Explorer',
    icon: 'Arch_AWS-Cost-Explorer',
    job: 'cost',
    home: 'global',
    status: 'full',
    notes: 'Cost Management & Billing',
    oneLine:
      'Charts and reports of your cost and usage over time. Recommends Savings Plans and forecasts future spend.',
    where:
      'Account-wide (global), in the Billing and Cost Management console. Can show all accounts together.',
    variants: [
      {
        title: 'What you use it for',
        rows: [
          { name: 'Analyze', pick: 'Find costly services or instance types', note: 'Monthly, hourly or resource-level views. Ask: right-sized?' },
          { name: 'Savings Plan recommendations', pick: 'Choose the best Savings Plan', note: 'Shows estimated monthly spend after the plan' },
          { name: 'Forecast', pick: 'Estimate future cost from past usage', note: '80% prediction interval. Needs about one billing cycle of data' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Budgets', serviceId: 'budgets', diff: 'Alerts on thresholds. Cost Explorer is for looking and forecasting.' },
      { name: 'AWS Cost and Usage Report', serviceId: 'cur', diff: 'Raw, line-by-line data files in S3. Cost Explorer is the ready-made charts.' },
      { name: 'AWS Compute Optimizer', serviceId: 'compute-optimizer', diff: 'Right-sizing advice per resource.' },
    ],
    numbers: [
      { label: 'Granularity', value: 'monthly, hourly, resource level' },
      { label: 'Forecast range', value: 'up to 18 months (as taught)' },
      { label: 'Forecast confidence', value: '80% prediction interval' },
    ],
    tips: [
      'Analyze past cost, pick a Savings Plan, forecast spend = Cost Explorer.',
      'The billing tool most likely to show up on the exam.',
    ],
    links: [
      { to: 'budgets', kind: 'alternative', label: 'alerts instead' },
    ],
  },
  {
    id: 'cost-anomaly',
    name: 'AWS Cost Anomaly Detection',
    icon: 'Arch_AWS-Cost-Explorer',
    job: 'cost',
    home: 'global',
    status: 'full',
    notes: 'Cost Management & Billing',
    oneLine:
      'Machine learning watches your cost and usage and alerts on unusual spend. No budget threshold to set.',
    where:
      'Account-wide (global), in the Billing and Cost Management console. Learns your own past spend pattern.',
    variants: [
      {
        title: 'What it watches (monitors)',
        rows: [
          { name: 'AWS services', pick: 'Spikes in one service' },
          { name: 'Member accounts', pick: 'Spikes in one account of the organization' },
          { name: 'Cost allocation tags', pick: 'Spikes for one project or team tag' },
          { name: 'Cost categories', pick: 'Spikes in your own cost groups' },
        ],
      },
      {
        title: 'Setup: two parts',
        rows: [
          { name: 'Cost monitor', pick: 'What to watch', note: 'One of the monitor types above' },
          { name: 'Alert subscription', pick: 'Who gets told, how often, above what impact', note: 'Threshold by dollar amount or by percentage impact' },
        ],
      },
      {
        title: 'Alerts',
        rows: [
          { name: 'Individual alerts', pick: 'Know at once', note: 'Via SNS' },
          { name: 'Daily / weekly summary', pick: 'Less noise', note: 'Via email' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Budgets', serviceId: 'budgets', diff: 'You set the threshold. Anomaly Detection learns what is normal.' },
      { name: 'AWS Pricing Calculator', serviceId: 'pricing-calculator', diff: 'Estimates cost before you build. Watches nothing, sends no alerts.' },
    ],
    tips: [
      'Unusual spend, no thresholds, machine learning, root cause = Cost Anomaly Detection.',
      'Set up = cost monitor (what to watch) + alert subscription (who, $ or % threshold). Summaries by email, individual alerts by SNS.',
      'Finds one-time spikes and slow continuous increases.',
    ],
    diagrams: ['cost-anomaly-alert'],
    links: [
      { to: 'sns', kind: 'sends', label: 'anomaly alerts' },
    ],
  },
  {
    id: 'cost-optimization-hub',
    name: 'AWS Cost Optimization Hub',
    icon: 'Res_AWS-Trusted-Advisor_Checklist-Cost',
    job: 'cost',
    home: 'global',
    status: 'grey',
    oneLine:
      'One dashboard of cost-saving advice across your accounts and Regions: rightsizing, idle resources, Savings Plans, Reserved Instances.',
    where:
      'Account-wide, in the Billing and Cost Management console. You opt in; turn it on in the management account to see the whole organization. Free. ' +
      'Groups advice from Compute Optimizer and others and shows the estimated savings.',
    lookAlikes: [
      { name: 'AWS Compute Optimizer', serviceId: 'compute-optimizer', diff: 'Right-sizing only, per resource. No purchase-option (RI / Savings Plan) advice.' },
      { name: 'AWS Trusted Advisor', serviceId: 'trusted-advisor', diff: 'Best-practice checks in five areas (cost, security, limits...). Not only cost.' },
      { name: 'AWS Cost Explorer', serviceId: 'cost-explorer', diff: 'Charts and forecasts of past spend.' },
    ],
    tips: [
      'One place for all cost advice across accounts and Regions (idle, rightsizing, Savings Plans, RIs) = Cost Optimization Hub.',
      'Idle / low-use EC2 to stop + which instance type to move to = Cost Optimization Hub + Compute Optimizer.',
    ],
    links: [
      { to: 'compute-optimizer', kind: 'uses', label: 'advice from' },
      { to: 'organizations', kind: 'uses', label: 'all accounts' },
    ],
  },
  {
    id: 'pricing-calculator',
    name: 'AWS Pricing Calculator',
    icon: 'Arch_AWS-Billing-Conductor',
    job: 'cost',
    home: 'global',
    status: 'grey',
    oneLine:
      'Estimates what an AWS setup will cost before you build it.',
    where:
      'Free web tool (calculator.aws); no AWS account needed. There is also a version in the Billing console that can use your own usage and discounts.',
    lookAlikes: [
      { name: 'AWS Budgets', serviceId: 'budgets', diff: 'Alerts on real or forecast spend. The calculator watches nothing.' },
      { name: 'AWS Cost Explorer', serviceId: 'cost-explorer', diff: 'Looks at what you already spent and forecasts from it.' },
    ],
    tips: [
      'Estimate cost before you build, or for a proposal = Pricing Calculator.',
      'Monitor spend or alert on it = not the calculator (use Budgets or Cost Anomaly Detection).',
    ],
    links: [
      { to: 'budgets', kind: 'alternative', label: 'alerts instead' },
      { to: 'cost-explorer', kind: 'alternative', label: 'past spend' },
    ],
  },
  {
    id: 'instance-scheduler',
    name: 'Instance Scheduler on AWS',
    icon: 'Res_Amazon-EventBridge_Scheduler',
    job: 'cost',
    home: 'region',
    status: 'full',
    notes: 'Cost Management & Billing',
    oneLine:
      'Starts and stops EC2 and RDS on a schedule to cut cost, e.g. stop dev servers outside business hours.',
    where:
      'Not a service: an AWS Solution you deploy with CloudFormation into a region of your account. ' +
      'Works across accounts and regions.',
    variants: [
      {
        title: 'What it can start / stop',
        rows: [
          { name: 'EC2 instances', pick: 'Dev / test servers idle at night' },
          { name: 'EC2 Auto Scaling groups', pick: 'Whole groups on a schedule' },
          { name: 'RDS instances', pick: 'Databases idle outside work hours', note: 'Parameters also mention RDS clusters, Neptune, DocumentDB' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'ASG scheduled scaling', serviceId: 'asg', diff: 'Changes ASG capacity on a schedule. Instance Scheduler also stops standalone EC2 and RDS.' },
      { name: 'Systems Manager', serviceId: 'systems-manager', diff: 'General operations tool. Instance Scheduler is a ready-made cost saver.' },
    ],
    numbers: [
      { label: 'Savings', value: 'up to about 70%' },
      { label: 'Check interval', value: 'every 5 minutes by default' },
    ],
    tips: [
      'Stop/start EC2 and RDS on a schedule to save money = Instance Scheduler on AWS.',
      'Built from CloudFormation + DynamoDB (schedules) + Lambda (start/stop). Resources are picked by tag.',
    ],
    diagrams: ['scheduler-stop-start'],
    links: [
      { to: 'cloudformation', kind: 'uses', label: 'deployed by' },
      { to: 'dynamodb', kind: 'stores', label: 'schedules' },
      { to: 'lambda', kind: 'uses', label: 'start / stop' },
      { to: 'rds', kind: 'uses', label: 'stops' },
    ],
  },
  {
    id: 'cur',
    name: 'AWS Cost and Usage Report',
    short: 'CUR',
    icon: 'Arch_AWS-Cost-and-Usage-Report',
    job: 'cost',
    home: 'global',
    status: 'grey',
    aliases: ['AWS Data Exports', 'CUR 2.0'],
    oneLine:
      'The most detailed cost and usage data AWS gives: line items by hour or day, delivered as files to an S3 bucket.',
    where:
      'Account-wide (global billing feature); files land in an S3 bucket you choose. ' +
      'Now set up through AWS Data Exports (CUR 2.0).',
    lookAlikes: [
      { name: 'AWS Cost Explorer', serviceId: 'cost-explorer', diff: 'Ready-made charts. CUR is the raw data for your own analysis.' },
    ],
    tips: [
      'Most granular billing data, query with SQL = CUR in S3 + Athena (or QuickSight / Redshift).',
      'Add cost allocation tags to split the report by project or team.',
    ],
    links: [
      { to: 's3', kind: 'stores', label: 'report files' },
      { to: 'athena', kind: 'uses', label: 'query with' },
    ],
  },
];
