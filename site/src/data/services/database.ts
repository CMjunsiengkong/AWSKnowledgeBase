import type { Service } from '../../types';

export const databaseServices: Service[] = [
  // ---------------------------------------------------------------- RDS
  {
    id: 'rds',
    name: 'Amazon Relational Database Service',
    short: 'RDS',
    icon: 'Arch_Amazon-RDS',
    job: 'database',
    home: 'subnet-private',
    status: 'full',
    notes: 'RDS & Aurora',
    touches: [
      { scope: 'az', why: 'Each DB instance sits in one AZ. With Multi-AZ, RDS keeps a standby instance in a second AZ' },
      { scope: 'subnet-public', why: 'RDS has an optional "public access" setting. Normal designs keep the DB private' },
    ],
    oneLine:
      'A managed SQL database (MySQL, PostgreSQL, Oracle...). AWS does the setup, OS patching, backups and failover. You pick the instance size and the disk.',
    where: 'RDS runs in your VPC, in a DB subnet group (a list of subnets in 2 or more AZs). Each DB instance lives in one AZ. The Multi-AZ standby stays in the same region as the primary. A read replica can be in the same AZ, another AZ or another region. You cannot SSH into the DB server, except with RDS Custom.',
    builtOn: {
      text:
        'A DB instance is a managed server. Its instance class (for example db.r6g.large) sets CPU and memory. ' +
        'The data and logs sit on EBS volumes (network disks). Multi-AZ adds a standby instance in another AZ, with its own copy of the data. Backups are snapshots of the volumes, kept in S3.',
      parts: [{ name: 'DB instance (managed server, instance class)' }, { name: 'EBS volumes', serviceId: 'ebs' }, { name: 'Standby instance (Multi-AZ)' }, { name: 'S3 (backups + snapshots)', serviceId: 's3' }],
      diagrams: ['built-rds-underneath'],
    },
    variants: [
      {
        title: 'Engines',
        rows: [
          { name: 'MySQL / MariaDB / PostgreSQL', pick: 'Open-source SQL, most common choice', note: 'Up to 15 read replicas (up to 5 cross-region)' },
          { name: 'Oracle / Microsoft SQL Server / IBM Db2', pick: 'Commercial engine you already use', note: 'Licence cost. Some of these engines allow fewer read replicas' },
          { name: 'Aurora', pick: 'AWS cloud-native MySQL/PostgreSQL', note: 'Own card: see Amazon Aurora' },
        ],
      },
      {
        title: 'Read Replica vs Multi-AZ (the classic trap)',
        rows: [
          { name: 'Read Replica', pick: 'Scale reads, e.g. move reporting/analytics off the production DB', note: 'Asynchronous copy, so replica reads are eventually consistent. SELECT only. The app needs the replica\'s own connection string. When you promote a replica, the replica becomes a standalone DB' },
          { name: 'Multi-AZ DB instance deployment', pick: 'High availability / disaster recovery in one region', note: 'Synchronous copy to 1 standby in another AZ. The standby cannot be read. One DNS name, with automatic failover' },
          { name: 'Multi-AZ DB cluster deployment', pick: 'HA with 3 instances', note: 'Mentioned in the course, not detailed' },
          { name: 'Read Replica set up as Multi-AZ', pick: 'A replica that must itself be highly available', note: 'Allowed. Common exam question' },
          { name: 'Single-AZ -> Multi-AZ', pick: 'Add HA to a running DB', note: 'Zero downtime: you just modify the DB. Behind the scenes, RDS takes a snapshot, restores the standby from the snapshot, then syncs the two' },
        ],
      },
      {
        title: 'RDS flavours and add-ons',
        rows: [
          { name: 'RDS (standard)', pick: 'Normal case: AWS manages DB and OS', note: 'No OS access' },
          { name: 'RDS Custom', pick: 'Oracle or SQL Server that needs OS access or custom patches', note: 'Oracle and SQL Server only. SSH or SSM Session Manager allowed. Pause automation and take a snapshot before you change things' },
          { name: 'RDS Proxy', pick: 'Many short connections (Lambda), faster failover, force IAM auth', note: 'Pools connections. Serverless, Multi-AZ, VPC only, never public. Also works for Aurora. No code change: the app only switches to the proxy endpoint' },
          { name: 'Storage Auto Scaling', pick: 'Unpredictable growth, no manual disk resize', note: 'Needs a max storage threshold. Works on all engines' },
        ],
      },
      {
        title: 'Backup and restore',
        rows: [
          { name: 'Automated backups', pick: 'Default safety net + point-in-time restore', note: 'Daily full backup + transaction logs every 5 min. Kept 1-35 days. Setting 0 disables backups' },
          { name: 'Manual snapshot', pick: 'Keep a copy as long as you want', note: 'Trick: for an idle DB, take a snapshot, then delete the DB. The snapshot costs less than a stopped DB. Any restore makes a new DB' },
          { name: 'Restore from S3', pick: 'Move an on-premises MySQL backup into RDS MySQL', note: 'Upload the backup file to S3, then restore RDS from that file' },
        ],
      },
      {
        title: 'Security',
        rows: [
          { name: 'Encryption at rest (KMS)', pick: 'Set at launch', note: 'If the master is unencrypted, its replicas cannot be encrypted. Fix: take a snapshot, then restore the snapshot as encrypted' },
          { name: 'Encryption in flight (TLS)', pick: 'On by default', note: 'RDS puts a certificate on the instance at creation. Clients use AWS TLS root certificates (MySQL client: --ssl-ca)' },
          { name: 'Force SSL', pick: 'Reject every connection that is not TLS', note: 'PostgreSQL: parameter rds.force_ssl = 1 in the parameter group' },
          { name: 'IAM database authentication', pick: 'Log in with an IAM role (e.g. EC2 role), no password', note: 'MySQL-family and PostgreSQL engines only (RDS MySQL, MariaDB, PostgreSQL; Aurora MySQL, PostgreSQL). IAM DB auth is for login, not encryption. The other option is username/password, stored in Secrets Manager' },
          { name: 'Security groups', pick: 'Control who reaches the DB port', note: 'Network-level access' },
          { name: 'Audit logs', pick: 'Keep DB logs long term', note: 'Send to CloudWatch Logs' },
        ],
      },
      {
        title: 'Events',
        rows: [
          { name: 'RDS event notifications', pick: 'Know about the DB instance itself: created, failover, snapshot, parameter change', note: 'Never about data changes. Up to 5 min delay. Sent to SNS or EventBridge' },
          { name: 'Invoke Lambda from the DB', pick: 'React to data, e.g. a new row sends a welcome email', note: 'RDS for PostgreSQL (and Aurora MySQL). Set up inside the DB. Needs a network path from the DB to Lambda + an IAM policy' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon Aurora', serviceId: 'aurora', diff: 'Also MySQL/PostgreSQL, but Aurora storage is shared over 3 AZs. Faster failover (<30 s), storage grows by itself, costs about 20% more.' },
      { name: 'RDS on EC2 (self-managed DB)', serviceId: 'ec2', diff: 'You patch, back up and fail over the DB yourself. Pick a DB on EC2 only when you need full control of the OS and the DB. If you need OS access but still want AWS to run backups and patching, pick RDS Custom instead.' },
      { name: 'Amazon DynamoDB', serviceId: 'dynamodb', diff: 'DynamoDB is NoSQL key-value, serverless, with a flexible schema. RDS is SQL, with joins and a fixed schema.' },
      { name: 'Amazon Redshift', serviceId: 'redshift', diff: 'Data warehouse for analytics (OLAP). RDS is for transactions (OLTP).' },
      { name: 'Amazon ElastiCache', serviceId: 'elasticache', diff: 'In-memory cache in front of RDS. No SQL. Not the source of truth.' },
    ],
    numbers: [
      { label: 'Read replicas', value: 'up to 15 (MySQL, MariaDB, PostgreSQL), up to 5 cross-region' },
      { label: 'Multi-AZ standby', value: '1 (instance deployment), 3 instances (cluster deployment)' },
      { label: 'Backup retention', value: '1-35 days, 0 disables' },
      { label: 'Point-in-time restore', value: 'up to 5 minutes ago' },
      { label: 'Storage auto scaling trigger', value: 'when free space is < 10% for 5+ min, and 6 h have passed since the last change' },
      { label: 'RDS Proxy', value: 'cuts failover time by up to 66%' },
      { label: 'Replica traffic cost', value: 'cross-AZ same region free, cross-region paid' },
      { label: 'Ports', value: 'MySQL/Aurora MySQL 3306, PostgreSQL 5432, SQL Server 1433, Oracle 1521' },
    ],
    tips: [
      'If the question says scale reads or reporting, pick Read Replicas. If it says HA or disaster recovery, pick Multi-AZ (the standby is never readable).',
      'If the question says Lambda opens too many DB connections, pick RDS Proxy.',
      'If the question says encrypt an existing unencrypted DB, take a snapshot, then copy or restore the snapshot as encrypted.',
      'If the question says OS access on Oracle or SQL Server, pick RDS Custom.',
      'If the question says avoid manual disk resizing, pick Storage Auto Scaling.',
      'If the question says all DB connections must use TLS, set rds.force_ssl (PostgreSQL). IAM DB auth does not encrypt anything.',
      'If the question is about DB lifecycle events, pick event notifications. If it is about data changes, invoke Lambda from the DB.',
    ],
    diagrams: ['rds-multi-az', 'rds-read-replicas', 'rds-proxy-lambda'],
    links: [
      { to: 'aurora', kind: 'alternative', label: 'cloud-native SQL' },
      { to: 'kms', kind: 'uses', label: 'encryption' },
      { to: 'secrets-manager', kind: 'uses', label: 'credentials' },
      { to: 'eventbridge', kind: 'sends', label: 'DB events' },
      { to: 'cloudwatch', kind: 'sends', label: 'logs' },
    ],
    aliases: ['Relational database', 'SQL', 'OLTP', 'RDS Proxy', 'RDS Custom', 'Multi-AZ', 'Read Replica', 'MySQL', 'PostgreSQL', 'MariaDB', 'Oracle', 'SQL Server', 'Db2'],
  },

  // ---------------------------------------------------------------- Aurora
  {
    id: 'aurora',
    name: 'Amazon Aurora',
    icon: 'Arch_Amazon-Aurora',
    job: 'database',
    home: 'subnet-private',
    status: 'full',
    notes: 'RDS & Aurora',
    touches: [
      { scope: 'az', why: 'Aurora storage keeps 6 copies across 3 AZs. The writer and the replicas sit in different AZs' },
      { scope: 'region', why: 'Global Database adds read-only clusters in other regions' },
    ],
    oneLine:
      'An AWS-built SQL database, compatible with MySQL and PostgreSQL. Compute and storage are separate. The storage grows by itself.',
    where:
      'An Aurora cluster runs in your VPC subnets (a DB subnet group). One shared storage volume spans 3 AZs in one region. ' +
      'Aurora is part of the RDS family, so it uses the same console, security and backups. Global Database stretches the cluster to other regions.',
    builtOn: {
      text: 'DB instances only do the compute. All data lives in the one shared cluster volume. A new replica just connects to that volume, so no data is copied.',
      parts: [{ name: 'DB instances (writer + replicas)' }, { name: 'Shared cluster volume (6 copies, 3 AZs)' }],
      diagrams: ['built-aurora-storage'],
    },
    variants: [
      {
        title: 'Endpoints (how apps connect)',
        rows: [
          { name: 'Writer endpoint', pick: 'All writes', note: 'Always points to the current master, even after failover. AWS docs call the writer endpoint the "cluster endpoint"' },
          { name: 'Reader endpoint', pick: 'Reads spread over all replicas', note: 'Balances per connection, not per query. Also includes new auto-scaled replicas' },
          { name: 'Custom endpoint', pick: 'Send one workload to a subset, e.g. big replicas for analytics', note: 'You can make several custom endpoints for different jobs. Then the reader endpoint is usually not used' },
          { name: 'Instance endpoint', pick: 'Rarely: talk to one exact instance', note: 'Apps should use writer/reader endpoints' },
        ],
      },
      {
        title: 'Capacity',
        rows: [
          { name: 'Provisioned instances', pick: 'Steady, known load', note: 'You pick the instance class. 1 writer + up to 15 replicas' },
          { name: 'Aurora Replicas auto scaling', pick: 'Read load goes up and down', note: 'Target metric, e.g. 60% CPU or connections. Min/max replicas (1-15)' },
          { name: 'Aurora Serverless (v2)', pick: 'Infrequent, intermittent or unpredictable load', note: 'Set min and max ACU (Aurora Capacity Unit), no instance type. Pay per second' },
          { name: 'Local write forwarding', pick: 'App writes to a replica by mistake or by design', note: 'Replica forwards the write to the writer' },
          { name: 'Failover priority (tier)', pick: 'Choose which replica becomes the new writer', note: 'Tier 0 (highest) to 15. If replicas share a tier, the biggest instance wins. Give the big replica tier 0' },
        ],
      },
      {
        title: 'Storage configuration',
        rows: [
          { name: 'Aurora Standard', pick: 'Moderate I/O, lowest cost', note: 'Pay for I/O requests' },
          { name: 'Aurora I/O-Optimized', pick: 'High I/O workloads', note: 'Better price when I/O is a big part of the bill' },
        ],
      },
      {
        title: 'Across regions',
        rows: [
          { name: 'Cross-region read replica', pick: 'Simple DR', note: 'Works, but Global Database is the recommended way' },
          { name: 'Aurora Global Database', pick: 'Low-latency global reads + DR, RTO < 1 min', note: '1 primary region (read/write) + up to 10 read-only regions, 16 replicas each. Storage-level replication, lag < 1 s' },
        ],
      },
      {
        title: 'Special features',
        rows: [
          { name: 'Database cloning', pick: 'Staging copy from production, fast', note: 'Copy-on-write: the clone shares the production data at first. Faster than snapshot + restore' },
          { name: 'Backtrack', pick: 'Rewind data to a time without restoring a backup', note: 'You can rewind again and again (to 4 PM, then to 5 PM)' },
          { name: 'Aurora Machine Learning', pick: 'ML predictions from SQL (fraud, sentiment, recommendations)', note: 'Calls SageMaker AI or Comprehend. No ML skills needed' },
          { name: 'Babelfish for Aurora PostgreSQL', pick: 'Move SQL Server apps with little code change', note: 'Babelfish understands T-SQL (the SQL Server query language). Move the data with AWS SCT + DMS' },
        ],
      },
      {
        title: 'Backup and restore',
        rows: [
          { name: 'Automated backups', pick: 'Point-in-time restore inside retention', note: '1-35 days. Cannot be disabled (unlike RDS)' },
          { name: 'Manual snapshot', pick: 'Keep a copy as long as you want', note: 'Restore always makes a new cluster' },
          { name: 'Restore from S3 (Percona XtraBackup)', pick: 'Move an on-premises MySQL backup into Aurora MySQL', note: 'Percona XtraBackup is the only supported tool' },
        ],
      },
      {
        title: 'Migrating into Aurora',
        rows: [
          { name: 'RDS MySQL/PostgreSQL: snapshot', pick: 'Fast and simple, downtime OK', note: 'Restore the RDS snapshot as Aurora' },
          { name: 'RDS MySQL/PostgreSQL: Aurora Read Replica', pick: 'Less downtime', note: 'Promote the replica when replica lag reaches 0. Slower than the snapshot way, and may cost network fees' },
          { name: 'External MySQL', pick: 'From on-premises or EC2', note: 'Back up with Percona XtraBackup, put the file in S3, then restore into Aurora. Or use mysqldump (slow). Or use DMS for continuous copy' },
          { name: 'External PostgreSQL', pick: 'From on-premises or EC2', note: 'Put a backup in S3, then import the backup with the aws_s3 extension. Or use DMS' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon RDS', serviceId: 'rds', diff: 'RDS uses an instance + EBS disk, and you size the storage. The RDS Multi-AZ standby cannot be read. Aurora has shared 6-copy storage, and Aurora replicas are readable and fail over in < 30 s.' },
      { name: 'RDS Multi-AZ vs Aurora replicas', serviceId: 'rds', diff: 'An RDS standby is for HA only. An Aurora replica serves reads AND is a failover target.' },
      { name: 'Amazon DocumentDB', serviceId: 'documentdb', diff: 'Same cluster design as Aurora, but a MongoDB-compatible JSON document DB.' },
      { name: 'DynamoDB global tables', serviceId: 'dynamodb', diff: 'Active-active: you can write in every region. Aurora Global Database writes in one primary region only.' },
      { name: 'Amazon QLDB (retired)', diff: 'Ledger DB, support ended 31 July 2025. AWS now points ledger/audit cases to Aurora PostgreSQL.' },
    ],
    numbers: [
      { label: 'Storage copies', value: '6 copies across 3 AZs. Write needs 4 of 6, read needs 3 of 6' },
      { label: 'Storage size', value: 'starts at 10 GB, grows up to 256 TiB in 10 GB steps' },
      { label: 'Read replicas', value: 'up to 15, lag usually < 10 ms' },
      { label: 'Failover', value: 'under 30 s on average' },
      { label: 'Performance', value: 'about 5x RDS MySQL, 3x RDS PostgreSQL' },
      { label: 'Cost', value: 'about 20% more than RDS' },
      { label: 'Global Database', value: 'up to 10 secondary regions, 16 replicas each, lag < 1 s, RTO < 1 min' },
      { label: 'Backup retention', value: '1-35 days, cannot disable' },
    ],
    tips: [
      'If the question says cross-region replication under 1 s, or DR with RTO under 1 min, pick Aurora Global Database.',
      'If the question says an unpredictable or occasional SQL workload with no capacity planning, pick Aurora Serverless.',
      'If the question says a fast test copy of production with no impact, pick Aurora cloning, not snapshot restore.',
      'If the question says undo a bad change without restoring a backup, pick Backtrack.',
      'If the question says run analytics on only a few big replicas, pick a custom endpoint.',
      'If the question says move a SQL Server app to PostgreSQL with little code change, pick Babelfish.',
      'If the question says too many Lambda connections to Aurora, still pick RDS Proxy (RDS Proxy works for Aurora too).',
      'If the question says control which replica is promoted on failover, pick the failover priority tier (tier 0 goes first).',
    ],
    diagrams: ['aurora-endpoints', 'aurora-global', 'aurora-clone'],
    links: [
      { to: 'kms', kind: 'uses', label: 'encryption' },
      { to: 'sagemaker', kind: 'uses', label: 'Aurora ML' },
      { to: 'comprehend', kind: 'uses', label: 'Aurora ML' },
      { to: 'lambda', kind: 'sends', label: 'invoke from DB' },
      { to: 's3', kind: 'uses', label: 'restore from S3' },
    ],
    aliases: ['Aurora Serverless', 'Aurora Global Database', 'Global Aurora', 'Aurora MySQL', 'Aurora PostgreSQL', 'Babelfish', 'Backtrack', 'ACU', 'I/O-Optimized', 'cluster endpoint'],
  },

  // ---------------------------------------------------------------- DynamoDB
  {
    id: 'dynamodb',
    name: 'Amazon DynamoDB',
    icon: 'Arch_Amazon-DynamoDB',
    job: 'database',
    home: 'region',
    status: 'full',
    notes: 'DynamoDB',
    touches: [
      { scope: 'subnet-private', why: 'A DAX cache cluster runs inside your VPC subnets' },
      { scope: 'az', why: 'Data is copied across several AZs by default' },
    ],
    oneLine:
      'A serverless NoSQL key-value database from AWS. Latency stays at single-digit milliseconds at any scale. You create tables, not servers.',
    where:
      'DynamoDB is a regional service, outside your VPC. You reach DynamoDB over the internet or through a VPC endpoint. Data is copied across AZs for you. ' +
      'Global tables copy a table to other regions. DAX (the DynamoDB cache) is the only part that runs in your VPC.',
    builtOn: {
      text:
        'A table is split into partitions (slices of storage). DynamoDB hashes the partition key to pick the partition for each item. Each write is copied to 3 AZs. ' +
        'In the default (eventual) mode, global tables copy changes by reading each replica table\'s DynamoDB Stream, so Streams must stay on.',
      parts: [{ name: 'Partitions (picked by partition key hash)' }, { name: 'Copies in 3 AZs' }, { name: 'DynamoDB Streams' }],
      diagrams: ['built-dynamodb-partitions'],
    },
    variants: [
      {
        title: 'Capacity modes',
        rows: [
          { name: 'Provisioned (default)', pick: 'Predictable load that changes smoothly, cost saving', note: 'You set RCU / WCU (read / write capacity units per second). Optional auto scaling: min, max, target %' },
          { name: 'On-Demand', pick: 'Unknown load, sudden steep spikes, or very few requests', note: 'No RCU/WCU to plan. Pay per request' },
        ],
      },
      {
        title: 'Table classes',
        rows: [
          { name: 'Standard', pick: 'Data read and written often' },
          { name: 'Standard-Infrequent Access', short: 'Standard-IA', pick: 'Data rarely read, storage is the main cost' },
        ],
      },
      {
        title: 'Add-ons',
        rows: [
          { name: 'DynamoDB Accelerator', short: 'DAX', pick: 'Read-heavy table, need microseconds, no code change', note: 'In-memory cache cluster, same DynamoDB API. Default item TTL 5 min' },
          { name: 'Global tables', pick: 'Read AND write in several regions, low latency everywhere', note: 'Active-active, two-way replication. Uses DynamoDB Streams underneath' },
          { name: 'Time to Live', short: 'TTL', pick: 'Auto-delete old items: sessions, keep only recent data', note: 'You add an expiry timestamp attribute (Unix epoch). A background job deletes expired items later' },
        ],
      },
      {
        title: 'Change capture (streams)',
        rows: [
          { name: 'DynamoDB Streams', pick: 'Trigger Lambda on create/update/delete', note: '24 h retention, few consumers. Read the stream with Lambda or the Kinesis Adapter (KCL)' },
          { name: 'Kinesis Data Streams', pick: 'Longer retention, many consumers, Firehose to S3/Redshift/OpenSearch', note: 'Up to 1 year retention' },
        ],
      },
      {
        title: 'Backup and S3',
        rows: [
          { name: 'Point-in-time recovery', short: 'PITR', pick: 'Restore to any second in the last 35 days', note: 'Optional. A restore makes a new table' },
          { name: 'On-demand backup', pick: 'Keep a backup until you delete it', note: 'No performance impact. A restore makes a new table' },
          { name: 'AWS Backup', pick: 'Lifecycle rules and cross-region copy for DR' },
          { name: 'Export to S3', pick: 'Analytics (Athena), audit snapshot, ETL', note: 'Needs PITR. Uses no read capacity. Output format: DynamoDB JSON or ION' },
          { name: 'Import from S3', pick: 'Load CSV, JSON or ION into a new table', note: 'Uses no write capacity. Errors go to CloudWatch Logs' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon RDS / Aurora', serviceId: 'rds', diff: 'RDS/Aurora: SQL, joins, fixed schema. DynamoDB: flexible schema, key lookups, serverless.' },
      { name: 'Amazon ElastiCache', serviceId: 'elasticache', diff: 'Both can hold sessions. ElastiCache is in-memory and needs code changes. DAX is a cache made only for DynamoDB, with no code change.' },
      { name: 'Amazon Keyspaces', serviceId: 'keyspaces', diff: 'Same capacity modes as DynamoDB, but Keyspaces uses the Cassandra API and CQL queries.' },
      { name: 'Amazon DocumentDB', serviceId: 'documentdb', diff: 'Also NoSQL, but DocumentDB uses the MongoDB API and stores JSON documents in a cluster you size.' },
      { name: 'Amazon S3', serviceId: 's3', diff: 'S3 holds big objects. A DynamoDB item is max 400 KB, so store the file in S3 and the file\'s metadata in DynamoDB.' },
      { name: 'Aurora Global Database', serviceId: 'aurora', diff: 'Aurora Global Database writes in one region only. DynamoDB global tables write in every region.' },
    ],
    numbers: [
      { label: 'Max item size', value: '400 KB' },
      { label: 'Latency', value: 'single-digit ms; with DAX, microseconds' },
      { label: 'DAX default TTL', value: '5 minutes' },
      { label: 'DynamoDB Streams retention', value: '24 hours' },
      { label: 'Kinesis Data Streams retention', value: 'up to 1 year' },
      { label: 'PITR window', value: '35 days' },
    ],
    tips: [
      'If the question says the schema must change fast or be flexible, pick DynamoDB over RDS.',
      'If the question says traffic jumps from 1,000 to 1 million in under a minute, pick On-Demand.',
      'If the question says cache DynamoDB with no code change, pick DAX. If it says cache aggregated results, pick ElastiCache.',
      'If the question says multi-region active-active writes, pick global tables.',
      'If the question says auto-expire sessions or old rows, pick TTL.',
      'If the question says query table data with Athena, pick Export to S3 (needs PITR, uses no read capacity).',
    ],
    diagrams: ['dynamodb-dax', 'dynamodb-streams', 'dynamodb-global-tables'],
    links: [
      { to: 'lambda', kind: 'sends', label: 'Streams trigger' },
      { to: 'kinesis-data-streams', kind: 'sends', label: 'change stream' },
      { to: 's3', kind: 'sends', label: 'export' },
      { to: 'iam', kind: 'uses', label: 'access control' },
      { to: 'backup', kind: 'uses', label: 'cross-region copy' },
    ],
    aliases: ['NoSQL', 'key-value', 'DynamoDB Streams', 'Global Tables', 'RCU', 'WCU', 'PITR'],
  },

  // ---------------------------------------------------------------- ElastiCache
  {
    id: 'elasticache',
    name: 'Amazon ElastiCache',
    icon: 'Arch_Amazon-ElastiCache',
    job: 'database',
    home: 'subnet-private',
    status: 'full',
    notes: 'ElastiCache',
    touches: [
      { scope: 'az', why: 'Valkey/Redis OSS can keep a replica in another AZ with auto-failover' },
      { scope: 'onprem', why: 'ElastiCache can run on AWS Outposts' },
    ],
    oneLine:
      'A managed in-memory cache (Valkey, Redis OSS or Memcached). Reads take under a millisecond. ElastiCache takes load off your database and holds user sessions.',
    where:
      'ElastiCache runs in your VPC, in a cache subnet group you choose. You protect the cache with security groups. ' +
      'As with RDS, AWS patches and monitors the cache, but you pick the node type (unless you use serverless).',
    variants: [
      {
        title: 'Engines',
        rows: [
          { name: 'Valkey', pick: 'Default choice now (AWS recommended)', note: 'Open-source fork of Redis, same features' },
          { name: 'Redis OSS', pick: 'HA, backups, persistence, sorted sets (leaderboards)', note: 'Multi-AZ auto-failover, read replicas, AOF persistence, backup/restore' },
          { name: 'Memcached', pick: 'Simple cache, multi-threaded, sharded over nodes', note: 'No replication, no HA, no persistence. Backup only in serverless mode' },
        ],
      },
      {
        title: 'Deployment',
        rows: [
          { name: 'Serverless', pick: 'No node sizing', note: 'AWS scales the cache for you' },
          { name: 'Node-based cluster', pick: 'You choose node type and count' },
          { name: 'Cluster mode disabled (Valkey/Redis)', pick: 'One shard is enough', note: '1 primary + up to 5 read replicas. Primary endpoint writes, reader endpoint reads' },
          { name: 'Cluster mode enabled (Valkey/Redis)', pick: 'Data too big or too busy for one shard', note: 'Many shards across nodes' },
        ],
      },
      {
        title: 'Loading patterns',
        rows: [
          { name: 'Lazy loading', pick: 'Cache only what is read', note: 'Data is loaded on a cache miss. Cached data can be stale' },
          { name: 'Write-through', pick: 'Cache must never be stale', note: 'Update cache on every DB write' },
          { name: 'Session store', pick: 'Stateless app servers, user stays logged in', note: 'Sessions expire with TTL' },
        ],
      },
      {
        title: 'Security',
        rows: [
          { name: 'IAM authentication', pick: 'Valkey or Redis OSS 7+', note: 'Not for Memcached. Without IAM auth, IAM policies only cover AWS API calls' },
          { name: 'Redis AUTH (password/token)', pick: 'Extra password on top of security groups', note: 'Needs in-flight encryption (TLS) turned on. Instead of an AUTH token, you can use role-based access control: users in user groups, each with an access string' },
          { name: 'SASL', pick: 'Memcached authentication', note: 'Just remember the name' },
          { name: 'Encryption', pick: 'TLS in flight, KMS at rest' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'DynamoDB Accelerator (DAX)', serviceId: 'dynamodb', diff: 'DAX is a cache only for DynamoDB, with no code change. ElastiCache works with any DB but needs code changes.' },
      { name: 'RDS Read Replicas', serviceId: 'rds', diff: 'Read replicas also take reads off the DB, but they are full SQL copies. Replicas answer in milliseconds, not sub-ms.' },
      { name: 'Amazon CloudFront', serviceId: 'cloudfront', diff: 'Caches web content at edge locations near users, not DB query results.' },
      { name: 'DynamoDB with TTL', serviceId: 'dynamodb', diff: 'DynamoDB with TTL is also a session store, but serverless and durable, with no cache invalidation work.' },
    ],
    numbers: [
      { label: 'Read latency', value: 'sub-millisecond' },
      { label: 'Read replicas (cluster mode disabled)', value: '1 primary + up to 5' },
      { label: 'IAM auth', value: 'Valkey / Redis OSS 7 and above' },
    ],
    tips: [
      'ElastiCache needs app code changes. If the question says caching with "no code change", do not pick ElastiCache (pick DAX for DynamoDB).',
      'If the question says real-time gaming leaderboard, pick Valkey/Redis sorted sets.',
      'If the question says make app servers stateless or keep users logged in, pick a session store in ElastiCache.',
      'If the question says the cache must never be stale, pick write-through. If it says only cache what is read, pick lazy loading.',
      'If the question needs HA, replication or backups, pick Redis/Valkey, not Memcached.',
      'You cannot query ElastiCache with SQL.',
    ],
    diagrams: ['elasticache-lazy-loading', 'elasticache-sessions'],
    links: [
      { to: 'rds', kind: 'front', label: 'caches queries' },
      { to: 'aurora', kind: 'front', label: 'caches queries' },
      { to: 'kms', kind: 'uses', label: 'encryption at rest' },
    ],
    aliases: ['Redis', 'Valkey', 'Memcached', 'cache', 'session store', 'leaderboard'],
  },

  // ---------------------------------------------------------------- DocumentDB
  {
    id: 'documentdb',
    name: 'Amazon DocumentDB',
    icon: 'Arch_Amazon-DocumentDB',
    job: 'database',
    home: 'subnet-private',
    status: 'full',
    notes: 'Other Databases & Choosing a DB',
    touches: [{ scope: 'az', why: 'Data is copied across 3 AZs, like Aurora' }],
    oneLine: 'A managed MongoDB-compatible document database. DocumentDB stores, queries and indexes JSON. Think of it as "Aurora for MongoDB".',
    where: 'A DocumentDB cluster runs in your VPC subnets, in one region. Storage grows by itself.',
    builtOn: {
      text:
        'Compute and storage are separate. Up to 16 instances share one cluster volume (the shared storage), but only the primary instance writes. ' +
        'The cluster volume keeps 6 copies over 3 AZs, so even a cluster with a single instance is durable.',
      parts: [{ name: 'Instances (1 primary + up to 15 replicas)' }, { name: 'Cluster volume (6 copies, 3 AZs)' }],
      diagrams: ['built-documentdb-cluster-volume'],
    },
    lookAlikes: [
      { name: 'Amazon DynamoDB', serviceId: 'dynamodb', diff: 'Also NoSQL, but AWS-only key-value API, serverless, no cluster. Pick DocumentDB when the app speaks MongoDB.' },
      { name: 'Amazon Aurora', serviceId: 'aurora', diff: 'Same cluster and storage design as DocumentDB, but Aurora is relational SQL.' },
      { name: 'Amazon Keyspaces', serviceId: 'keyspaces', diff: 'Also a managed open-source NoSQL, but for Cassandra (CQL).' },
      { name: 'Amazon Neptune', serviceId: 'neptune', diff: 'Neptune stores a graph of relationships, not JSON documents.' },
    ],
    numbers: [
      { label: 'Replication', value: '3 AZs' },
      { label: 'Storage growth', value: 'automatic, 10 GB steps' },
      { label: 'Scale', value: 'millions of requests per second' },
    ],
    tips: [
      'If the question says MongoDB, pick DocumentDB.',
      'If the question says only "NoSQL", pick DocumentDB or DynamoDB. MongoDB or JSON documents point to DocumentDB. Key-value or serverless point to DynamoDB.',
    ],
    diagrams: ['documentdb-migrate'],
    links: [
      { to: 'dynamodb', kind: 'alternative', label: 'NoSQL' },
    ],
    aliases: ['MongoDB', 'document database', 'JSON'],
  },

  // ---------------------------------------------------------------- Neptune
  {
    id: 'neptune',
    name: 'Amazon Neptune',
    icon: 'Arch_Amazon-Neptune',
    job: 'database',
    home: 'subnet-private',
    status: 'full',
    notes: 'Other Databases & Choosing a DB',
    touches: [{ scope: 'az', why: 'Data is copied across 3 AZs, and read replicas sit in other AZs' }],
    oneLine: 'A managed graph database for highly connected data, like users, friends and likes. Queries over billions of relationships take milliseconds.',
    where: 'A Neptune cluster runs in your VPC subnets, in one region. The cluster can have up to 15 read replicas.',
    builtOn: {
      text:
        'Compute and storage are separate. Graph data lives in one cluster volume, copied across 3 AZs. ' +
        'A new read replica just connects to that volume, so no data is copied.',
      parts: [{ name: 'DB instances (writer + read replicas)' }, { name: 'Cluster volume (copies in 3 AZs)' }],
      diagrams: ['built-neptune-cluster-volume'],
    },
    variants: [
      {
        title: 'Features',
        rows: [
          { name: 'Neptune Streams', pick: 'Act on every graph change: notify, sync to S3 / OpenSearch / ElastiCache, copy to another region', note: 'Records are ordered, with no duplicates. You read the stream over an HTTP REST API' },
          { name: 'Backups', pick: 'Point-in-time recovery', note: 'Continuous backup to S3, plus manual snapshots' },
          { name: 'Encryption', pick: 'At rest with KMS, in transit with HTTPS (TLS)' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon RDS / Aurora', serviceId: 'rds', diff: 'SQL joins work when there are only a few links. Deep "friends of friends" queries need a graph, so pick Neptune.' },
      { name: 'Amazon DocumentDB', serviceId: 'documentdb', diff: 'DocumentDB stores JSON documents (MongoDB), not relationships.' },
      { name: 'Amazon OpenSearch Service', serviceId: 'opensearch', diff: 'OpenSearch does free-text search, not relationship queries. Neptune Streams can feed OpenSearch.' },
    ],
    numbers: [
      { label: 'Replication', value: '3 AZs' },
      { label: 'Read replicas', value: 'up to 15' },
      { label: 'Query latency', value: 'milliseconds' },
    ],
    tips: [
      'If the question says graph database, social network or knowledge graph, pick Neptune.',
      'If the question says fraud detection or recommendations on connected data, pick Neptune.',
      'If the question says a stream of graph changes, pick Neptune Streams.',
      'If the question says a graph DB that must be durable and secure, pick Neptune: PITR, continuous backup to S3, encryption at rest and in transit.',
    ],
    diagrams: ['neptune-graph'],
    links: [
      { to: 'opensearch', kind: 'sends', label: 'Neptune Streams' },
    ],
    aliases: ['graph database', 'social network', 'knowledge graph'],
  },

  // ---------------------------------------------------------------- Keyspaces
  {
    id: 'keyspaces',
    name: 'Amazon Keyspaces (for Apache Cassandra)',
    icon: 'Arch_Amazon-Keyspaces',
    job: 'database',
    home: 'region',
    status: 'full',
    notes: 'Other Databases & Choosing a DB',
    oneLine: 'Serverless, managed Apache Cassandra. You query Keyspaces with CQL (Cassandra Query Language). Latency is single-digit milliseconds.',
    where: 'Keyspaces is regional and serverless, so there is no cluster and no subnet to manage. Data is copied 3 times across AZs. Tables scale up and down by themselves.',
    variants: [
      {
        title: 'Capacity modes (same idea as DynamoDB)',
        rows: [
          { name: 'On-demand', pick: 'Unknown or spiky traffic', note: 'Pay per request' },
          { name: 'Provisioned with auto scaling', pick: 'Predictable traffic, lower cost' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon DynamoDB', serviceId: 'dynamodb', diff: 'Same serverless style and capacity modes, but DynamoDB API. Pick Keyspaces when the app uses Cassandra/CQL.' },
      { name: 'Amazon DocumentDB', serviceId: 'documentdb', diff: 'DocumentDB is managed MongoDB, not Cassandra.' },
      { name: 'Amazon Timestream', serviceId: 'timestream', diff: 'Both are used for IoT/time data. Timestream is built only for time series, with SQL, a memory tier and a cheap tier.' },
      { name: 'Cassandra on EC2 (Partition placement)', serviceId: 'ec2', diff: 'Self-managed Cassandra on EC2 servers. Keyspaces removes the servers.' },
    ],
    numbers: [
      { label: 'Replication', value: '3 copies across AZs' },
      { label: 'PITR', value: 'up to 35 days' },
      { label: 'Latency', value: 'single-digit ms' },
    ],
    tips: [
      'If the question says Apache Cassandra or CQL, pick Keyspaces.',
      'Keyspaces has encryption, backups and point-in-time recovery up to 35 days.',
    ],
    links: [
      { to: 'dynamodb', kind: 'alternative', label: 'serverless NoSQL' },
    ],
    aliases: ['Cassandra', 'CQL', 'wide-column'],
  },

  // ---------------------------------------------------------------- Timestream
  {
    id: 'timestream',
    name: 'Amazon Timestream',
    icon: 'Arch_Amazon-Timestream',
    job: 'database',
    home: 'region',
    status: 'full',
    notes: 'Other Databases & Choosing a DB',
    oneLine: 'A serverless time-series database. Timestream stores time-stamped events (IoT, metrics). For this kind of data, Timestream is faster and cheaper than a relational DB.',
    where: 'Timestream is regional and serverless, and scales by itself. Recent data is kept in memory. Older data is moved to a cheaper tier.',
    variants: [
      {
        title: 'Storage tiers',
        rows: [
          { name: 'Memory store', pick: 'Recent data, fast queries' },
          { name: 'Magnetic / cost-optimized store', pick: 'Historical data, cheap' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon Keyspaces', serviceId: 'keyspaces', diff: 'Keyspaces is Cassandra, a general wide-column DB. Timestream is purpose-built for time series, with SQL.' },
      { name: 'Amazon DynamoDB', serviceId: 'dynamodb', diff: 'DynamoDB is general key-value, with no built-in time-series functions or tiering.' },
      { name: 'Amazon Redshift', serviceId: 'redshift', diff: 'Redshift is a data warehouse for all business data, not a live time-series store.' },
      { name: 'Amazon CloudWatch metrics', serviceId: 'cloudwatch', diff: 'CloudWatch metrics monitor AWS resources. Timestream stores your own app/IoT time data.' },
    ],
    numbers: [
      { label: 'Scale', value: 'trillions of events per day' },
    ],
    tips: [
      'If the question says time series, IoT sensor readings or time-stamped events, pick Timestream.',
      'Timestream has full SQL, scheduled queries and time-series functions.',
      'Timestream ingests from IoT Core, Kinesis Data Streams (via Lambda or Flink), MSK (via Flink) and Prometheus. Read the data with QuickSight, Grafana, SageMaker or JDBC.',
    ],
    links: [
      { to: 'flink', kind: 'uses', label: 'ingest' },
      { to: 'quicksight', kind: 'sends', label: 'dashboards' },
      { to: 'grafana', kind: 'sends', label: 'dashboards' },
    ],
    aliases: ['time series', 'IoT data'],
  },
];
