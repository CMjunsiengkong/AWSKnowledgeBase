import type { Service } from '../../types';

export const ec2: Service = {
  id: 'ec2',
  name: 'Amazon Elastic Compute Cloud',
  short: 'EC2',
  icon: 'Arch_Amazon-EC2',
  job: 'compute',
  home: 'subnet-private',
  status: 'full',
  notes: 'EC2',
  aliases: ['instance', 'virtual machine', 'vm', 'spot fleet', 'ami', 'security group', 'elastic ip'],
  touches: [
    { scope: 'subnet-public', why: 'Bastion hosts, NAT instances and public web servers sit in a public subnet' },
  ],
  oneLine: 'Rent virtual machines ("instances"). You pick CPU, RAM, disk, network card and OS, and pay per second.',
  where:
    'Each instance runs in one subnet, so in one AZ. Its security group belongs to one VPC in one region. ' +
    'AMIs are per region (copy one to use it in another region). The ENI and any instance store disk stay in the instance\'s AZ.',
  builtOn: {
    text: 'Many instance types run on the AWS Nitro System. Nitro cards handle networking, local NVMe disks, monitoring and security. A light Nitro hypervisor hands out CPU and memory, so speed is close to bare metal.',
    parts: [{ name: 'Nitro cards' }, { name: 'Nitro security chip' }, { name: 'Nitro hypervisor' }],
  },
  variants: [
    {
      title: 'How you pay (purchasing options)',
      rows: [
        { name: 'On-Demand', pick: 'Short, unpredictable work that must not be stopped', note: 'No commitment, highest price, billed per second (60 s minimum)' },
        { name: 'Reserved Instance (Standard)', short: 'RI', pick: 'Steady work for 1 or 3 years, e.g. a database', note: 'Up to 72% off. Fixed type, region, OS. Zonal RI also reserves capacity in one AZ. Can resell in RI Marketplace' },
        { name: 'Convertible Reserved Instance', pick: 'Steady work, but you may change instance type later', note: 'Up to 66% off. Can change family, OS, scope, tenancy' },
        { name: 'Savings Plan', pick: 'Commit to a $/hour spend, keep flexibility', note: 'About the same discount as RI. EC2 Instance Savings Plan locks family + region; size, OS, tenancy free. Extra usage billed On-Demand' },
        { name: 'Spot Instance', pick: 'Batch jobs, data analysis, anything that can be stopped and retried', note: 'Up to 90% off. AWS can take it back with a 2-minute warning. Not for databases or critical jobs' },
        { name: 'Dedicated Host', pick: 'Bring-your-own licence per socket/core, or strict compliance', note: 'A whole physical server for you. Most expensive. You see sockets and cores' },
        { name: 'Dedicated Instance', pick: 'No other customer may share your hardware', note: 'Hardware may be shared with your own other instances. No control of placement' },
        { name: 'On-Demand Capacity Reservation', pick: 'Must be sure capacity exists in one AZ', note: 'No discount, no term. You pay On-Demand price whether you use it or not. Add RI/Savings Plan for a discount' },
      ],
    },
    {
      title: 'Spot: request types and Spot Fleet',
      rows: [
        { name: 'One-time Spot request', pick: 'Run once, done', note: 'Request closes after the instance launches' },
        { name: 'Persistent Spot request', pick: 'Keep a number of Spot instances running', note: 'Relaunches after interruption. To stop for good: cancel the request first, then terminate the instances' },
        { name: 'Spot Fleet', pick: 'Hit a target capacity across many instance types / AZs', note: 'Mix of Spot (+ optional On-Demand) from several "launch pools"' },
        { name: 'Fleet strategy: priceCapacityOptimized', pick: 'Most workloads (AWS default advice)', note: 'Pools with most spare capacity first, then lowest price' },
        { name: 'Fleet strategy: capacityOptimized', pick: 'Fewest interruptions', note: 'Pool with the most spare capacity' },
        { name: 'Fleet strategy: lowestPrice', pick: 'Short jobs, cost first', note: 'Cheapest pool' },
        { name: 'Fleet strategy: diversified', pick: 'Long jobs, availability first', note: 'Spread across all pools' },
      ],
    },
    {
      title: 'Instance families',
      rows: [
        { name: 'General purpose', short: 'T, M', pick: 'Balanced: web servers, code repositories' },
        { name: 'Compute optimized', short: 'C', pick: 'Batch, media transcoding, HPC, game servers, ML inference' },
        { name: 'Memory optimized', short: 'R, X, z', pick: 'In-memory databases, caches, real-time big data' },
        { name: 'Storage optimized', short: 'I, D, H', pick: 'High local disk I/O: OLTP, NoSQL, data warehouse' },
        { name: 'Accelerated computing', short: 'P, G, Inf, Trn', pick: 'GPU / ML chips: training, graphics' },
      ],
    },
    {
      title: 'Placement groups',
      rows: [
        { name: 'Cluster', pick: 'Lowest latency, highest throughput between instances (HPC, big data)', note: 'Same rack, one AZ. Up to 10 Gbps per flow (TCP) between instances. Can span peered VPCs in the same Region. If the AZ fails, all fail' },
        { name: 'Spread', pick: 'A few critical instances that must not fail together', note: 'Each on different hardware. Max 7 running instances per AZ per group. Can span AZs' },
        { name: 'Partition', pick: 'Big distributed systems: HDFS, HBase, Cassandra, Kafka', note: 'Groups of instances on separate racks. Up to 7 partitions per AZ, hundreds of instances' },
      ],
    },
    {
      title: 'Network cards: ENI vs ENA vs EFA',
      rows: [
        { name: 'Elastic Network Interface', short: 'ENI', pick: 'Every instance has one. Add a second one to move an IP for failover', note: 'A virtual network card in one AZ. Holds private IPs, Elastic IP, security groups, MAC address' },
        { name: 'Elastic Network Adapter', short: 'ENA', pick: 'You need high bandwidth and low latency ("enhanced networking")', note: 'The driver/hardware behind fast ENIs. On by default for current-generation instances' },
        { name: 'Elastic Fabric Adapter', short: 'EFA', pick: 'HPC or ML training where instances talk constantly (MPI, NCCL)', note: 'ENA plus "OS-bypass": apps talk to the card directly. Linux. Works inside one subnet' },
      ],
    },
    {
      title: 'Disks for an instance',
      rows: [
        { name: 'EBS volume', pick: 'Normal disk. Data survives stop/start', note: 'Network drive, locked to one AZ' },
        { name: 'Instance store', pick: 'Cache, buffer, scratch data needing very high I/O', note: 'Physical disk on the host. Data lost on stop, terminate or hardware failure' },
        { name: 'EFS', pick: 'Many instances, across AZs, share the same files', note: 'Network file system (NFS), Linux only' },
      ],
    },
    {
      title: 'Stop, hibernate, terminate',
      rows: [
        { name: 'Stop', pick: 'Pause and stop paying for compute', note: 'EBS data kept. RAM lost. Public IPv4 may change on start' },
        { name: 'Hibernate', pick: 'Resume fast with apps still in memory', note: 'RAM saved to the encrypted EBS root volume. RAM < 150 GB, not bare metal, must enable at launch' },
        { name: 'Terminate', pick: 'Delete the instance', note: 'Root EBS volume deleted by default. ENIs made with the instance are deleted' },
      ],
    },
  ],
  lookAlikes: [
    { name: 'AWS Lambda', serviceId: 'lambda', diff: 'Runs a function, not a server. No OS to manage. Max 15 minutes per run.' },
    { name: 'Amazon EC2 Auto Scaling', serviceId: 'asg', diff: 'Not compute itself: it adds and removes EC2 instances for you.' },
    { name: 'Elastic Beanstalk', diff: 'Builds the EC2 + ELB + ASG setup for you from your code.' },
    { name: 'Amazon ECS on Fargate', diff: 'Runs containers without you managing any EC2 instance.' },
  ],
  numbers: [
    { label: 'Spot discount', value: 'up to 90%, 2-minute warning' },
    { label: 'Reserved discount', value: 'Standard up to 72%, Convertible up to 66%' },
    { label: 'Spread placement', value: 'max 7 running instances per AZ per group' },
    { label: 'Partition placement', value: 'up to 7 partitions per AZ' },
    { label: 'Hibernate', value: 'RAM under 150 GB, encrypted EBS root' },
    { label: 'Elastic IPs', value: '5 per region by default (can raise)' },
    { label: 'Billing', value: 'per second, 60-second minimum' },
    { label: 'User data', value: 'runs once, at first boot, as root (can set it to run every boot)' },
    { label: 'Cluster placement', value: 'up to 10 Gbps per flow between instances' },
    { label: 'Placement groups', value: 'free' },
  ],
  tips: [
    'Timeout = security group blocks it. "Connection refused" = the app (traffic got through).',
    'Give EC2 access to AWS with an IAM role, never access keys on the instance.',
    'Spot for resilient batch. Dedicated Host for per-core licences. Capacity Reservation = capacity, not a discount.',
    'Low latency between instances = Cluster. Isolate a few critical instances = Spread. Kafka/Cassandra/HDFS = Partition.',
    'Very fast local disk that can be lost = instance store.',
    'Port 22 = SSH (Linux), 3389 = RDP (Windows).',
    'User data = shell script or cloud-init directives. To change it, stop the instance first (you can only view it while running).',
    'RI term ends = no auto-renew; usage falls back to On-Demand price. Buy a new one (or queue the purchase) in time.',
  ],
  diagrams: ['ec2-sg-tiers', 'ec2-eni-failover', 'ec2-placement'],
  links: [
    { to: 'ebs', kind: 'stores', label: 'disk' },
    { to: 'efs', kind: 'stores', label: 'shared files' },
    { to: 'iam', kind: 'uses', label: 'IAM role' },
    { to: 'cloudwatch', kind: 'sends', label: 'metrics' },
  ],
};
