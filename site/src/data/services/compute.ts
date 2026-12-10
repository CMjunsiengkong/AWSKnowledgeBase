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
      { scope: 'az', why: 'You pick subnets in several AZs. The group then spreads its instances across those AZs.' },
    ],
    oneLine:
      'Adds EC2 instances when load rises and removes instances when load falls. Replaces unhealthy instances. Keeps the instance count between the minimum and the maximum.',
    where:
      'An Auto Scaling group (ASG) lives in one region and one VPC. An ASG can span many AZs. You choose the subnets on the ASG, not in the launch template. ' +
      'A multi-AZ ASG gives high availability. The ASG itself is free; you pay for the instances.',
    builtOn: {
      text: 'The group launches EC2 instances from a launch template (AMI, instance type, security group). A target tracking policy creates its own CloudWatch alarms. When an alarm fires, the group adds or removes instances.',
      parts: [{ name: 'Launch template' }, { name: 'EC2 instances', serviceId: 'ec2' }, { name: 'CloudWatch alarms', serviceId: 'cloudwatch' }],
      diagrams: ['built-asg-template-alarms'],
    },
    variants: [
      {
        title: 'Capacity settings',
        rows: [
          { name: 'Minimum capacity', pick: 'Fewest instances always running (e.g. 2)' },
          { name: 'Desired capacity', pick: 'The count the ASG aims for right now (e.g. 4)', note: 'If you raise desired capacity, the ASG launches instances. If you lower it, the ASG terminates instances. Desired must stay within min and max' },
          { name: 'Maximum capacity', pick: 'Upper limit for scale out (e.g. 7)', note: 'Policies can only add capacity if max is greater than min' },
        ],
      },
      {
        title: 'How instances are defined',
        rows: [
          { name: 'Launch template', pick: 'Always (the current way)', note: 'AMI, instance type, user data, EBS volumes, security groups, SSH key pair, IAM role. Versioned' },
          { name: 'Launch configuration', pick: 'Never for new work, because it is deprecated', note: 'Accounts created on or after 1 October 2024 cannot create new launch configurations. Migrate to launch templates' },
        ],
      },
      {
        title: 'Scaling policies',
        rows: [
          { name: 'Target tracking', pick: 'Default choice: keep a metric near a target, e.g. average CPU 40%', note: 'Dynamic. Creates the CloudWatch alarms for you (a high alarm to scale out, a low alarm to scale in). AWS recommends target tracking' },
          { name: 'Simple scaling', pick: 'One alarm triggers one fixed change, e.g. add 2 instances or 10%', note: 'Dynamic. You create the CloudWatch alarm first. Waits for the cooldown before the next change' },
          { name: 'Step scaling', pick: 'A bigger breach gets a bigger change, e.g. very high CPU adds 10, high CPU adds 1', note: 'Dynamic. Several thresholds on one alarm' },
          { name: 'Scheduled', pick: 'Known future load, e.g. raise min to 10 at 5 pm every Friday', note: 'Changes min / desired / max at a set time, once or recurring' },
          { name: 'Predictive', pick: 'Load that repeats in a cycle (daily, weekly)', note: 'Makes a machine learning forecast from past load, then launches capacity ahead of time' },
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
          { name: 'EC2 status checks', pick: 'Default: catches hardware or OS failure', note: 'If an instance is unhealthy, the ASG terminates it and launches a new instance' },
          { name: 'ELB health check', pick: 'ASG behind a load balancer: also catches a broken app', note: 'Turn on ELB health checks. If the target group marks an instance unhealthy, the ASG replaces that instance' },
        ],
      },
      {
        title: 'Cooldown vs instance warmup',
        rows: [
          { name: 'Cooldown', pick: 'Simple scaling: wait for metrics to settle after an action', note: 'Default 300 s. No new launch or terminate during the cooldown. A pre-baked AMI lets you shorten the cooldown' },
          { name: 'Instance warmup', pick: 'Target tracking and step scaling', note: 'Target tracking and step scaling can scale out at once. New instances do not count in the metrics until they are warmed up' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Auto Scaling', serviceId: 'aws-auto-scaling', diff: 'One place to set scaling plans for many resource types (ASG, ECS, DynamoDB, Aurora). EC2 Auto Scaling only scales EC2.' },
      { name: 'Application Auto Scaling', diff: 'The engine that scales non-EC2 things: ECS tasks, DynamoDB capacity, Lambda provisioned concurrency, Aurora replicas.' },
      { name: 'Elastic Load Balancing', serviceId: 'elb', diff: 'Spreads traffic over instances. The ASG decides how many instances exist.' },
    ],
    numbers: [
      { label: 'Price', value: 'free; you pay for the instances' },
      { label: 'Default cooldown', value: '300 seconds (simple scaling)' },
      { label: 'Example capacity', value: 'min 2, desired 4, max 7' },
      { label: 'Detailed monitoring', value: '1-minute metrics (faster reaction)' },
      { label: 'Launch configurations', value: 'blocked for accounts created from 1 Oct 2024' },
    ],
    tips: [
      'If the question says replace instances that fail the load balancer check, pick ELB health checks on the ASG.',
      'If new instances keep failing and get replaced in a loop, check the security group or the user data script.',
      'If the question says easiest policy, pick target tracking. For a known date and time pick scheduled; for a repeating daily or weekly pattern pick predictive.',
      'If the question says scale on load per instance behind an ALB, pick RequestCountPerTarget.',
      'If the question says start serving faster and shorten the cooldown, pick a pre-baked (golden) AMI.',
      'If the question says high availability for EC2, pick an ASG across several AZs behind a load balancer.',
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
      { scope: 'subnet-private', why: 'When you attach a function to your VPC, Lambda puts ENIs in your subnets. Then the function can reach RDS, ElastiCache and internal load balancers.' },
      { scope: 'edge', why: 'Lambda@Edge runs your function at CloudFront edge locations' },
    ],
    oneLine:
      'Runs your code as a function when an event arrives. You have no servers to manage. You pay per request and per millisecond of run time.',
    where:
      'Regional. By default a function runs in an AWS-owned VPC. From that VPC the function reaches the internet and DynamoDB, but not private resources in your VPC. ' +
      'When you attach the function to your VPC (subnets + security group), the function can reach RDS, ElastiCache or internal load balancers.',
    builtOn: {
      text: 'Lambda runs on worker hosts that AWS runs. Each execution environment is a Firecracker microVM (tiny, fast virtual machine). The microVM holds your code in /var/task and your layers in /opt. Layers are just .zip files, max 5 per function. One environment handles one request at a time. So more requests at the same time means more environments, not an Auto Scaling group. When you connect a function to your VPC, Lambda creates Hyperplane ENIs (network cards) in your subnets. It creates one ENI per subnet + security group combination, not one per function.',
      parts: [{ name: 'Firecracker microVM' }, { name: 'Deployment package (.zip)' }, { name: 'Layers' }, { name: 'Lambda-owned VPC' }, { name: 'Hyperplane ENI in your subnets', serviceId: 'vpc' }],
      diagrams: ['built-lambda-microvms'],
    },
    variants: [
      {
        title: 'Concurrency',
        rows: [
          { name: 'Unreserved (account pool)', pick: 'Default for every function', note: '1,000 per region, shared by all functions. One busy function can throttle the other functions' },
          { name: 'Reserved concurrency', pick: 'Cap one function, and guarantee that function the same amount', note: 'Taken out of the shared pool. If you set it to 0, the function is always throttled' },
          { name: 'Provisioned concurrency', pick: 'No cold starts, steady low latency', note: 'Pre-warmed instances. Costs money. Set on an alias or version, not on $LATEST. Can scale with Application Auto Scaling' },
        ],
      },
      {
        title: 'Packaging code',
        rows: [
          { name: 'ZIP package', pick: 'Default: code + libraries in one archive', note: '50 MB zipped direct upload, 250 MB unzipped' },
          { name: 'Lambda Layers', pick: 'Shared libraries, custom runtime or dependencies used by many functions', note: 'A layer is a ZIP added to the function. Up to 5 layers per function. You can share a layer with other accounts, your organization or the public. Layers count in the 250 MB unzipped limit' },
          { name: 'Container image', pick: 'Big dependencies, or you already build Docker images', note: 'Up to 10 GB, stored in ECR' },
        ],
      },
      {
        title: 'Cold start fixes',
        rows: [
          { name: 'SnapStart', pick: 'Slow init (e.g. Java), and you publish versions', note: 'Takes a snapshot of memory and disk when you publish, for up to 10x faster start. Free for Java; Python and .NET pay for caching and restore. Does not work with provisioned concurrency or EFS' },
          { name: 'Provisioned concurrency', pick: 'You need warm instances at all times', note: 'Extra cost' },
          { name: 'Init outside the handler', pick: 'Always: create SDK clients and DB connections outside the handler', note: 'Later calls on the same instance reuse those clients and connections' },
        ],
      },
      {
        title: 'When over the limit (throttling)',
        rows: [
          { name: 'Synchronous call', pick: 'e.g. API Gateway, ALB, SDK', note: 'The caller gets 429 ThrottleError' },
          { name: 'Asynchronous call', pick: 'e.g. S3 event, SNS, EventBridge', note: 'Lambda retries for up to 6 hours (backoff 1 s to 5 min), then sends the event to a dead-letter queue (DLQ)' },
        ],
      },
      {
        title: 'Edge functions (on CloudFront)',
        rows: [
          { name: 'CloudFront Functions', pick: 'Tiny, very high-scale viewer tweaks: headers, URL rewrite, cache key, JWT check', note: 'JavaScript only. Runs in under 1 ms. Millions of requests/s. Viewer request/response only. No network or body access' },
          { name: 'Lambda@Edge', pick: 'Longer logic, libraries, calls to AWS, origin-side triggers, HTTP body', note: 'Node.js or Python. 5-30 s. Thousands of requests/s. Viewer and origin events. You write the function in us-east-1' },
        ],
      },
      {
        title: 'Networking',
        rows: [
          { name: 'Default (AWS-owned VPC)', pick: 'The function only needs the internet, DynamoDB, S3 or other public AWS APIs' },
          { name: 'In your VPC', pick: 'The function must reach private RDS, ElastiCache or an internal ALB', note: 'You give the VPC ID, subnets and security group. Lambda creates an ENI. The function then follows VPC routing: no internet unless the subnet routes to a NAT gateway in a public subnet' },
          { name: 'With RDS Proxy', pick: 'Many functions open too many DB connections', note: 'Pools connections. Cuts failover time by up to 66%. IAM auth + Secrets Manager. RDS Proxy is never public, so Lambda must be in the VPC' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon EC2', serviceId: 'ec2', diff: 'Servers that run all the time, with no time limit. Lambda runs on demand, max 15 minutes.' },
      { name: 'AWS Batch', serviceId: 'batch', diff: 'No time limit, any Docker runtime, big disk. Batch runs on real EC2/Spot instances, so it is not serverless.' },
      { name: 'Amazon ECS on Fargate', serviceId: 'ecs', diff: 'Serverless containers with no 15-minute limit. The exam prefers ECS on Fargate for Docker images.' },
      { name: 'CloudFront Functions', serviceId: 'cloudfront', diff: 'Lighter and faster than Lambda@Edge. Viewer events only, JavaScript only.' },
    ],
    numbers: [
      { label: 'Max run time', value: '900 s (15 minutes)' },
      { label: 'Memory', value: '128 MB to 10,240 MB (1 MB steps); more RAM also gives more CPU' },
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
      'If the job needs over 15 minutes, over 10 GB RAM or a huge package, do not pick Lambda. Pick ECS/Fargate, Batch or EC2.',
      'If the question says big files at run time, use /tmp, not the deployment package.',
      'If the question says Lambda + RDS "too many connections", pick RDS Proxy, with Lambda in the VPC.',
      'If the question says cold start, pick SnapStart or provisioned concurrency.',
      'If one function eats all concurrency and other functions throttle, pick reserved concurrency.',
      'If the question says cron job without a server, pick an EventBridge schedule that invokes Lambda.',
      'If the question asks how to give Lambda permissions, pick the execution role (like an EC2 instance role).',
      'If the question says same libraries in many functions, pick Lambda Layers.',
      'If Lambda in a VPC cannot reach the internet or public APIs, add a NAT gateway in a public subnet. Then route the private subnet to the NAT gateway.',
      'If the function is slow, raising memory is fine, because more memory also gives more CPU. Do not set the timeout far above the real run time.',
      'If the question says catch a runaway function, pick a CloudWatch alarm on ConcurrentExecutions or Invocations, plus an AWS Budgets daily cost alert.',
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
      { scope: 'vpc', why: 'Beanstalk builds EC2, an ASG, a load balancer and optional RDS inside your VPC' },
    ],
    oneLine:
      'You upload your code. Beanstalk then builds and runs the usual web stack for you: load balancer, ASG, EC2, optional RDS. Beanstalk is a platform as a service (PaaS).',
    where: 'Regional. Everything Beanstalk builds is a normal resource in your account. Beanstalk is free; you pay for those resources. You still own the code, and you can change each component.',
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
          { name: 'Environment', pick: 'The running resources for one version at a time', note: 'You can make several environments: dev, test, prod' },
        ],
      },
      {
        title: 'Environment tiers',
        rows: [
          { name: 'Web server tier', pick: 'Serve users over HTTP', note: 'An ELB in front of an ASG of EC2. Normal ASG scaling' },
          { name: 'Worker tier', pick: 'Background jobs, no direct client access', note: 'Workers pull jobs from an SQS queue. The worker tier scales on queue length. The web tier can push jobs to the queue' },
        ],
      },
      {
        title: 'Deployment presets',
        rows: [
          { name: 'Single instance', pick: 'Development', note: 'One EC2 instance with an Elastic IP, optional RDS. Free-tier friendly' },
          { name: 'High availability (with load balancer)', pick: 'Production', note: 'ELB across several AZs + ASG, optional Multi-AZ RDS' },
        ],
      },
      {
        title: 'Instance image',
        rows: [
          { name: 'Platform AMI', pick: 'Default', note: 'Beanstalk installs your packages at each launch, so new instances start slowly' },
          { name: 'Custom AMI', pick: 'Cut launch time, because the software is pre-installed', note: 'Replace the platform AMI with your own (golden) AMI in the environment settings' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS CloudFormation', serviceId: 'cloudformation', diff: 'Deploys any infrastructure from a template. Beanstalk is about code and environments (and uses CloudFormation underneath).' },
      { name: 'Amazon ECS on Fargate', serviceId: 'ecs', diff: 'With ECS you run containers yourself. ECS gives no pre-made web stack.' },
      { name: 'AWS Amplify', serviceId: 'amplify', diff: 'Amplify is for web and mobile front ends with a managed backend, not a classic EC2 stack.' },
    ],
    numbers: [
      { label: 'Price', value: 'free; you pay for EC2, ELB, RDS etc.' },
      { label: 'Versions per environment', value: 'one running at a time' },
    ],
    tips: [
      'If a developer wants to deploy code without managing infrastructure, pick Elastic Beanstalk.',
      'If the question says long background jobs off the web tier, pick a worker environment with SQS.',
      'If the question says fast instance start, pick a golden AMI + user data for dynamic values. In Beanstalk, use a custom AMI in place of the platform AMI.',
      'If the question says dev, pick single instance. If it says prod, pick high availability with a load balancer.',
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
      { scope: 'vpc', why: 'Batch runs its EC2/Spot instances or Fargate tasks in your VPC subnets' },
    ],
    oneLine:
      'Runs batch jobs (jobs with a start and an end) at any scale. You submit jobs to a queue, and Batch launches the right EC2, Spot or Fargate capacity.',
    where: 'Regional. Batch is managed, but on EC2 it is not serverless: jobs run on real instances, and AWS runs and sizes those instances. Jobs are Docker images.',
    builtOn: {
      text: 'Batch sits on top of ECS or EKS. Jobs wait in a job queue, and the Batch scheduler places the jobs. A compute environment holds the ECS container instances (EC2 On-Demand or Spot), or the compute environment uses Fargate. Batch picks and scales that capacity for you.',
      parts: [{ name: 'ECS', serviceId: 'ecs' }, { name: 'EKS', serviceId: 'eks' }, { name: 'EC2 / Spot', serviceId: 'ec2' }, { name: 'Fargate', serviceId: 'ecs' }],
      diagrams: ['built-batch-ecs'],
    },
    variants: [
      {
        title: 'Where jobs run',
        rows: [
          { name: 'EC2 On-Demand', pick: 'Jobs that must not be interrupted' },
          { name: 'EC2 Spot', pick: 'Cheapest, when jobs can be retried', note: 'Batch picks the right number of instances to cut cost' },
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
      'If a long-running or heavy job does not fit Lambda, pick AWS Batch.',
      'Batch jobs are Docker images. Batch compute is EC2, Spot or Fargate.',
      'Example: an image lands in S3. A Batch job processes the image and writes the result to another bucket.',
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
      'AWS hardware placed in your own data center. You get the same AWS services, APIs and tools, on premises.',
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
      { name: 'VMware Cloud on AWS', serviceId: 'vmware-cloud', diff: 'Your VMware stack running on AWS hardware in AWS Regions. Outposts is the AWS stack in your building.' },
      { name: 'AWS Snow Family', serviceId: 'snow', diff: 'Portable devices for data transfer or edge work, not a permanent rack.' },
    ],
    numbers: [
      { label: 'Rack size', value: '42U' },
      { label: 'Server size', value: '1U or 2U' },
    ],
    tips: [
      'If the question says same AWS APIs on premises + low latency + local processing + data residency, pick Outposts.',
      'Who secures the Outpost physically? You do.',
      'If the question says hybrid cloud with one skillset and one API, pick Outposts.',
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
      'Runs in AWS Regions on dedicated hardware. You manage VMware Cloud with VMware software, as you do on premises. ' +
      'The VMs can still use AWS services such as EC2, FSx, S3, RDS, Direct Connect, Redshift.',
    variants: [
      {
        title: 'Use cases',
        rows: [
          { name: 'Extend capacity', pick: 'Your data center is full, so you add compute and storage in the cloud' },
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
      'If the question says existing VMware on premises + extend or migrate to AWS with the same tools, pick VMware Cloud on AWS.',
      'If the question wants plain EC2 instances instead, pick Application Migration Service.',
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
      'A catalog of ready-made serverless apps (mostly Lambda-based). You find an app, set its parameters and deploy the app to your account.',
    where:
      'Regional. Apps are packaged with AWS SAM (Serverless Application Model). You can publish an app privately, share the app with chosen accounts, or make the app public.',
    tips: [
      'If the question says share or reuse serverless apps across teams or accounts, pick Serverless Application Repository.',
      'When you deploy an app from the repository, the deployment creates a CloudFormation stack in your account.',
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
      { scope: 'vpc', why: 'You use a Wavelength Zone by adding a subnet of your VPC in that Wavelength Zone' },
    ],
    oneLine:
      'AWS compute and storage placed inside telecom carriers\' 5G networks. Gives ultra-low latency for mobile devices.',
    where:
      'In Wavelength Zones at the edge of a carrier\'s 5G network. You extend a VPC with a subnet in a Wavelength Zone. ' +
      'Traffic from 5G devices does not leave the carrier network. A carrier gateway connects the subnet to the carrier network.',
    lookAlikes: [
      { name: 'AWS Outposts', serviceId: 'outposts', diff: 'AWS hardware in your own data center, not in a 5G network.' },
      { name: 'AWS Local Zones', diff: 'AWS infrastructure near big cities for low latency to general users, not tied to 5G carriers.' },
    ],
    tips: [
      'If the question says 5G + single-digit-millisecond latency for mobile users, pick Wavelength.',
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
      'One console to set scaling for many resource types at once, with scaling plans.',
    where:
      'Regional. Covers EC2 Auto Scaling groups, Spot Fleets, ECS services, DynamoDB tables and indexes, and Aurora replicas.',
    lookAlikes: [
      { name: 'Amazon EC2 Auto Scaling', serviceId: 'asg', diff: 'Scales only EC2 instances in an ASG.' },
      { name: 'Application Auto Scaling', diff: 'The API behind scaling of ECS, DynamoDB, Aurora, Lambda and more, one resource at a time.' },
    ],
    tips: [
      'If the question says scale several resource types of one app together (EC2 + DynamoDB + Aurora), pick an AWS Auto Scaling scaling plan.',
      'If only EC2 instances need scaling, pick an EC2 Auto Scaling group.',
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
      'Uses machine learning on your CloudWatch metrics to suggest right-sized resources, meaning cheaper or faster settings.',
    where:
      'Regional, and you opt in. Compute Optimizer gives advice for EC2 instances, Auto Scaling groups, EBS volumes, Lambda functions, ECS on Fargate and RDS. ' +
      'Memory advice for EC2 needs the CloudWatch agent.',
    builtOn: {
      text: 'Compute Optimizer reads your CloudWatch metrics from the last 14 days, or up to 93 days with enhanced metrics. Compute Optimizer adds the resource specs (vCPU, memory), runs machine learning, and suggests a better size.',
      parts: [{ name: 'CloudWatch metrics', serviceId: 'cloudwatch' }],
      diagrams: ['built-compute-optimizer-metrics'],
    },
    lookAlikes: [
      { name: 'AWS Trusted Advisor', serviceId: 'trusted-advisor', diff: 'Broad best-practice checks (cost, security, limits). Compute Optimizer goes deep on sizing only.' },
      { name: 'AWS Cost Explorer', serviceId: 'cost-explorer', diff: 'Shows spend and gives Savings Plan advice. Compute Optimizer says which size to use.' },
      { name: 'AWS Cost Optimization Hub', serviceId: 'cost-optimization-hub', diff: 'One dashboard of all cost advice (idle, rightsizing, Savings Plans, RIs) across accounts and Regions. The hub uses Compute Optimizer advice inside.' },
    ],
    tips: [
      'If the question says over-provisioned or under-provisioned EC2 / Lambda / EBS, pick Compute Optimizer recommendations.',
      'Right-size before you buy Savings Plans or Reserved Instances.',
      'If the question asks which Savings Plan or RI to buy, do not pick Compute Optimizer, because it gives no purchase-option advice. Pick Cost Explorer or Cost Optimization Hub.',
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
      { scope: 'subnet-private', why: 'Tasks and container instances run in your VPC subnets, usually private subnets' },
      { scope: 'az', why: 'Spread tasks over several AZs for high availability' },
    ],
    oneLine:
      'AWS\'s own way to run Docker containers. You run tasks on a cluster, and ECS places, starts and stops the tasks.',
    where:
      'The control plane is regional. Tasks run in your VPC subnets. A cluster gets capacity from EC2 instances or from serverless Fargate. ' +
      'Each task gets its own ENI and private IP (awsvpc mode, which Fargate requires).',
    builtOn: {
      text: 'On Fargate, each task has its own isolation boundary. A Fargate task does not share its kernel, CPU, memory or ENI with another task. AWS says Firecracker microVMs power Fargate. On the EC2 launch type, tasks run on your own instances with the ECS agent.',
      parts: [{ name: 'Fargate' }, { name: 'Firecracker microVM' }, { name: 'EC2 container instances', serviceId: 'ec2' }],
      diagrams: ['built-ecs-fargate-vs-ec2'],
    },
    variants: [
      {
        title: 'Launch types / capacity',
        rows: [
          { name: 'Fargate launch type', pick: 'Default exam answer: no servers to manage', note: 'Serverless. The task definition sets CPU + RAM. To scale, you run more tasks' },
          { name: 'Fargate Spot', short: 'FARGATE_SPOT', pick: 'Interruptible tasks at lower cost', note: 'A capacity provider on the cluster' },
          { name: 'EC2 launch type', pick: 'You need control of instances (type, GPU, AMI), or EC2 is cheaper at steady scale', note: 'You provision and patch the EC2 instances. Each instance runs the ECS agent and registers as a container instance' },
          { name: 'ECS Managed Instances', pick: 'You want EC2 features, but AWS manages the instances', note: 'Newer option. Needs an instance profile and an infrastructure role' },
        ],
      },
      {
        title: 'IAM roles',
        rows: [
          { name: 'EC2 instance profile', pick: 'EC2 launch type only, used by the ECS agent', note: 'Lets the agent register with ECS, send logs to CloudWatch, pull from ECR, and read Secrets Manager / Parameter Store' },
          { name: 'Task role', pick: 'Containers call AWS APIs (both launch types)', note: 'Set in the task definition. One role per task, e.g. task A gets S3, task B gets DynamoDB' },
          { name: 'Task execution role', pick: 'ECS itself pulls images and writes logs for the task', note: 'ECS auto-creates the task execution role if it is missing. Not the same as the task role' },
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
          { name: 'Amazon EFS volume', pick: 'Shared, persistent files across tasks and AZs', note: 'Works with EC2 and Fargate. Fargate + EFS gives serverless multi-AZ shared storage' },
          { name: 'S3 bucket mounted as a file system', pick: 'Containers need file access to data already in S3', note: 'Newer. Works with Fargate and ECS Managed Instances. Changes sync to the bucket' },
          { name: 'Fargate ephemeral storage', pick: 'Scratch space only', note: 'Lost when the task stops' },
        ],
      },
      {
        title: 'Scaling',
        rows: [
          { name: 'Service auto scaling', pick: 'Change the number of tasks', note: 'Uses Application Auto Scaling. Metrics: service CPU, memory, ALB request count per target. Target tracking, step, scheduled' },
          { name: 'Cluster Capacity Provider', pick: 'EC2 launch type: add instances when tasks do not fit', note: 'Paired with an ASG. Better than plain ASG scaling' },
          { name: 'ASG scaling', pick: 'EC2 launch type, simple setup', note: 'Scales instances on e.g. CPU, not on task needs' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon EKS', serviceId: 'eks', diff: 'Managed Kubernetes. Pick EKS when you already use Kubernetes or want to be cloud-agnostic. ECS is AWS-only.' },
      { name: 'AWS Lambda', serviceId: 'lambda', diff: 'Functions, max 15 minutes. ECS runs long-lived containers.' },
      { name: 'Amazon ECR', serviceId: 'ecr', diff: 'ECR stores images. ECS runs the images.' },
      { name: 'AWS Elastic Beanstalk', serviceId: 'elastic-beanstalk', diff: 'Builds a whole web stack from your code. ECS only runs containers.' },
      { name: 'AWS App Runner', serviceId: 'app-runner', diff: 'Even simpler: one container web service with built-in load balancing, HTTPS and scaling. No cluster, tasks or load balancer to set up.' },
    ],
    numbers: [
      { label: 'Fargate task max', value: '16 vCPU, 120 GB memory' },
      { label: 'Fargate ephemeral storage', value: '20 GiB default, up to 200 GiB' },
      { label: 'Service scaling metrics', value: '3: CPU, memory, ALB requests per target' },
      { label: 'Fargate billing', value: 'vCPU + memory you request, per second, from image pull start to task end' },
      { label: 'EC2 launch type billing', value: 'you pay for the EC2 instances + EBS; no extra ECS charge' },
    ],
    tips: [
      'If the question says run containers without managing servers, pick ECS on Fargate.',
      'If each container needs different AWS permissions, pick a task role in the task definition.',
      'If Fargate tasks need shared persistent storage, pick EFS.',
      'If the question asks how to scale the EC2 launch type, pick a Cluster Capacity Provider, not just an ASG.',
      'If a file lands in S3 and needs serverless processing, pick an EventBridge rule that runs a Fargate task.',
      'If the question says queue-driven workers, pick ECS service scaling on SQS queue depth.',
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
      { scope: 'onprem', why: 'The same Kubernetes API that you may already run on premises or in another cloud' },
    ],
    oneLine:
      'Managed Kubernetes. AWS runs the control plane, and your pods run on EC2 nodes or on Fargate.',
    where:
      'The control plane is regional and managed by AWS. Nodes (EC2, often in an ASG) and pods sit in your VPC subnets across AZs. ' +
      'Pods are the EKS version of ECS tasks.',
    builtOn: {
      text: 'Each cluster gets its own control plane, run by AWS: at least 2 API servers and 3 etcd (cluster database) copies across 3 AZs. Your nodes or Fargate pods sit in your VPC. The nodes and pods reach the control plane through EKS network interfaces in your subnets.',
      parts: [{ name: 'AWS-run control plane' }, { name: 'EC2 nodes', serviceId: 'ec2' }, { name: 'Fargate', serviceId: 'ecs' }],
      diagrams: ['built-eks-control-plane'],
    },
    variants: [
      {
        title: 'Launch types / node types',
        rows: [
          { name: 'Managed node groups', pick: 'EC2 nodes that AWS creates and updates', note: 'Nodes run in an ASG. On-Demand and Spot' },
          { name: 'Self-managed nodes', pick: 'You need a custom AMI or full control', note: 'You create and register nodes. EKS Optimized AMI or your own. On-Demand and Spot' },
          { name: 'Fargate', pick: 'No nodes at all: serverless pods', note: 'No maintenance. EFS is the only persistent storage' },
          { name: 'EKS Auto Mode', pick: 'Let EKS manage the infrastructure', note: 'Adds a node when a pod does not fit' },
        ],
      },
      {
        title: 'IAM roles',
        rows: [
          { name: 'Node IAM role', pick: 'EC2 worker nodes join the cluster and pull images', note: 'Instance profile on the nodes. Every pod on the node can use the node role, so do not give app permissions here (that breaks least privilege)' },
          { name: 'Pod-level role', pick: 'Each app (pod) gets its own AWS permissions', note: 'Like the ECS task role. Two ways: IAM roles for service accounts (IRSA) or EKS Pod Identity' },
          { name: 'IAM roles for service accounts', short: 'IRSA', pick: 'Pod role, the classic way', note: 'Kubernetes service account mapped to an IAM role through the cluster\'s OIDC identity provider' },
          { name: 'EKS Pod Identity', pick: 'Pod role, the newer and simpler way', note: 'Uses the Pod Identity Agent add-on; no OIDC provider to set up per cluster' },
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
          { name: 'Amazon EBS', pick: 'Block disk for one pod, in one AZ', note: 'EBS CSI driver add-on. Not on Fargate' },
          { name: 'Amazon EFS', pick: 'Shared files across pods and AZs', note: 'The only option here that works with Fargate' },
          { name: 'FSx for Lustre', pick: 'High-performance computing, ML data' },
          { name: 'FSx for NetApp ONTAP', pick: 'NetApp features, multi-protocol files' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon ECS', serviceId: 'ecs', diff: 'AWS-native, with a simpler API. EKS uses the open-source Kubernetes API.' },
      { name: 'Amazon ECR', serviceId: 'ecr', diff: 'ECR stores images. EKS runs the images.' },
    ],
    tips: [
      'If the question says Kubernetes, pods, "cloud-agnostic" or "already use Kubernetes on premises", pick EKS.',
      'If EKS on Fargate needs persistent storage, pick EFS (the only choice).',
      'If the question says least node management, pick Fargate or managed node groups.',
      'Storage is defined with a StorageClass using a Container Storage Interface (CSI) driver.',
      'If each pod needs different AWS access with least privilege, pick IRSA (via OIDC) or EKS Pod Identity, not the node role.',
      'Kubernetes RBAC controls the Kubernetes API, not AWS services. For AWS access, use an IAM role.',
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
      'Stores and manages Docker container images, private or public. ECS, EKS and Lambda pull images from ECR.',
    where:
      'Regional. ECR stores the images in S3 behind the scenes. Access is controlled with IAM.',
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
      { name: 'Amazon ECS / EKS', serviceId: 'ecs', diff: 'ECS and EKS run containers. ECR only stores images.' },
    ],
    tips: [
      'If the question says "store Docker images" on AWS, pick ECR.',
      'If a service cannot pull an image, check the IAM permissions of the instance profile or the task execution role.',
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
      'Runs a container web app or API from source code or an image. App Runner builds, deploys, load balances, scales and adds HTTPS for you.',
    where:
      'Regional and fully managed. App Runner runs in an AWS-owned network. A VPC connector lets App Runner reach private resources in your VPC, such as RDS.',
    lookAlikes: [
      { name: 'Amazon ECS on Fargate', serviceId: 'ecs', diff: 'More control: tasks, services, your own load balancer and VPC. App Runner hides all of those parts.' },
      { name: 'AWS Lambda', serviceId: 'lambda', diff: 'Runs on events (S3, SQS, schedules) and scales to zero. S3 cannot call App Runner directly.' },
      { name: 'AWS Elastic Beanstalk', serviceId: 'elastic-beanstalk', diff: 'Beanstalk builds EC2 + ELB + ASG that you can see and change. App Runner has no servers for you to see.' },
    ],
    tips: [
      'If the question says container web app or API, least operations, no cluster or load balancer to set up, pick App Runner.',
      'If files must be processed when they land in S3, pick Lambda (or EventBridge running a Fargate task), not App Runner.',
      'App Runner keeps instances warm, so you pay while idle. So App Runner is not the cheapest for rare, spiky jobs.',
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
          { name: 'Zero spend budget', pick: 'Free-tier learners', note: 'Sends an email as soon as spend reaches $0.01' },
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
      { name: 'AWS Cost Explorer', serviceId: 'cost-explorer', diff: 'Cost Explorer analyzes and forecasts cost. Budgets alert you.' },
      { name: 'AWS Cost Anomaly Detection', serviceId: 'cost-anomaly', diff: 'Machine learning finds unusual spend, with no threshold to set. Budgets need your threshold.' },
      { name: 'CloudWatch billing alarm', serviceId: 'cloudwatch', diff: 'An alarm on the estimated charges metric only. Budgets also cover forecasts and usage.' },
      { name: 'AWS Pricing Calculator', serviceId: 'pricing-calculator', diff: 'Estimates cost before you build. No monitoring or alerts.' },
    ],
    numbers: [
      { label: 'Zero spend alert', value: 'at $0.01' },
      { label: 'Monthly template alerts', value: '85% actual, 100% actual, 100% forecasted' },
    ],
    tips: [
      'If the question says alert before you overspend, including forecast, pick AWS Budgets.',
      'If an IAM user cannot see billing, the root user must enable IAM access to billing information.',
      'The Bills page shows cost per service and per Region for one month.',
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
      'Charts and reports of your cost and usage over time. Cost Explorer also recommends Savings Plans and forecasts future spend.',
    where:
      'Account-wide (global), in the Billing and Cost Management console. Cost Explorer can show all accounts together.',
    variants: [
      {
        title: 'What you use it for',
        rows: [
          { name: 'Analyze', pick: 'Find costly services or instance types', note: 'Monthly, hourly or resource-level views. Ask: is each resource right-sized?' },
          { name: 'Savings Plan recommendations', pick: 'Choose the best Savings Plan', note: 'Shows the estimated monthly spend after the plan' },
          { name: 'Forecast', pick: 'Estimate future cost from past usage', note: '80% prediction interval. Needs about one billing cycle of data' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Budgets', serviceId: 'budgets', diff: 'Alerts on thresholds. Cost Explorer is for looking and forecasting.' },
      { name: 'AWS Cost and Usage Report', serviceId: 'cur', diff: 'Raw, line-by-line data files in S3. Cost Explorer gives the ready-made charts.' },
      { name: 'AWS Compute Optimizer', serviceId: 'compute-optimizer', diff: 'Right-sizing advice per resource.' },
    ],
    numbers: [
      { label: 'Granularity', value: 'monthly, hourly, resource level' },
      { label: 'Forecast range', value: 'up to 18 months (as taught)' },
      { label: 'Forecast confidence', value: '80% prediction interval' },
    ],
    tips: [
      'If the question says analyze past cost, choose a Savings Plan or forecast spend, pick Cost Explorer.',
      'Cost Explorer is the billing tool most likely to show up on the exam.',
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
      'Machine learning watches your cost and usage and alerts on unusual spend. You set no budget threshold.',
    where:
      'Account-wide (global), in the Billing and Cost Management console. Cost Anomaly Detection learns your own past spend pattern.',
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
          { name: 'Alert subscription', pick: 'Who gets told, how often, above what impact', note: 'The threshold is a dollar amount or a percentage impact' },
        ],
      },
      {
        title: 'Alerts',
        rows: [
          { name: 'Individual alerts', pick: 'Know at once', note: 'Sent via SNS' },
          { name: 'Daily / weekly summary', pick: 'Less noise', note: 'Sent via email' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Budgets', serviceId: 'budgets', diff: 'You set the threshold. Anomaly Detection learns what is normal.' },
      { name: 'AWS Pricing Calculator', serviceId: 'pricing-calculator', diff: 'Estimates cost before you build. Watches nothing, sends no alerts.' },
    ],
    tips: [
      'If the question says unusual spend, no thresholds, machine learning, root cause, pick Cost Anomaly Detection.',
      'Setup has two parts: a cost monitor (what to watch) and an alert subscription (who gets told, $ or % threshold). Summaries go by email; individual alerts go by SNS.',
      'Cost Anomaly Detection finds one-time spikes and slow continuous increases.',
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
      'Account-wide, in the Billing and Cost Management console. You opt in. If you turn the hub on in the management account, you see the whole organization. The hub is free. ' +
      'The hub groups advice from Compute Optimizer and other sources, and shows the estimated savings.',
    lookAlikes: [
      { name: 'AWS Compute Optimizer', serviceId: 'compute-optimizer', diff: 'Right-sizing only, per resource. Gives no purchase-option (RI / Savings Plan) advice.' },
      { name: 'AWS Trusted Advisor', serviceId: 'trusted-advisor', diff: 'Best-practice checks in five areas (cost, security, limits...). Not only cost.' },
      { name: 'AWS Cost Explorer', serviceId: 'cost-explorer', diff: 'Charts and forecasts of past spend.' },
    ],
    tips: [
      'If the question says one place for all cost advice across accounts and Regions (idle, rightsizing, Savings Plans, RIs), pick Cost Optimization Hub.',
      'If the question asks which idle or low-use EC2 to stop and which instance type to move to, pick Cost Optimization Hub + Compute Optimizer.',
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
      'A free web tool (calculator.aws), and you need no AWS account. There is also a version in the Billing console that can use your own usage and discounts.',
    lookAlikes: [
      { name: 'AWS Budgets', serviceId: 'budgets', diff: 'Alerts on real or forecast spend. The calculator watches nothing.' },
      { name: 'AWS Cost Explorer', serviceId: 'cost-explorer', diff: 'Looks at what you already spent and forecasts from that spend.' },
    ],
    tips: [
      'If the question says estimate cost before you build, or for a proposal, pick Pricing Calculator.',
      'If the question says monitor spend or alert on spend, do not pick the calculator. Pick Budgets or Cost Anomaly Detection.',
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
      'Not a service: an AWS Solution that you deploy with CloudFormation into a region of your account. ' +
      'The solution works across accounts and regions.',
    variants: [
      {
        title: 'What it can start / stop',
        rows: [
          { name: 'EC2 instances', pick: 'Dev / test servers idle at night' },
          { name: 'EC2 Auto Scaling groups', pick: 'Whole groups on a schedule' },
          { name: 'RDS instances', pick: 'Databases idle outside work hours', note: 'The parameters also mention RDS clusters, Neptune, DocumentDB' },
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
      'If the question says stop/start EC2 and RDS on a schedule to save money, pick Instance Scheduler on AWS.',
      'Instance Scheduler is built from CloudFormation + DynamoDB (schedules) + Lambda (start/stop). The scheduler picks resources by tag.',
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
      'Account-wide (a global billing feature). The report files land in an S3 bucket you choose. ' +
      'You now set CUR up through AWS Data Exports (CUR 2.0).',
    lookAlikes: [
      { name: 'AWS Cost Explorer', serviceId: 'cost-explorer', diff: 'Ready-made charts. CUR is the raw data for your own analysis.' },
    ],
    tips: [
      'If the question says most granular billing data, queried with SQL, pick CUR in S3 + Athena (or QuickSight / Redshift).',
      'Add cost allocation tags to split the report by project or team.',
    ],
    links: [
      { to: 's3', kind: 'stores', label: 'report files' },
      { to: 'athena', kind: 'uses', label: 'query with' },
    ],
  },
];
