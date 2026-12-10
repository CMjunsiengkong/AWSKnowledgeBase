import type { Service } from '../types';

/** One short name and what it stands for. */
export interface Term {
  term: string; // e.g. "ENI"
  full: string; // e.g. "Elastic Network Interface"
  meaning?: string; // one plain line
  serviceId?: string; // click opens this service's panel
  variant?: string; // ...and highlights this variant row
}

// Short names that are not a service or a variant row, but show up in the panel text.
// Kept to words a revision reader may not know at a glance.
const EXTRA: Term[] = [
  // Networking
  { term: 'IP', full: 'Internet Protocol (address)', meaning: 'The number that names a machine on a network, e.g. 10.0.1.5' },
  { term: 'CIDR', full: 'Classless Inter-Domain Routing', meaning: 'A range of IPs written like 10.0.0.0/16. A smaller number after the / means a bigger range', serviceId: 'vpc' },
  { term: 'DNS', full: 'Domain Name System', meaning: 'Turns a name (example.com) into an IP', serviceId: 'route53' },
  { term: 'CNAME', full: 'Canonical Name record', meaning: 'DNS record pointing one name to another name; not allowed at the zone apex', serviceId: 'route53', variant: 'CNAME' },
  { term: 'AAAA', full: 'IPv6 address record', meaning: 'DNS record from a name to an IPv6 address', serviceId: 'route53', variant: 'AAAA' },
  { term: 'NS', full: 'Name Server record', meaning: 'DNS record listing the servers that answer for a zone', serviceId: 'route53', variant: 'NS' },
  { term: 'TCP', full: 'Transmission Control Protocol', meaning: 'Reliable, ordered network traffic (web, databases). Layer 4' },
  { term: 'UDP', full: 'User Datagram Protocol', meaning: 'Fast, no delivery check (games, video, DNS). Layer 4' },
  { term: 'ICMP', full: 'Internet Control Message Protocol', meaning: 'Ping and network error messages' },
  { term: 'HTTP', full: 'Hypertext Transfer Protocol', meaning: 'The web protocol. Layer 7' },
  { term: 'HTTPS', full: 'HTTP Secure', meaning: 'HTTP encrypted with TLS, port 443' },
  { term: 'TLS', full: 'Transport Layer Security', meaning: 'Encryption in flight (the "S" in HTTPS)', serviceId: 'acm' },
  { term: 'SSL', full: 'Secure Sockets Layer', meaning: 'Old name for TLS; still used loosely', serviceId: 'acm' },
  { term: 'SNI', full: 'Server Name Indication', meaning: 'Lets one load balancer serve many TLS certificates, picked by host name', serviceId: 'elb' },
  { term: 'L7', full: 'Layer 7 (application layer)', meaning: 'Sees HTTP details: path, host, headers. ALB works here', serviceId: 'elb', variant: 'Application Load Balancer' },
  { term: 'VPN', full: 'Virtual Private Network', meaning: 'Encrypted tunnel over the public internet', serviceId: 'site-to-site-vpn' },
  { term: 'BGP', full: 'Border Gateway Protocol', meaning: 'Routers swap routes with each other automatically (dynamic routing)', serviceId: 'site-to-site-vpn', variant: 'Dynamic routing (BGP)' },
  { term: 'VIF', full: 'Virtual Interface', meaning: 'A logical link on a Direct Connect line: private, public or transit', serviceId: 'direct-connect' },
  { term: 'ECMP', full: 'Equal-Cost Multi-Path', meaning: 'Spread traffic over several VPN tunnels at once for more bandwidth', serviceId: 'transit-gateway', variant: 'ECMP (equal-cost multi-path)' },
  { term: 'GENEVE', full: 'Generic Network Virtualization Encapsulation', meaning: 'Protocol (port 6081) that GWLB uses to wrap traffic sent to appliances', serviceId: 'elb', variant: 'Gateway Load Balancer' },
  { term: 'CDN', full: 'Content Delivery Network', meaning: 'Caches files near users', serviceId: 'cloudfront' },
  { term: 'URL', full: 'Uniform Resource Locator', meaning: 'A web address' },
  { term: 'FTP', full: 'File Transfer Protocol', meaning: 'Old file upload protocol, not encrypted', serviceId: 'transfer-family' },
  { term: 'SFTP', full: 'SSH File Transfer Protocol', meaning: 'File transfer over SSH, encrypted', serviceId: 'transfer-family' },
  { term: 'FTPS', full: 'FTP over TLS', meaning: 'FTP with TLS encryption', serviceId: 'transfer-family' },
  { term: 'SSH', full: 'Secure Shell', meaning: 'Encrypted remote login to a Linux server, port 22' },
  { term: 'SMTP', full: 'Simple Mail Transfer Protocol', meaning: 'Protocol to send email', serviceId: 'ses' },
  { term: 'SPF', full: 'Sender Policy Framework', meaning: 'DNS record that says which servers may send your email', serviceId: 'ses' },
  { term: 'DKIM', full: 'DomainKeys Identified Mail', meaning: 'Signs email so receivers can trust it came from you', serviceId: 'ses' },
  { term: 'WSS', full: 'WebSocket Secure', meaning: 'Encrypted two-way live connection', serviceId: 'api-gateway' },
  { term: 'REST', full: 'Representational State Transfer', meaning: 'Common style of web API: URLs + HTTP verbs', serviceId: 'api-gateway' },
  { term: 'API', full: 'Application Programming Interface', meaning: 'A way for programs to call each other' },
  { term: 'SDK', full: 'Software Development Kit', meaning: 'Library to call AWS from code (Python, Java...)', serviceId: 'cli' },
  { term: 'ARN', full: 'Amazon Resource Name', meaning: 'Unique id of an AWS resource, e.g. arn:aws:s3:::my-bucket' },
  { term: 'JWT', full: 'JSON Web Token', meaning: 'Signed token that proves who a user is', serviceId: 'cognito' },
  { term: 'JSON', full: 'JavaScript Object Notation', meaning: 'Text data format: { "key": "value" }' },
  { term: 'CSV', full: 'Comma-Separated Values', meaning: 'Plain text table, one row per line' },
  { term: 'ORC', full: 'Optimized Row Columnar', meaning: 'Columnar file format, like Parquet. Makes Athena scans faster and cheaper', serviceId: 'athena' },
  // Messaging protocols
  { term: 'AMQP', full: 'Advanced Message Queuing Protocol', meaning: 'Open messaging protocol (RabbitMQ). Hint for Amazon MQ', serviceId: 'mq' },
  { term: 'MQTT', full: 'Message Queuing Telemetry Transport', meaning: 'Light messaging protocol for IoT. Hint for Amazon MQ', serviceId: 'mq' },
  { term: 'STOMP', full: 'Simple Text Oriented Messaging Protocol', meaning: 'Open messaging protocol. Hint for Amazon MQ', serviceId: 'mq' },
  { term: 'JMS', full: 'Java Message Service', meaning: 'Java messaging API. Hint for Amazon MQ', serviceId: 'mq' },
  { term: 'MQ', full: 'Message Queue', meaning: 'Amazon MQ is managed ActiveMQ / RabbitMQ', serviceId: 'mq' },
  // Storage
  { term: 'IOPS', full: 'Input/Output Operations Per Second', meaning: 'How many small reads/writes a disk does per second', serviceId: 'ebs' },
  { term: 'SSD', full: 'Solid State Drive', meaning: 'Fast disk, good for random small reads (IOPS)', serviceId: 'ebs' },
  { term: 'HDD', full: 'Hard Disk Drive', meaning: 'Spinning disk, cheap, good for big sequential reads', serviceId: 'ebs' },
  { term: 'NFS', full: 'Network File System', meaning: 'Linux shared-folder protocol', serviceId: 'efs' },
  { term: 'SMB', full: 'Server Message Block', meaning: 'Windows shared-folder protocol', serviceId: 'fsx', variant: 'FSx for Windows File Server' },
  { term: 'NTFS', full: 'New Technology File System', meaning: 'Windows file system with Windows permissions', serviceId: 'fsx', variant: 'FSx for Windows File Server' },
  { term: 'DFS', full: 'Distributed File System', meaning: 'Windows feature that joins many shares under one name', serviceId: 'fsx', variant: 'FSx for Windows File Server' },
  { term: 'NAS', full: 'Network Attached Storage', meaning: 'A file server on the network' },
  { term: 'ONTAP', full: 'NetApp ONTAP', meaning: 'NetApp storage software; FSx can run it (NFS + SMB + iSCSI)', serviceId: 'fsx', variant: 'FSx for NetApp ONTAP' },
  { term: 'ZFS', full: 'Zettabyte File System', meaning: 'Open-source file system; FSx for OpenZFS runs it', serviceId: 'fsx', variant: 'FSx for OpenZFS' },
  { term: 'HDFS', full: 'Hadoop Distributed File System', meaning: 'File system of a Hadoop cluster', serviceId: 'emr' },
  { term: 'VTL', full: 'Virtual Tape Library', meaning: 'Pretend tape drives that store to S3 / Glacier', serviceId: 'storage-gateway', variant: 'Tape Gateway' },
  { term: 'WORM', full: 'Write Once, Read Many', meaning: 'Data cannot be changed or deleted until a set date (S3 Object Lock, Vault Lock)' },
  { term: 'IA', full: 'Infrequent Access', meaning: 'Cheaper storage class, but you pay per GB read', serviceId: 's3' },
  { term: 'SSE', full: 'Server-Side Encryption', meaning: 'AWS encrypts the data when it is stored (SSE-S3, SSE-KMS, SSE-C)', serviceId: 's3' },
  { term: 'TTL', full: 'Time To Live', meaning: 'How long an answer (e.g. a DNS record) may be cached before asking again', serviceId: 'route53' },
  { term: 'OIDC', full: 'OpenID Connect', meaning: 'Standard login protocol on top of OAuth 2.0; lets outside identities (e.g. EKS pods, GitHub) get AWS roles' },
  { term: 'IRSA', full: 'IAM Roles for Service Accounts', meaning: 'Gives one Kubernetes service account (and its pods) its own IAM role, via the cluster OIDC provider', serviceId: 'eks' },
  { term: 'RBAC', full: 'Role-Based Access Control', meaning: 'Kubernetes rules for who may use the Kubernetes API. Does not grant AWS permissions', serviceId: 'eks' },
  { term: 'POSIX', full: 'Portable Operating System Interface', meaning: 'Unix file rules: user and group IDs, read/write/execute bits, file locking', serviceId: 'efs' },
  { term: 'PITR', full: 'Point-In-Time Recovery', meaning: 'Restore a database to any second in the backup window' },
  { term: 'KB', full: 'Kilobyte', meaning: '1,024 bytes' },
  { term: 'MB', full: 'Megabyte', meaning: '1,024 KB' },
  { term: 'GB', full: 'Gigabyte', meaning: '1,024 MB' },
  { term: 'TB', full: 'Terabyte', meaning: '1,024 GB' },
  { term: 'PB', full: 'Petabyte', meaning: '1,024 TB. Hint: Snowball / Snowmobile' },
  // Compute
  { term: 'AMI', full: 'Amazon Machine Image', meaning: 'Template to launch EC2: OS + software. An AMI lives in one region; copy the AMI to use it in another region', serviceId: 'ec2' },
  { term: 'VM', full: 'Virtual Machine', meaning: 'A computer made in software on a real server' },
  { term: 'OS', full: 'Operating System', meaning: 'Linux, Windows...' },
  { term: 'CPU', full: 'Central Processing Unit', meaning: 'The processor' },
  { term: 'GPU', full: 'Graphics Processing Unit', meaning: 'Chip for ML training, video, graphics', serviceId: 'ec2', variant: 'Accelerated computing' },
  { term: 'HPC', full: 'High Performance Computing', meaning: 'Many machines working together on one big job. Hint: cluster placement group, EFA, FSx for Lustre' },
  { term: 'KVM', full: 'Kernel-based Virtual Machine', meaning: 'Linux hypervisor (software that runs VMs); also a VM image format for on-prem' },
  { term: 'BYOL', full: 'Bring Your Own License', meaning: 'Use licenses you already own. Hint: Dedicated Host', serviceId: 'ec2', variant: 'Dedicated Host' },
  { term: 'CSI', full: 'Container Storage Interface', meaning: 'Plug-in standard that lets Kubernetes mount EBS / EFS / FSx', serviceId: 'eks' },
  { term: 'SAM', full: 'Serverless Application Model', meaning: 'Short CloudFormation for Lambda + API Gateway + DynamoDB', serviceId: 'cloudformation' },
  // Database
  { term: 'DB', full: 'Database' },
  { term: 'SQL', full: 'Structured Query Language', meaning: 'Language to query tables. "SQL database" means a relational database' },
  { term: 'OLTP', full: 'Online Transaction Processing', meaning: 'Many small reads/writes (orders, users). Hint: RDS, Aurora', serviceId: 'rds' },
  { term: 'OLAP', full: 'Online Analytical Processing', meaning: 'Big queries over lots of data (reports). Hint: Redshift', serviceId: 'redshift' },
  { term: 'JDBC', full: 'Java Database Connectivity', meaning: 'Standard way for apps to connect to a SQL database' },
  { term: 'CQL', full: 'Cassandra Query Language', meaning: 'Query language of Apache Cassandra. Hint: Keyspaces', serviceId: 'keyspaces' },
  { term: 'RCU', full: 'Read Capacity Unit', meaning: 'DynamoDB: 1 strong read (or 2 eventual) of up to 4 KB per second', serviceId: 'dynamodb' },
  { term: 'WCU', full: 'Write Capacity Unit', meaning: 'DynamoDB: 1 write of up to 1 KB per second', serviceId: 'dynamodb' },
  { term: 'ACU', full: 'Aurora Capacity Unit', meaning: 'The unit Aurora Serverless scales in (about 2 GB memory)', serviceId: 'aurora', variant: 'Aurora Serverless (v2)' },
  { term: 'OSS', full: 'Open Source Software', meaning: 'e.g. Redis OSS', serviceId: 'elasticache' },
  { term: 'CDC', full: 'Change Data Capture', meaning: 'Copy each change as it happens, after the first full load', serviceId: 'dms', variant: 'Full load + CDC' },
  { term: 'ETL', full: 'Extract, Transform, Load', meaning: 'Pull data, clean it, put it somewhere else. Hint: Glue', serviceId: 'glue' },
  { term: 'BI', full: 'Business Intelligence', meaning: 'Dashboards and reports. Hint: QuickSight', serviceId: 'quicksight' },
  { term: 'SPICE', full: 'Super-fast, Parallel, In-memory Calculation Engine', meaning: 'QuickSight in-memory data store', serviceId: 'quicksight', variant: 'SPICE' },
  // Security
  { term: 'MFA', full: 'Multi-Factor Authentication', meaning: 'Password + a code from a device', serviceId: 'iam' },
  { term: 'SSO', full: 'Single Sign-On', meaning: 'Log in once, reach many apps / accounts. Now called IAM Identity Center', serviceId: 'identity-center' },
  { term: 'SAML', full: 'Security Assertion Markup Language', meaning: 'Standard to log in with a company identity provider (e.g. AD FS, Okta)', serviceId: 'identity-center' },
  { term: 'AD', full: 'Active Directory', meaning: 'Microsoft user directory', serviceId: 'directory-service' },
  { term: 'HSM', full: 'Hardware Security Module', meaning: 'Tamper-proof box that holds keys. Only you control the HSM', serviceId: 'cloudhsm' },
  { term: 'FIPS', full: 'Federal Information Processing Standard', meaning: 'US security standard. Hint: FIPS 140-2/3 Level 3 means CloudHSM', serviceId: 'cloudhsm' },
  { term: 'CMK', full: 'Customer Master Key (old name)', meaning: 'Now called "KMS key". A customer managed key is a key you create', serviceId: 'kms', variant: 'Customer managed key' },
  { term: 'CVE', full: 'Common Vulnerabilities and Exposures', meaning: 'Public list of known software holes. Inspector checks for them', serviceId: 'inspector' },
  { term: 'XSS', full: 'Cross-Site Scripting', meaning: 'Attack that injects scripts into web pages. WAF blocks it', serviceId: 'waf' },
  { term: 'PII', full: 'Personally Identifiable Information', meaning: 'Names, IDs, card numbers. Hint: Macie finds it in S3', serviceId: 'macie' },
  { term: 'PHI', full: 'Protected Health Information', meaning: 'Health data (HIPAA)', serviceId: 'macie' },
  { term: 'PCI', full: 'Payment Card Industry (DSS)', meaning: 'Card-data security standard. Reports in AWS Artifact', serviceId: 'artifact' },
  { term: 'SOC', full: 'System and Organization Controls', meaning: 'Audit reports (SOC 1/2/3). Download from AWS Artifact', serviceId: 'artifact' },
  { term: 'ISO', full: 'International Organization for Standardization', meaning: 'e.g. ISO 27001 certificate. In AWS Artifact', serviceId: 'artifact' },
  { term: 'CSPM', full: 'Cloud Security Posture Management', meaning: 'Checks your setup against best practice', serviceId: 'security-hub' },
  // Ops, DR, ML
  { term: 'HA', full: 'High Availability', meaning: 'Keeps running when one part fails. Usually: 2+ AZs' },
  { term: 'DR', full: 'Disaster Recovery', meaning: 'Getting back after a big failure. Strategies: backup/restore, pilot light, warm standby, multi-site', serviceId: 'drs' },
  { term: 'AZ', full: 'Availability Zone', meaning: 'One or more data centers in a region', serviceId: 'global-infra', variant: 'Availability Zone' },
  { term: 'CMS', full: 'Content Management System', meaning: 'e.g. WordPress' },
  { term: 'CRM', full: 'Customer Relationship Management', meaning: 'e.g. Salesforce. Hint: AppFlow', serviceId: 'appflow' },
  { term: 'ML', full: 'Machine Learning', serviceId: 'sagemaker' },
  { term: 'AI', full: 'Artificial Intelligence' },
  { term: 'NLP', full: 'Natural Language Processing', meaning: 'Understanding text. Hint: Comprehend', serviceId: 'comprehend' },
  { term: 'LLM', full: 'Large Language Model', meaning: 'Text AI model, like Claude. Hint: Bedrock', serviceId: 'bedrock' },
  { term: 'RAG', full: 'Retrieval-Augmented Generation', meaning: 'Look up your documents first, then let the AI answer with them', serviceId: 'bedrock' },
  { term: 'SSML', full: 'Speech Synthesis Markup Language', meaning: 'Tags that control how Polly speaks', serviceId: 'polly' },
  { term: 'A2I', full: 'Amazon Augmented AI', meaning: 'Sends low-confidence ML results to a human to check', serviceId: 'textract' },
];

/** Every short name: services, variant rows, and the extra list. */
export function buildGlossary(services: Service[]): Term[] {
  const out: Term[] = [];
  for (const s of services) {
    const label = s.name.replace(/^(Amazon|AWS) /, '');
    // A service with a short name, or whose name is itself a short name (EMR, FSx).
    const term = s.short ?? (/^[A-Z][A-Za-z0-9]{1,4}$/.test(label) && /[A-Z].*[A-Z]/.test(label) ? label : undefined);
    if (term) out.push({ term, full: s.name, meaning: s.oneLine, serviceId: s.id });
    for (const g of s.variants ?? [])
      for (const r of g.rows)
        if (r.short) out.push({ term: r.short, full: r.name, meaning: r.pick, serviceId: s.id, variant: r.name });
  }
  out.push(...EXTRA);
  // Same short name, same meaning in two panels (ALB in ELB and in ECS): keep the first only.
  const seen = new Set<string>();
  return out
    .filter((t) => { const k = `${t.term}|${t.full}`.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }) || a.full.localeCompare(b.full));
}
