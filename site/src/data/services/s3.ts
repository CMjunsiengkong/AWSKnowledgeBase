import type { Service } from '../../types';

export const s3: Service = {
  id: 's3',
  name: 'Amazon Simple Storage Service',
  short: 'S3',
  icon: 'Arch_Amazon-Simple-Storage-Service',
  job: 'storage',
  home: 'region',
  status: 'full',
  notes: 'S3',
  aliases: ['bucket', 'glacier', 'storage class', 'lifecycle', 'replication', 'crr', 'srr'],
  touches: [
    { scope: 'edge', why: 'Transfer Acceleration uploads through edge locations; CloudFront serves S3 files from the edge' },
    { scope: 'vpc', why: 'A gateway endpoint lets private subnets reach S3 without the internet' },
    { scope: 'az', why: 'One Zone-IA and S3 Express One Zone keep data in a single AZ' },
  ],
  oneLine: 'Store any number of files ("objects") in "buckets". Very durable, scales without limit, reached over HTTPS.',
  where:
    'A bucket lives in one region. Most storage classes copy data across 3 or more AZs; One Zone-IA and Express One Zone use one AZ. ' +
    'It is not inside your VPC: reach it over the internet, or privately through a VPC endpoint.',
  variants: [
    {
      title: 'Storage classes',
      rows: [
        { name: 'S3 Standard', pick: 'Data used often', note: '99.99% available. No minimum time. Default' },
        { name: 'S3 Standard-IA', pick: 'Used rarely, but must be fast when needed (backups, DR)', note: '99.9%. 30-day minimum. Fee per GB read' },
        { name: 'S3 One Zone-IA', pick: 'Rare use, and you can re-create it (thumbnails, 2nd copy)', note: '99.5%. One AZ: lost if that AZ is destroyed. 30-day minimum' },
        { name: 'S3 Glacier Instant Retrieval', pick: 'Archive read about once a quarter, needs milliseconds', note: '90-day minimum' },
        { name: 'S3 Glacier Flexible Retrieval', pick: 'Archive, can wait minutes to hours', note: '90-day minimum. Expedited 1-5 min, Standard 3-5 h, Bulk 5-12 h (free)' },
        { name: 'S3 Glacier Deep Archive', pick: 'Cheapest. Keep for years, rarely read', note: '180-day minimum. Standard 12 h, Bulk 48 h' },
        { name: 'S3 Intelligent-Tiering', pick: 'You do not know how often data is used', note: 'Moves objects between tiers by itself. Small monthly monitoring fee, no read fee' },
        { name: 'S3 Express One Zone', pick: 'Single-digit millisecond speed next to your compute (ML, HPC)', note: 'Directory bucket in one AZ you pick. Up to 10x faster than Standard' },
      ],
    },
    {
      title: 'Copying data between buckets',
      rows: [
        { name: 'Cross-Region Replication', short: 'CRR', pick: 'Compliance, lower latency in another region, DR', note: 'Versioning on both buckets. Async. Can cross accounts' },
        { name: 'Same-Region Replication', short: 'SRR', pick: 'Combine logs, copy prod data to test', note: 'Same rules as CRR' },
        { name: 'S3 Batch Replication', pick: 'Copy objects that existed before replication was turned on', note: 'Replication only copies new objects by itself' },
      ],
    },
    {
      title: 'Speed features',
      rows: [
        { name: 'Multipart upload', pick: 'Big files', note: 'Advised above 100 MB, required above 5 GB. Parts upload in parallel' },
        { name: 'Transfer Acceleration', pick: 'Upload from far away', note: 'Upload to the nearest edge location, then over the AWS network' },
        { name: 'Byte-range fetches', pick: 'Faster downloads, or read only the file header', note: 'Parallel GETs of parts of a file' },
        { name: 'S3 Select', pick: 'Old exam answer only', note: 'Filters data in S3. No longer open to new customers' },
      ],
    },
    {
      title: 'Tools around buckets',
      rows: [
        { name: 'Lifecycle rules', pick: 'Move objects to cheaper classes or delete them by age', note: 'Transition + expiration. Scope by prefix or tag' },
        { name: 'Event Notifications', pick: 'Do something when a file arrives (e.g. make a thumbnail)', note: 'To SNS, SQS, Lambda; or everything to EventBridge' },
        { name: 'Batch Operations', pick: 'One action on millions of existing objects', note: 'E.g. encrypt all old objects. List from S3 Inventory, filter with Athena' },
        { name: 'Storage Lens', pick: 'See storage use and risks across the whole organization', note: 'Free metrics 14 days, paid 15 months' },
        { name: 'Requester Pays', pick: 'Others download your big dataset at their cost', note: 'Requester must be a signed-in AWS user' },
      ],
    },
    {
      title: 'Access and delete protection',
      rows: [
        { name: 'Access Points', pick: 'Many apps or teams share one bucket', note: 'Each access point has its own name and policy, e.g. one prefix only. Keeps the bucket policy small' },
        { name: 'Versioning', pick: 'Protect from accidental delete or overwrite', note: 'Keeps every version. Overwrite = new version. Delete = delete marker. Once on, can only suspend' },
        { name: 'MFA Delete', pick: 'Extra guard on top of versioning', note: 'MFA needed to delete a version forever or change versioning state. Root user turns it on' },
      ],
    },
    {
      title: 'Encryption at rest',
      rows: [
        { name: 'SSE-S3', pick: 'Default: every new object, no setup', note: 'AWS owns and rotates the key. You cannot control or audit rotation' },
        { name: 'SSE-KMS', pick: 'You must control the key, rotation or audit key use', note: 'Your KMS key. Key policy + CloudTrail log of each use. KMS request cost' },
        { name: 'SSE-C', pick: 'You keep the key outside AWS', note: 'Send the key with every request, HTTPS only. S3 does not store it' },
      ],
    },
  ],
  lookAlikes: [
    { name: 'Amazon EBS', serviceId: 'ebs', diff: 'A disk for one EC2 instance in one AZ. S3 is reached over HTTPS by anyone allowed.' },
    { name: 'Amazon EFS', serviceId: 'efs', diff: 'A shared folder (NFS) mounted by many Linux instances. S3 is objects, not a file system.' },
    { name: '"Amazon Glacier"', diff: 'Now just S3 storage classes (Glacier Instant / Flexible / Deep Archive).' },
    { name: 'Amazon DynamoDB', serviceId: 'dynamodb', diff: 'For many small items queried fast. S3 is for big objects.' },
    { name: 'Mountpoint for Amazon S3', diff: 'Open-source Linux client that mounts a bucket as a folder. Not POSIX: no file locking, no Windows. Not a shared file system; for that use EFS or FSx.' },
  ],
  numbers: [
    { label: 'Durability', value: '11 nines (99.999999999%), all classes' },
    { label: 'Max object size', value: '50 TB' },
    { label: 'Multipart upload', value: 'advised > 100 MB, required > 5 GB' },
    { label: 'Speed per prefix', value: '3,500 PUT/COPY/POST/DELETE + 5,500 GET/HEAD per second' },
    { label: 'First byte', value: '100-200 ms' },
    { label: 'Minimum days', value: 'IA 30, Glacier Instant/Flexible 90, Deep Archive 180' },
    { label: 'Object tags', value: 'up to 10' },
  ],
  tips: [
    'EC2 to S3 = IAM role. Another account = bucket policy AND an IAM policy in their account. Public site needs Block Public Access off AND a public bucket policy.',
    'Delete without a version ID = delete marker (can undo). Delete a version ID = gone forever.',
    'Replication needs versioning on both sides, copies only new objects, never chains.',
    'Encrypt all existing objects = S3 Inventory + Athena + Batch Operations.',
    'Upload far away = Transfer Acceleration. Big files = multipart.',
    'Storage Class Analysis only advises Standard -> Standard-IA.',
    'Many teams on one bucket, bucket policy too big -> S3 Access Points.',
    'Stop accidental deletes -> Versioning (+ MFA Delete).',
    'Must control or audit key rotation -> SSE-KMS, not the SSE-S3 default.',
    'One-time bucket-to-bucket copy -> aws s3 sync: copies only missing or changed objects, safe to rerun, current versions only. Console copy = small data only.',
  ],
  diagrams: ['s3-static-site', 's3-events', 's3-replication-lifecycle', 's3-access-points'],
  links: [
    { to: 'sqs', kind: 'sends', label: 'event' },
    { to: 'sns', kind: 'sends', label: 'event' },
    { to: 'lambda', kind: 'sends', label: 'event' },
    { to: 'eventbridge', kind: 'sends', label: 'all events' },
  ],
};
