// The look-alikes page: groups of things the exam likes to mix up.
// Each row says what it is and the exam words that point to it.

export interface CompareItem {
  name: string;
  serviceId?: string; // click opens this panel
  variant?: string; // ...and highlights this row
  what: string;
  pick: string; // exam hint words
}

export interface CompareGroup {
  id: string;
  title: string;
  area: string; // for the filter chips
  rule?: string; // one-line way to remember
  items: CompareItem[];
}

export const COMPARE: CompareGroup[] = [
  // ---------------- Compute ----------------
  {
    id: 'eni-ena-efa', area: 'Compute', title: 'ENI vs ENA vs EFA',
    rule: 'An ENI is a network card. An ENA is a faster network card. An EFA is a network card for HPC that skips the OS.',
    items: [
      { name: 'ENI', serviceId: 'ec2', variant: 'Elastic Network Interface', what: 'Virtual network card with a private IP, MAC address and security groups. An ENI lives in one AZ', pick: 'Move an IP to a standby instance; two networks on one instance' },
      { name: 'ENA', serviceId: 'ec2', variant: 'Elastic Network Adapter', what: 'Enhanced networking driver, up to 100+ Gbps, low latency', pick: '"Higher bandwidth, lower latency, higher PPS" for normal apps' },
      { name: 'EFA', serviceId: 'ec2', variant: 'Elastic Fabric Adapter', what: 'ENA + OS-bypass for MPI. Linux only', pick: 'HPC, tightly coupled, MPI, ML training across nodes' },
      { name: 'Elastic IP', what: 'Fixed public IPv4 you own until you release it', pick: 'Fixed public IP that you can remap after a failure' },
    ],
  },
  {
    id: 'ec2-pay', area: 'Compute', title: 'EC2: how you pay',
    rule: 'For steady use, pick Reserved Instances or a Savings Plan. If the work can be stopped, pick Spot. If licenses or compliance are per server, pick a Dedicated Host.',
    items: [
      { name: 'On-Demand', serviceId: 'ec2', variant: 'On-Demand', what: 'Pay per second, no promise', pick: 'Short, unpredictable, cannot be stopped' },
      { name: 'Reserved Instance', serviceId: 'ec2', variant: 'Reserved Instance (Standard)', what: '1 or 3 years, one instance type, up to ~72% off', pick: 'Steady workload, e.g. a database running all year' },
      { name: 'Savings Plan', serviceId: 'ec2', variant: 'Savings Plan', what: 'Promise $/hour for 1 or 3 years; any size or family (Compute SP)', pick: 'Steady spend, but instance types may change; also covers Fargate, Lambda' },
      { name: 'Spot Instance', serviceId: 'ec2', variant: 'Spot Instance', what: 'Spare capacity, up to 90% off, 2-minute warning before AWS takes the instance back', pick: 'Batch work that can be stopped, flexible, cheapest' },
      { name: 'Dedicated Host', serviceId: 'ec2', variant: 'Dedicated Host', what: 'A whole physical server you see (sockets, cores)', pick: 'BYOL per socket/core, strict compliance' },
      { name: 'Dedicated Instance', serviceId: 'ec2', variant: 'Dedicated Instance', what: 'Your instances on hardware no other account uses; no control of the host', pick: 'Hardware not shared, but no license needs' },
      { name: 'Capacity Reservation', serviceId: 'ec2', variant: 'On-Demand Capacity Reservation', what: 'Holds capacity in one AZ, any length, no discount by itself', pick: '"Must have capacity" for a short event' },
    ],
  },
  {
    id: 'spot', area: 'Compute', title: 'Spot Instance vs Spot Fleet vs EC2 Fleet',
    items: [
      { name: 'Spot request', serviceId: 'ec2', variant: 'One-time Spot request', what: 'Ask for Spot instances of one kind', pick: 'Simple, cheap batch' },
      { name: 'Spot Fleet', serviceId: 'ec2', variant: 'Spot Fleet', what: 'Many Spot (+ optional On-Demand) across types and AZs, to a target capacity', pick: 'Cheapest capacity; choose strategy lowestPrice / capacityOptimized' },
      { name: 'EC2 Fleet', serviceId: 'ec2', what: 'Like Spot Fleet, but one API for On-Demand + RI + Spot together', pick: 'Mix of purchase options in one request' },
    ],
  },
  {
    id: 'placement', area: 'Compute', title: 'Placement groups',
    rule: 'Cluster puts instances close together (fast). Spread puts instances apart (safe). Partition puts groups of instances on separate racks (big data).',
    items: [
      { name: 'Cluster', serviceId: 'ec2', variant: 'Cluster', what: 'All instances close together in one AZ', pick: 'Lowest latency, 10+ Gbps, HPC. Risk: if the AZ fails, all the instances fail' },
      { name: 'Spread', serviceId: 'ec2', variant: 'Spread', what: 'Each instance on its own rack. Max 7 per AZ', pick: 'Few critical instances that must not fail together' },
      { name: 'Partition', serviceId: 'ec2', variant: 'Partition', what: 'Groups of instances on separate racks, up to 7 partitions per AZ, 100s of instances', pick: 'Hadoop, Cassandra, Kafka (rack-aware)' },
    ],
  },
  {
    id: 'serverless-compute', area: 'Compute', title: 'Where to run code',
    rule: 'As you go down the list, you manage less, but you also get less control.',
    items: [
      { name: 'EC2', serviceId: 'ec2', what: 'A virtual server you manage', pick: 'Full OS control, any software, long running' },
      { name: 'Elastic Beanstalk', serviceId: 'elastic-beanstalk', what: 'Upload code; Beanstalk builds EC2 + ELB + ASG for you', pick: 'Web app, least ops, still on EC2' },
      { name: 'ECS on EC2', serviceId: 'ecs', variant: 'EC2 launch type', what: 'AWS containers on EC2 hosts you manage', pick: 'Containers, when you need host control or cheaper reserved hosts' },
      { name: 'ECS on Fargate', serviceId: 'ecs', variant: 'Fargate launch type', what: 'Containers, no servers to manage', pick: 'Containers, "no servers to manage"' },
      { name: 'EKS', serviceId: 'eks', what: 'Managed Kubernetes', pick: '"Kubernetes", moving from on-prem K8s, open source' },
      { name: 'Lambda', serviceId: 'lambda', what: 'Functions run on events, max 15 minutes', pick: 'Short, event driven, pay per call' },
      { name: 'Batch', serviceId: 'batch', what: 'Queues jobs and runs the jobs on EC2/Spot/Fargate', pick: 'Batch jobs over 15 minutes, Docker images' },
    ],
  },
  {
    id: 'scaling', area: 'Compute', title: 'Auto Scaling look-alikes',
    items: [
      { name: 'EC2 Auto Scaling', serviceId: 'asg', what: 'Adds or removes EC2 in a group', pick: 'EC2 fleet behind a load balancer' },
      { name: 'Application Auto Scaling', serviceId: 'aws-auto-scaling', what: 'Scales other things: ECS tasks, DynamoDB, Aurora replicas, Lambda concurrency', pick: 'Scale something that is not EC2' },
      { name: 'AWS Auto Scaling (plans)', serviceId: 'aws-auto-scaling', what: 'One place to set scaling for many resources of an app', pick: 'Scale a whole app from one console' },
    ],
  },

  // ---------------- Network ----------------
  {
    id: 'elb', area: 'Network', title: 'ALB vs NLB vs GWLB vs CLB',
    rule: 'For HTTP routing rules, pick ALB. For a fixed IP, extreme speed or TCP/UDP, pick NLB. For firewalls in the traffic path, pick GWLB.',
    items: [
      { name: 'ALB', serviceId: 'elb', variant: 'Application Load Balancer', what: 'Layer 7: HTTP/HTTPS/gRPC. Routes by path, host, header', pick: 'Microservices, /api vs /images, containers, Lambda target' },
      { name: 'NLB', serviceId: 'elb', variant: 'Network Load Balancer', what: 'Layer 4: TCP/UDP/TLS, millions of requests/s, one static IP per AZ', pick: 'Static IP / Elastic IP, very low latency, non-HTTP' },
      { name: 'GWLB', serviceId: 'elb', variant: 'Gateway Load Balancer', what: 'Layer 3: sends all traffic through 3rd-party appliances (GENEVE)', pick: 'Firewall / IDS / deep packet inspection fleet' },
      { name: 'CLB', serviceId: 'elb', variant: 'Classic Load Balancer', what: 'Old generation, retired', pick: 'Never the answer for a new design' },
    ],
  },
  {
    id: 'fast-global', area: 'Network', title: 'Make it fast for users far away',
    rule: 'To cache files, pick CloudFront. If the traffic is not cacheable or not HTTP, or you need fixed IPs, pick Global Accelerator.',
    items: [
      { name: 'CloudFront', serviceId: 'cloudfront', what: 'CDN: caches content at 750+ edge locations', pick: 'Static or dynamic HTTP content, caching, S3 origin, geo-block' },
      { name: 'Global Accelerator', serviceId: 'global-accelerator', what: '2 anycast IPs; traffic enters the AWS network at the nearest edge', pick: 'TCP/UDP, gaming, VoIP, fixed IPs, fast regional failover' },
      { name: 'Route 53 latency routing', serviceId: 'route53', variant: 'Latency', what: 'DNS answers with the region that is fastest for the user', pick: 'Several regions; send each user to the closest region. DNS TTL applies' },
      { name: 'S3 Transfer Acceleration', serviceId: 's3', variant: 'Transfer Acceleration', what: 'Upload to the nearest edge, then AWS network to the bucket', pick: 'Uploads to S3 from far away' },
    ],
  },
  {
    id: 'connect-vpc', area: 'Network', title: 'Ways to connect networks',
    rule: 'For two VPCs, pick peering. For many VPCs plus on-prem, pick Transit Gateway. To share one service only, pick PrivateLink.',
    items: [
      { name: 'VPC peering', serviceId: 'vpc', variant: 'VPC peering', what: 'Private link between 2 VPCs. Not transitive; CIDRs must not overlap', pick: 'Few VPCs, cheap, simple' },
      { name: 'Transit Gateway', serviceId: 'transit-gateway', what: 'Hub that joins thousands of VPCs, VPNs, Direct Connect. Transitive', pick: 'Hub and spoke, many VPCs, IP multicast, ECMP over VPN' },
      { name: 'PrivateLink', serviceId: 'privatelink', what: 'Expose one service (behind an NLB) to other VPCs, one way', pick: 'SaaS to 1000s of customer VPCs, overlapping CIDRs' },
      { name: 'Site-to-Site VPN', serviceId: 'site-to-site-vpn', what: 'IPsec tunnels over the internet. Up in minutes', pick: 'Quick, cheap, encrypted, backup for Direct Connect' },
      { name: 'Direct Connect', serviceId: 'direct-connect', what: 'Private fiber from your data center. Weeks to set up. Not encrypted by itself', pick: 'Steady bandwidth, lower cost per GB, consistent latency' },
      { name: 'Client VPN', serviceId: 'client-vpn', what: 'Laptops connect into a VPC with OpenVPN', pick: 'Remote workers, one person at a time' },
    ],
  },
  {
    id: 'endpoints', area: 'Network', title: 'Gateway endpoint vs Interface endpoint',
    rule: 'To reach S3 or DynamoDB from inside the VPC, pick a gateway endpoint (free). To reach S3 or DynamoDB from on-prem or another region, pick an interface endpoint.',
    items: [
      { name: 'Gateway endpoint', serviceId: 'vpc', variant: 'Gateway endpoint', what: 'A route-table target for S3 and DynamoDB only. Free', pick: 'Private subnet to S3/DynamoDB, cut NAT cost' },
      { name: 'Interface endpoint', serviceId: 'vpc', variant: 'Interface endpoint (PrivateLink)', what: 'An ENI with a private IP for almost any AWS service. Paid per hour + GB', pick: 'Reach AWS APIs privately; also from on-prem via VPN/DX' },
    ],
  },
  {
    id: 'nat', area: 'Network', title: 'Internet gateway vs NAT gateway vs egress-only',
    rule: 'A NAT gateway is managed, but has no security group and no port forwarding. If you need a security group or port forwarding, pick a NAT instance.',
    items: [
      { name: 'Internet gateway', serviceId: 'vpc', variant: 'Internet gateway', what: 'Two-way internet for public subnets', pick: 'Public web servers' },
      { name: 'NAT gateway', serviceId: 'vpc', variant: 'NAT gateway', what: 'Instances in a private subnet go out to the internet; nothing comes in. One NAT gateway per AZ for HA', pick: 'Private instances need patches / outbound calls (IPv4)' },
      { name: 'NAT instance', serviceId: 'vpc', variant: 'NAT instance', what: 'Old do-it-yourself NAT on EC2. You must turn off the source/dest check. You handle HA and scaling', pick: 'The only NAT option that takes a security group, does port forwarding, or doubles as a bastion host' },
      { name: 'Egress-only internet gateway', serviceId: 'vpc', variant: 'Egress-only internet gateway', what: 'Outbound-only for IPv6', pick: 'IPv6 instances must not be reached from outside' },
    ],
  },
  {
    id: 'firewalls', area: 'Network', title: 'Firewalls and filters',
    rule: 'To filter at the instance, pick a security group. At the subnet, pick a network ACL. For HTTP attacks, pick WAF. For DDoS, pick Shield. For the whole VPC, pick Network Firewall.',
    items: [
      { name: 'Security group', serviceId: 'vpc', variant: 'Security group', what: 'On the ENI. Allow rules only. Stateful (return traffic is allowed)', pick: 'Allow app tier only from the web tier SG' },
      { name: 'Network ACL', serviceId: 'vpc', variant: 'Network ACL', what: 'On the subnet. Allow and deny, numbered rules. Stateless', pick: 'Block one bad IP; remember ephemeral ports' },
      { name: 'WAF', serviceId: 'waf', what: 'Layer 7 rules on CloudFront, ALB, API Gateway, AppSync, Cognito', pick: 'SQL injection, XSS, rate limit, geo-block, bad bots' },
      { name: 'Shield', serviceId: 'shield', what: 'DDoS protection. Standard is free; Advanced is paid, with a response team', pick: 'DDoS, cost protection for scaling during an attack' },
      { name: 'Network Firewall', serviceId: 'network-firewall', what: 'Managed firewall for the whole VPC, layer 3-7, IDS/IPS', pick: 'Inspect all VPC traffic, domain filtering' },
      { name: 'Firewall Manager', serviceId: 'firewall-manager', what: 'Pushes WAF / Shield / SG / Network Firewall rules to all accounts', pick: 'Same rules across an AWS Organization' },
    ],
  },
  {
    id: 'r53-routing', area: 'Network', title: 'Route 53 routing policies',
    items: [
      { name: 'Simple', serviceId: 'route53', variant: 'Simple', what: 'One record, can return many IPs (the client picks one IP at random)', pick: 'One resource, no health check' },
      { name: 'Weighted', serviceId: 'route53', variant: 'Weighted', what: 'Split by % weights', pick: 'Canary / blue-green, A/B tests' },
      { name: 'Latency', serviceId: 'route53', variant: 'Latency', what: 'Region with the lowest latency for the user', pick: 'Global users, best speed' },
      { name: 'Failover', serviceId: 'route53', variant: 'Failover', what: 'Primary, and secondary when the primary health check fails', pick: 'Active-passive DR' },
      { name: 'Geolocation', serviceId: 'route53', variant: 'Geolocation', what: 'By the user country / continent', pick: 'Laws, language, content rights per country' },
      { name: 'Geoproximity', serviceId: 'route53', variant: 'Geoproximity', what: 'By distance, with a bias to grow or shrink a region', pick: 'Shift traffic between regions on purpose' },
      { name: 'IP-based', serviceId: 'route53', variant: 'IP-based', what: 'By the client IP range (CIDR)', pick: 'Route a known ISP to a known endpoint' },
      { name: 'Multi-value', serviceId: 'route53', variant: 'Multi-value', what: 'Returns up to 8 healthy records', pick: 'Client-side spread with health checks; not a load balancer' },
    ],
  },

  {
    id: 'blue-green', area: 'Network', title: 'Blue/green: how to shift traffic',
    rule: 'DNS answers get cached, so Route 53 shifts traffic slowly. ALB weights and the Global Accelerator traffic dial shift traffic in seconds.',
    items: [
      { name: 'Route 53 weighted records', serviceId: 'route53', variant: 'Weighted', what: 'DNS answers split by weight between two endpoints', pick: 'Simple, multi-Region; but clients and resolvers cache DNS (TTL), so the shift is slow' },
      { name: 'ALB weighted target groups', serviceId: 'elb', variant: 'Weighted target groups', what: 'One listener rule sends e.g. 90% to blue, 10% to green target group', pick: 'Instant shift, no DNS caching; one Region only' },
      { name: 'Global Accelerator', serviceId: 'global-accelerator', what: 'Traffic dial per Region and weight per endpoint behind 2 static IPs', pick: 'Instant shift across Regions, no DNS caching' },
      { name: 'CodeDeploy', serviceId: 'codedeploy', what: 'Deploys the new version with a blue/green deployment type', pick: 'Automate the release; CodeDeploy uses an ALB or Lambda alias to move the traffic' },
    ],
  },
  // ---------------- Storage ----------------
  {
    id: 'storage-kinds', area: 'Storage', title: 'Block vs file vs object',
    rule: 'For a disk for one instance, pick EBS. For a shared Linux folder, pick EFS. For Windows, Lustre or NetApp, pick FSx. For anything over HTTPS, pick S3.',
    items: [
      { name: 'EBS', serviceId: 'ebs', what: 'Network disk for one EC2 in one AZ (Multi-Attach for io1/io2 only)', pick: 'Boot disk, database disk, survives stop' },
      { name: 'Instance store', serviceId: 'ec2', variant: 'Instance store', what: 'Disk physically on the host. Data is lost when the instance stops', pick: 'Highest IOPS, cache, temp data' },
      { name: 'EFS', serviceId: 'efs', what: 'Shared NFS for many Linux instances across AZs', pick: 'Shared content, Linux, storage grows on its own' },
      { name: 'FSx', serviceId: 'fsx', what: 'Managed Windows / Lustre / ONTAP / OpenZFS file systems', pick: 'SMB, Active Directory, HPC, NetApp' },
      { name: 'S3', serviceId: 's3', what: 'Object store over HTTPS, unlimited', pick: 'Files, backups, static site, data lake' },
    ],
  },
  {
    id: 'fsx', area: 'Storage', title: 'FSx: which one',
    items: [
      { name: 'FSx for Windows File Server', serviceId: 'fsx', variant: 'FSx for Windows File Server', what: 'SMB + NTFS + Active Directory, Multi-AZ option', pick: 'Windows shares, DFS' },
      { name: 'FSx for Lustre', serviceId: 'fsx', variant: 'FSx for Lustre', what: 'Very fast parallel file system, links to S3', pick: 'HPC, ML training, video rendering' },
      { name: 'FSx for NetApp ONTAP', serviceId: 'fsx', variant: 'FSx for NetApp ONTAP', what: 'NFS + SMB + iSCSI, snapshots, clones', pick: 'Move NetApp from on-prem, many protocols' },
      { name: 'FSx for OpenZFS', serviceId: 'fsx', variant: 'FSx for OpenZFS', what: 'NFS on ZFS, snapshots, clones', pick: 'Move ZFS from on-prem' },
    ],
  },
  {
    id: 'ebs-types', area: 'Storage', title: 'EBS volume types',
    rule: 'Pick SSD for IOPS (gp3 is the default, io2 is for the biggest databases). Pick HDD for throughput (st1 for big data, sc1 for cold data). An HDD volume cannot be a boot volume.',
    items: [
      { name: 'gp3', serviceId: 'ebs', variant: 'General Purpose SSD gp3', what: 'SSD, 3,000 IOPS base; set IOPS and throughput separately', pick: 'Default, most workloads' },
      { name: 'gp2', serviceId: 'ebs', variant: 'General Purpose SSD gp2', what: 'SSD, IOPS grow with size (3 per GB)', pick: 'Older default' },
      { name: 'io1 / io2', serviceId: 'ebs', variant: 'Provisioned IOPS SSD io2 Block Express', what: 'SSD, set IOPS up to 256,000, Multi-Attach', pick: 'Big databases, > 16,000 IOPS' },
      { name: 'st1', serviceId: 'ebs', variant: 'Throughput Optimized HDD', what: 'HDD for big sequential reads', pick: 'Big data, logs, data warehouse' },
      { name: 'sc1', serviceId: 'ebs', variant: 'Cold HDD', what: 'Cheapest HDD', pick: 'Rarely read data, lowest cost' },
    ],
  },
  {
    id: 'hybrid-storage', area: 'Storage', title: 'Moving or bridging data from on-prem',
    rule: 'If on-prem apps keep using the data, pick Storage Gateway. To copy the data once or on a schedule, pick DataSync. If there is no usable network, pick Snow.',
    items: [
      { name: 'Storage Gateway: S3 File', serviceId: 'storage-gateway', variant: 'S3 File Gateway', what: 'NFS/SMB share on-prem, files saved as S3 objects, local cache', pick: 'On-prem apps write files that land in S3' },
      { name: 'Storage Gateway: Volume', serviceId: 'storage-gateway', variant: 'Volume Gateway: cached volumes', what: 'iSCSI disks backed by S3 + EBS snapshots', pick: 'On-prem block storage with cloud backup' },
      { name: 'Storage Gateway: Tape', serviceId: 'storage-gateway', variant: 'Tape Gateway', what: 'Virtual tape library to S3 / Glacier', pick: 'Keep tape backup software, drop tapes' },
      { name: 'DataSync', serviceId: 'datasync', what: 'Agent copies NFS/SMB/HDFS/S3 to S3/EFS/FSx, keeps metadata, runs on a schedule', pick: 'Online migration or regular sync' },
      { name: 'Snow Family', serviceId: 'snow', what: 'Physical device shipped to you', pick: 'TBs-PBs, slow or no network, edge compute' },
      { name: 'Transfer Family', serviceId: 'transfer-family', what: 'Managed SFTP / FTPS / FTP into S3 or EFS', pick: 'Partners keep using SFTP' },
    ],
  },

  {
    id: 's3-as-files', area: 'Storage', title: 'Reaching S3 like a file system',
    rule: 'S3 stores objects, not files. If you need a real shared file system, use EFS or FSx, not a mount on S3.',
    items: [
      { name: 'Mountpoint for Amazon S3', serviceId: 's3', what: 'Free Linux client that mounts a bucket as folders', pick: 'Big sequential reads on Linux. No file locking, not POSIX, no Windows, not shared editing' },
      { name: 'S3 File Gateway', serviceId: 'storage-gateway', what: 'On-prem NFS/SMB share that stores files as S3 objects, with a local cache', pick: 'On-prem apps write files, data lands in S3' },
      { name: 'Transfer Family', serviceId: 'transfer-family', what: 'Managed SFTP / FTPS / FTP endpoint in front of S3 or EFS', pick: 'Partners must keep using SFTP' },
      { name: 'FSx for Lustre', serviceId: 'fsx', what: 'Fast file system that can be linked to an S3 bucket', pick: 'HPC or ML reads S3 data as files at high speed' },
      { name: 'EFS', serviceId: 'efs', what: 'Real shared NFS file system (POSIX, locking)', pick: 'Many Linux servers share and edit the same files' },
    ],
  },
  // ---------------- Database ----------------
  {
    id: 'db-pick', area: 'Database', title: 'Which database',
    items: [
      { name: 'RDS', serviceId: 'rds', what: 'Managed MySQL, PostgreSQL, MariaDB, Oracle, SQL Server, Db2', pick: 'Relational, OLTP, joins, existing engine' },
      { name: 'Aurora', serviceId: 'aurora', what: 'AWS MySQL/PostgreSQL, 6 copies in 3 AZs, 15 replicas, Global Database', pick: 'Relational, high performance and HA, serverless option' },
      { name: 'DynamoDB', serviceId: 'dynamodb', what: 'Serverless key-value NoSQL, single-digit ms, global tables', pick: 'Massive scale, simple key lookups, sessions, serverless' },
      { name: 'ElastiCache', serviceId: 'elasticache', what: 'In-memory Redis/Valkey/Memcached cache', pick: 'Cache DB reads, sessions, leaderboards. Needs app code changes' },
      { name: 'Redshift', serviceId: 'redshift', what: 'Columnar data warehouse', pick: 'OLAP, analytics over TBs-PBs, BI' },
      { name: 'DocumentDB', serviceId: 'documentdb', what: 'MongoDB-compatible documents', pick: '"MongoDB"' },
      { name: 'Neptune', serviceId: 'neptune', what: 'Graph database', pick: 'Social networks, fraud rings, relationships' },
      { name: 'Keyspaces', serviceId: 'keyspaces', what: 'Cassandra-compatible', pick: '"Cassandra", CQL' },
      { name: 'Timestream', serviceId: 'timestream', what: 'Time-series database', pick: 'IoT readings, metrics over time' },
      { name: 'OpenSearch', serviceId: 'opensearch', what: 'Search and log analytics', pick: 'Full text search, search any field' },
    ],
  },
  {
    id: 'db-ha', area: 'Database', title: 'Read replica vs Multi-AZ vs global',
    rule: 'For faster reads, pick replicas. To survive an AZ failure, pick Multi-AZ. To survive a region failure, pick cross-region or global.',
    items: [
      { name: 'RDS Read Replica', serviceId: 'rds', variant: 'Read Replica', what: 'Async copy you can read from, up to 15 replicas, same or other region', pick: 'Scale reads, reporting. The app must use the replica endpoint' },
      { name: 'RDS Multi-AZ instance', serviceId: 'rds', variant: 'Multi-AZ DB instance deployment', what: 'Sync standby in another AZ; the standby cannot be read; automatic failover', pick: 'HA, no code change, one DNS name' },
      { name: 'RDS Multi-AZ cluster', serviceId: 'rds', variant: 'Multi-AZ DB cluster deployment', what: '1 writer + 2 readable standbys in 3 AZs', pick: 'HA and some read scaling' },
      { name: 'Aurora Replicas', serviceId: 'aurora', variant: 'Aurora Replicas auto scaling', what: 'Up to 15 readers sharing the same storage, failover in ~30 s', pick: 'Aurora read scaling + HA together' },
      { name: 'Aurora Global Database', serviceId: 'aurora', variant: 'Aurora Global Database', what: '1 write region + up to 10 read-only regions, < 1 s lag, promote in < 1 min', pick: 'Region DR, RPO 1 s, RTO 1 min' },
      { name: 'DynamoDB global tables', serviceId: 'dynamodb', variant: 'Global tables', what: 'Active-active tables in many regions', pick: 'Read and write from many regions' },
    ],
  },
  {
    id: 'caches', area: 'Database', title: 'Caches',
    items: [
      { name: 'ElastiCache', serviceId: 'elasticache', what: 'Cache in front of any database', pick: 'RDS read load, sessions' },
      { name: 'DAX', serviceId: 'dynamodb', variant: 'DynamoDB Accelerator', what: 'Cache made for DynamoDB, microseconds, no code change', pick: 'DynamoDB hot reads' },
      { name: 'CloudFront', serviceId: 'cloudfront', what: 'Cache files at the edge', pick: 'Static files near users' },
      { name: 'API Gateway cache', serviceId: 'api-gateway', what: 'Cache API responses, default TTL 300 s', pick: 'Same API answer asked often' },
    ],
  },

  // ---------------- Integration & streaming ----------------
  {
    id: 'messaging', area: 'Integration', title: 'SQS vs SNS vs EventBridge vs Kinesis vs MQ',
    rule: 'For a queue (consumers pull, one consumer per message), pick SQS. To push to many, pick SNS. For rules on AWS and SaaS events, pick EventBridge. For a replayable stream, pick Kinesis. For old protocols, pick MQ.',
    items: [
      { name: 'SQS', serviceId: 'sqs', what: 'Queue. Consumers pull; a message is gone after delete', pick: 'Decouple, buffer, absorb spikes' },
      { name: 'SNS', serviceId: 'sns', what: 'Topic. Pushes each message to every subscriber', pick: 'Fan-out, email/SMS alerts' },
      { name: 'EventBridge', serviceId: 'eventbridge', what: 'Event bus with rules; AWS, SaaS and custom events; schedules', pick: 'React to AWS events, cron, SaaS partners' },
      { name: 'Kinesis Data Streams', serviceId: 'kinesis-data-streams', what: 'Ordered stream, many readers, replay up to 365 days', pick: 'Real-time analytics, ordering per key, replay' },
      { name: 'Amazon MQ', serviceId: 'mq', what: 'Managed ActiveMQ / RabbitMQ', pick: 'Move an app using AMQP, MQTT, STOMP, JMS' },
    ],
  },
  {
    id: 'streaming', area: 'Integration', title: 'Kinesis family and MSK',
    items: [
      { name: 'Kinesis Data Streams', serviceId: 'kinesis-data-streams', what: 'Stream you write consumers for; real time (~200 ms)', pick: 'Custom real-time processing' },
      { name: 'Data Firehose', serviceId: 'firehose', what: 'Loads a stream into S3, Redshift, OpenSearch, Splunk. Near real time, no code', pick: '"Load streaming data into S3/Redshift" with least work' },
      { name: 'Managed Service for Apache Flink', serviceId: 'flink', what: 'Run Flink (SQL/Java) on a stream', pick: 'Real-time analytics, windows, anomaly detection' },
      { name: 'MSK', serviceId: 'msk', what: 'Managed Apache Kafka', pick: '"Kafka", messages > 1 MB' },
      { name: 'Kinesis Video Streams', serviceId: 'kinesis-video', what: 'Ingest video from cameras', pick: 'Video, then Rekognition' },
    ],
  },
  {
    id: 'orchestrate', area: 'Integration', title: 'Step Functions vs SQS vs EventBridge',
    items: [
      { name: 'Step Functions', serviceId: 'step-functions', what: 'Workflow with steps, branches, retries, human approval', pick: 'Order of steps matters, long workflows, visual' },
      { name: 'SQS', serviceId: 'sqs', what: 'One queue between two parts', pick: 'Just decouple producer and worker' },
      { name: 'EventBridge', serviceId: 'eventbridge', what: 'Route events to targets by rules', pick: 'Something happened, tell whoever cares' },
    ],
  },

  // ---------------- Analytics ----------------
  {
    id: 'analytics', area: 'Analytics', title: 'Query and process data',
    items: [
      { name: 'Athena', serviceId: 'athena', what: 'Serverless SQL on S3 files, pay per TB scanned', pick: 'Ad-hoc SQL on S3 logs, least ops' },
      { name: 'Redshift Spectrum', serviceId: 'redshift', what: 'Redshift queries S3 data without loading the data', pick: 'Join warehouse tables with S3 data' },
      { name: 'EMR', serviceId: 'emr', what: 'Managed Hadoop / Spark clusters', pick: 'Hadoop, Spark, big data jobs, Spot task nodes' },
      { name: 'Glue', serviceId: 'glue', what: 'Serverless ETL (Spark) + Data Catalog + crawlers', pick: 'Convert CSV to Parquet, catalog for Athena' },
      { name: 'QuickSight', serviceId: 'quicksight', what: 'BI dashboards', pick: 'Dashboards, charts for business users' },
      { name: 'Lake Formation', serviceId: 'lake-formation', what: 'Build a data lake on S3 + fine-grained (column/row) permissions', pick: 'Data lake security, column-level access' },
    ],
  },

  // ---------------- Security ----------------
  {
    id: 'keys-secrets', area: 'Security', title: 'KMS vs CloudHSM vs Secrets Manager vs Parameter Store vs ACM',
    items: [
      { name: 'KMS', serviceId: 'kms', what: 'Managed encryption keys, used by most AWS services', pick: 'Encrypt EBS/S3/RDS, key policy, audit in CloudTrail' },
      { name: 'CloudHSM', serviceId: 'cloudhsm', what: 'Your own dedicated HSM; AWS cannot see your keys', pick: 'FIPS 140 Level 3, you alone hold keys, SSL offload' },
      { name: 'Secrets Manager', serviceId: 'secrets-manager', what: 'Stores secrets and rotates them with Lambda', pick: 'Rotate DB passwords automatically, RDS integration' },
      { name: 'SSM Parameter Store', serviceId: 'systems-manager', variant: 'Parameter Store', what: 'Config + SecureString values, free standard tier, no built-in rotation', pick: 'Config values, cheap secrets, no rotation needed' },
      { name: 'ACM', serviceId: 'acm', what: 'Free public TLS certificates, auto-renew, for ELB/CloudFront/API Gateway', pick: 'HTTPS on a load balancer; ACM certificates do not go on EC2 directly' },
    ],
  },
  {
    id: 'detect', area: 'Security', title: 'GuardDuty vs Inspector vs Macie vs Detective vs Security Hub',
    rule: 'For threats, pick GuardDuty. For holes in software, pick Inspector. For personal data in S3, pick Macie. To dig into a finding, pick Detective. For one view of all findings, pick Security Hub.',
    items: [
      { name: 'GuardDuty', serviceId: 'guardduty', what: 'ML threat detection on CloudTrail, VPC Flow Logs, DNS logs', pick: 'Crypto mining, odd API calls, compromised instances' },
      { name: 'Inspector', serviceId: 'inspector', what: 'Scans EC2, ECR images, Lambda for CVEs and network exposure', pick: 'Software vulnerabilities' },
      { name: 'Macie', serviceId: 'macie', what: 'Finds sensitive data (PII) in S3 with ML', pick: 'PII, credit cards in buckets' },
      { name: 'Detective', serviceId: 'detective', what: 'Graphs logs to find the root cause of a finding', pick: '"Investigate", "root cause"' },
      { name: 'Security Hub', serviceId: 'security-hub', what: 'Collects findings from all the services above; runs best-practice checks', pick: 'One dashboard across accounts' },
    ],
  },
  {
    id: 'audit', area: 'Security', title: 'CloudWatch vs CloudTrail vs Config vs X-Ray',
    rule: 'For performance, pick CloudWatch. For who did what, pick CloudTrail. For what changed, and whether a resource is compliant, pick Config. To trace a request, pick X-Ray.',
    items: [
      { name: 'CloudWatch', serviceId: 'cloudwatch', what: 'Metrics, logs, alarms, dashboards', pick: 'CPU high, alarms, log search' },
      { name: 'CloudTrail', serviceId: 'cloudtrail', what: 'Records every API call: who, when, from where', pick: 'Who deleted the bucket? Audit' },
      { name: 'Config', serviceId: 'config', what: 'History of resource settings + compliance rules + auto-fix', pick: 'Is every SG closed on port 22? Changes over time' },
      { name: 'X-Ray', serviceId: 'xray', what: 'Traces one request across services', pick: 'Find the slow microservice' },
    ],
  },
  {
    id: 'identity', area: 'Security', title: 'Who logs in where',
    items: [
      { name: 'IAM', serviceId: 'iam', what: 'Users, groups, roles and policies in one account', pick: 'AWS services and staff in one account; roles for EC2/Lambda' },
      { name: 'IAM Identity Center', serviceId: 'identity-center', what: 'One login for many AWS accounts and business apps', pick: 'Workforce SSO across an Organization' },
      { name: 'Cognito User Pools', serviceId: 'cognito', variant: 'Cognito User Pools', what: 'Sign-up / sign-in for your app users, gives JWT', pick: 'Mobile/web app login, social login' },
      { name: 'Cognito Identity Pools', serviceId: 'cognito', variant: 'Cognito Identity Pools', what: 'Gives app users short AWS credentials', pick: 'App users write to S3 / DynamoDB directly' },
      { name: 'Directory Service', serviceId: 'directory-service', what: 'Managed Microsoft AD, AD Connector, Simple AD', pick: 'Microsoft AD on AWS, trust with on-prem AD' },
    ],
  },
  {
    id: 'policies', area: 'Security', title: 'Kinds of permission rules',
    rule: 'A request is allowed only if some policy allows the request, AND no policy denies the request, AND every limit (SCP, boundary) allows the request.',
    items: [
      { name: 'Identity-based policy', serviceId: 'iam', variant: 'Identity-based policy (managed)', what: 'Attached to a user / group / role', pick: 'Give a role what it needs' },
      { name: 'Resource-based policy', serviceId: 'iam', variant: 'Resource-based policy', what: 'Attached to the resource (S3 bucket, SQS, KMS key)', pick: 'Let another account in without a role' },
      { name: 'Permission boundary', serviceId: 'iam', variant: 'Permission boundary', what: 'The max permissions a user/role can ever get', pick: 'Let developers make roles safely' },
      { name: 'SCP', serviceId: 'organizations', variant: 'Service control policy', what: 'Max permissions for whole accounts / OUs. Does not grant. Does not apply to the management account', pick: 'Block a region or service for all member accounts' },
    ],
  },

  {
    id: 's3-access', area: 'Security', title: 'Who can reach an S3 bucket',
    rule: 'In the same account, an identity policy is enough. From another account, the caller needs an identity policy AND a bucket policy. When many teams share one bucket, use access points.',
    items: [
      { name: 'IAM identity policy', serviceId: 'iam', what: 'On the user or role: what this caller may do', pick: 'Callers in your own account' },
      { name: 'Bucket policy', serviceId: 's3', what: 'On the bucket: who may do what, can name other accounts', pick: 'Cross-account, public read, force HTTPS or encryption' },
      { name: 'S3 Access Point', serviceId: 's3', variant: 'Access Points', what: 'Named entry point on one bucket with its own policy, e.g. one prefix per team', pick: 'Many services share one bucket; keep the bucket policy small' },
      { name: 'ACL', serviceId: 's3', what: 'Old per-object or per-bucket grants. Off by default (Object Ownership)', pick: 'Rarely the answer now' },
      { name: 'IAM Access Analyzer', serviceId: 'iam', variant: 'IAM Access Analyzer', what: 'Finds buckets, roles, keys, queues that someone outside your account or organization can reach', pick: '"Find unintended public or cross-account access"' },
    ],
  },
  // ---------------- Migration & DR ----------------
  {
    id: 'migrate', area: 'Migration', title: 'Migration tools',
    items: [
      { name: 'Application Discovery Service', serviceId: 'discovery', what: 'Collects data about on-prem servers', pick: 'Plan: what do we have, what depends on what' },
      { name: 'Migration Hub', serviceId: 'migration-hub', what: 'Tracks migrations in one place', pick: 'Track progress' },
      { name: 'MGN', serviceId: 'mgn', what: 'Lift-and-shift: copy whole servers to EC2', pick: 'Rehost VMs / physical servers, minimal downtime' },
      { name: 'DMS', serviceId: 'dms', what: 'Copy databases, keep the copies in sync with CDC', pick: 'Move a database, little downtime' },
      { name: 'SCT', serviceId: 'dms', variant: 'Schema Conversion Tool', what: 'Converts schema from one engine to another', pick: 'Oracle to Aurora PostgreSQL (different engines)' },
      { name: 'DataSync', serviceId: 'datasync', what: 'Copy files online', pick: 'NFS/SMB to S3/EFS/FSx' },
      { name: 'Snow Family', serviceId: 'snow', what: 'Ship data on a device', pick: 'Too much data for the network' },
    ],
  },
  {
    id: 'dr', area: 'Migration', title: 'DR strategies',
    rule: 'Strategies at the top of the list are cheaper and slower. Strategies at the bottom are faster and more expensive.',
    items: [
      { name: 'Backup and restore', serviceId: 'backup', what: 'Only backups in AWS; build everything after a disaster', pick: 'Hours of RPO/RTO is fine, lowest cost' },
      { name: 'Pilot light', serviceId: 'drs', what: 'Core (database) running small; the rest of the system off', pick: 'Tens of minutes, core data always live' },
      { name: 'Warm standby', serviceId: 'drs', what: 'Whole system running at small size; scale it up on failover', pick: 'Minutes RTO' },
      { name: 'Multi-site (active-active)', serviceId: 'route53', what: 'Full size in both places, both take traffic', pick: 'Near zero RTO, highest cost' },
      { name: 'Elastic Disaster Recovery', serviceId: 'drs', what: 'Continuous block-level copy of servers into AWS; launch on failover', pick: 'Server DR with seconds RPO' },
    ],
  },

  // ---------------- ML ----------------
  {
    id: 'ai-services', area: 'ML', title: 'AI services by what they read',
    rule: 'For speech to text, pick Transcribe. For text to speech, pick Polly. For images, pick Rekognition. For scanned forms, pick Textract. For the meaning of text, pick Comprehend.',
    items: [
      { name: 'Rekognition', serviceId: 'rekognition', what: 'Faces, objects, text in images and video', pick: 'Images, video, content moderation' },
      { name: 'Textract', serviceId: 'textract', what: 'Text, tables, forms from scanned documents', pick: 'Scanned invoices, forms, IDs' },
      { name: 'Transcribe', serviceId: 'transcribe', what: 'Speech to text', pick: 'Call recordings, subtitles' },
      { name: 'Polly', serviceId: 'polly', what: 'Text to speech', pick: 'Read text aloud' },
      { name: 'Translate', serviceId: 'translate', what: 'Language translation', pick: 'Other languages' },
      { name: 'Comprehend', serviceId: 'comprehend', what: 'NLP: sentiment, entities, topics', pick: 'Is this review happy or angry?' },
      { name: 'Lex', serviceId: 'lex', what: 'Chatbots (voice + text)', pick: 'Chatbot, call center bot with Connect' },
      { name: 'Kendra', serviceId: 'kendra', what: 'Search over documents in plain questions', pick: 'Enterprise document search' },
      { name: 'Personalize', serviceId: 'personalize', what: 'Recommendations', pick: '"Customers also bought"' },
      { name: 'SageMaker AI', serviceId: 'sagemaker', what: 'Build, train, deploy your own models', pick: 'Data scientists, custom models' },
      { name: 'Bedrock', serviceId: 'bedrock', what: 'Use foundation models (LLMs) by API', pick: 'Generative AI, chat, RAG, no model training' },
    ],
  },
  // ---------------- Cost ----------------
  {
    id: 'cost-tools', area: 'Cost', title: 'Cost tools',
    rule: 'Before you build, use Pricing Calculator. For past spend, use Cost Explorer. To set a limit, use Budgets. For surprise spend, use Cost Anomaly Detection. For advice, use Compute Optimizer, Trusted Advisor or Cost Optimization Hub.',
    items: [
      { name: 'Pricing Calculator', serviceId: 'pricing-calculator', what: 'Estimate the cost of a design before you build it', pick: 'Estimate, quote, plan. No monitoring' },
      { name: 'Cost Explorer', serviceId: 'cost-explorer', what: 'Charts of past spend, forecast, Savings Plan advice', pick: 'See and forecast spend' },
      { name: 'Budgets', serviceId: 'budgets', what: 'Set a limit; get an alert or run an action when spend crosses the limit', pick: 'Fixed threshold alert' },
      { name: 'Cost Anomaly Detection', serviceId: 'cost-anomaly', what: 'ML learns normal spend and alerts on unusual jumps', pick: '"Unexpected" or "abnormal" spend, no fixed threshold' },
      { name: 'Compute Optimizer', serviceId: 'compute-optimizer', what: 'Right-size EC2, EBS, Lambda, ECS from usage', pick: 'Over- or under-sized resources. Not RIs or Savings Plans' },
      { name: 'Trusted Advisor', serviceId: 'trusted-advisor', what: 'Best-practice checks: cost, security, limits', pick: 'Idle resources, RIs expiring soon, service limits' },
      { name: 'Cost Optimization Hub', serviceId: 'cost-optimization-hub', what: 'All saving advice in one list, across accounts and Regions', pick: 'One place for every cost saving, organization-wide' },
    ],
  },
];
