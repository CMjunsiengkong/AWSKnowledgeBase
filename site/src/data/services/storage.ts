import type { Service } from '../../types';

export const storageServices: Service[] = [
  // ---------- EBS ----------
  {
    id: 'ebs',
    name: 'Amazon Elastic Block Store',
    short: 'EBS',
    icon: 'Arch_Amazon-Elastic-Block-Store',
    job: 'storage',
    home: 'az',
    status: 'full',
    notes: 'EBS',
    aliases: ['volume', 'block storage', 'snapshot', 'gp2', 'gp3', 'io1', 'io2', 'st1', 'sc1', 'Provisioned IOPS', 'PIOPS', 'Recycle Bin', 'FSR'],
    touches: [
      { scope: 'region', why: 'Snapshots belong to the region, not one AZ: restore them into any AZ, or copy them to another region' },
    ],
    oneLine: 'A network disk ("volume") for an EC2 instance. Data stays after the instance stops or is terminated.',
    where:
      'A volume is locked to one AZ: a volume in us-east-1a cannot attach to an instance in us-east-1b. ' +
      'To move it to another AZ or region: take a snapshot, then create a new volume from it there. ' +
      'Normally one instance at a time; one instance can have many volumes.',
    builtOn: {
      text:
        'Snapshots are stored in Amazon S3, in buckets you cannot see or open. ' +
        'They are copied across all AZs in the region, so any AZ can make a new volume from them.',
      parts: [
        { name: 'Amazon S3 (hidden buckets)', serviceId: 's3' },
      ],
    },
    variants: [
      {
        title: 'Volume types',
        rows: [
          { name: 'General Purpose SSD gp3', short: 'gp3', pick: 'Default for most work: boot disks, dev/test, virtual desktops, medium databases', note: 'Baseline 3,000 IOPS + 125 MB/s at any size. Raise IOPS (to 80,000) and throughput (to 2,000 MB/s) separately from size' },
          { name: 'General Purpose SSD gp2', short: 'gp2', pick: 'Same jobs as gp3 (older type)', note: 'IOPS tied to size: 3 IOPS per GB, max 16,000 (at about 5,334 GB). Small volumes burst to 3,000 IOPS' },
          { name: 'Provisioned IOPS SSD io1', short: 'io1', pick: 'Critical databases that need steady, high IOPS', note: 'IOPS set apart from size, about 50 IOPS per GB. Up to 64,000 IOPS on Nitro, 32,000 on others. Multi-Attach' },
          { name: 'Provisioned IOPS SSD io2 Block Express', short: 'io2', pick: 'Highest performance: more than 64,000 IOPS, sub-millisecond latency', note: 'Up to 256,000 IOPS, 1,000 IOPS per GB. Multi-Attach' },
          { name: 'Throughput Optimized HDD', short: 'st1', pick: 'Big, sequential reads: big data, data warehouse, log processing', note: 'Max 500 MB/s, 500 IOPS. Cannot be a boot volume' },
          { name: 'Cold HDD', short: 'sc1', pick: 'Data read rarely, lowest cost', note: 'Max 250 MB/s, 250 IOPS. Cannot be a boot volume' },
        ],
      },
      {
        title: 'Snapshot features',
        rows: [
          { name: 'Snapshot', pick: 'Point-in-time backup of a volume', note: 'Detach first is advised, not required. Backups use I/O: avoid heavy traffic times' },
          { name: 'Snapshot copy', pick: 'Move a volume to another AZ or region (DR), or add encryption', note: 'Copy can turn on encryption and pick the KMS key' },
          { name: 'EBS Snapshots Archive', pick: 'Keep old snapshots for a long time, cheaply', note: 'Up to 75% cheaper. Restore takes 24 to 72 hours' },
          { name: 'Recycle Bin', pick: 'Protect against deleting a snapshot by mistake', note: 'Deleted snapshots (and AMIs) wait in the bin. Rule keeps them 1 day to 1 year. Rule can be locked' },
          { name: 'Fast Snapshot Restore', short: 'FSR', pick: 'New volume must be fast from the first read (very big snapshots)', note: 'Fully loads the snapshot ahead of time. Expensive' },
        ],
      },
      {
        title: 'Attach, delete and encrypt options',
        rows: [
          { name: 'Multi-Attach', pick: 'Clustered Linux apps that share one disk (e.g. Teradata) and manage their own writes', note: 'io1/io2 only. Up to 16 Nitro instances, same AZ, all read/write. Needs a cluster-aware file system (not XFS/EXT4). Not for boot volumes. Windows: io2 only' },
          { name: 'Delete on Termination', pick: 'Decide if a volume dies with its instance', note: 'Default: on for the root volume, off for extra volumes. Turn off to keep the root data' },
          { name: 'Encryption', pick: 'Data must be encrypted at rest', note: 'KMS keys (AES-256). Covers data at rest, data moving to the instance, snapshots, and volumes made from them. Almost no latency cost' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'EC2 instance store', serviceId: 'ec2', diff: 'Physical disk on the host: faster, but data is lost on stop, terminate or hardware failure.' },
      { name: 'Amazon EFS', serviceId: 'efs', diff: 'Shared network file system for many Linux instances across AZs. EBS = one instance, one AZ.' },
      { name: 'Amazon FSx', serviceId: 'fsx', diff: 'Shared file systems (Windows, Lustre, ONTAP, OpenZFS), not a disk for one instance.' },
      { name: 'Amazon S3', serviceId: 's3', diff: 'Object storage over HTTPS. Not mounted as a disk.' },
    ],
    numbers: [
      { label: 'gp3', value: '3,000 IOPS + 125 MB/s base; up to 80,000 IOPS and 2,000 MB/s' },
      { label: 'gp2', value: '3 IOPS per GB, burst to 3,000, max 16,000 IOPS' },
      { label: 'io1', value: '64,000 IOPS on Nitro (32,000 others), ~50 IOPS per GB' },
      { label: 'io2 Block Express', value: '256,000 IOPS, 1,000 IOPS per GB' },
      { label: 'st1 / sc1', value: '500 / 250 MB/s max, up to 16 TB' },
      { label: 'Multi-Attach', value: 'up to 16 instances, same AZ' },
      { label: 'Snapshot Archive', value: 'up to 75% cheaper, 24-72 h restore' },
      { label: 'Recycle Bin retention', value: '1 day to 1 year' },
    ],
    tips: [
      'Boot volume = gp2, gp3, io1 or io2. Never st1 or sc1.',
      'Database needs more than 32,000 IOPS -> io1/io2 on a Nitro instance.',
      'Cheapest disk for cold data = sc1. Big sequential throughput = st1.',
      'Move a volume to another AZ or region -> snapshot, then restore there.',
      'Encrypt an existing volume -> snapshot -> copy with encryption -> new volume -> attach.',
      'Snapshot deleted by mistake -> Recycle Bin. No slow first read -> Fast Snapshot Restore.',
      'Same disk on many instances in one AZ -> io1/io2 Multi-Attach (max 16).',
    ],
    diagrams: ['ebs-move-az', 'ebs-encrypt-existing'],
    links: [
      { to: 'kms', kind: 'uses', label: 'encryption' },
      { to: 'efs', kind: 'alternative', label: 'shared files' },
    ],
  },

  // ---------- EFS ----------
  {
    id: 'efs',
    name: 'Amazon Elastic File System',
    short: 'EFS',
    icon: 'Arch_Amazon-EFS',
    job: 'storage',
    home: 'region',
    status: 'full',
    notes: 'EFS',
    aliases: ['NFS', 'network file system', 'POSIX', 'EFS-IA', 'mount target'],
    touches: [
      { scope: 'subnet-private', why: 'One mount target per AZ sits in a subnet, guarded by a security group (NFS port 2049)' },
      { scope: 'az', why: 'One Zone storage keeps all data in a single AZ' },
    ],
    oneLine: 'A managed shared network file system (NFS). Many Linux instances, in many AZs, mount it at the same time.',
    where:
      'A regional service. You reach it through mount targets: one per AZ, each in a subnet of your VPC. ' +
      'Standard (Regional) keeps data across many AZs. One Zone keeps it in one AZ. Linux only, not Windows.',
    builtOn: {
      text: 'EFS speaks the standard NFS v4 protocol (4.0 and 4.1). So Linux servers, containers and Lambda mount it like any network drive.',
      parts: [
        { name: 'NFS v4 protocol' },
      ],
    },
    variants: [
      {
        title: 'Performance mode (set at creation)',
        rows: [
          { name: 'General Purpose', pick: 'Default. Latency matters: web servers, CMS, WordPress', note: 'The only mode allowed with Elastic throughput. Recommended: General Purpose + Elastic' },
          { name: 'Max I/O', pick: 'Very parallel work: big data, media processing', note: 'Higher throughput, but higher latency' },
        ],
      },
      {
        title: 'Throughput mode',
        rows: [
          { name: 'Elastic', pick: 'Unpredictable load (recommended)', note: 'Scales up and down by itself, pay for use. Up to 3 GB/s reads, 1 GB/s writes' },
          { name: 'Provisioned', pick: 'Need fixed high throughput, whatever the size', note: 'E.g. 1 GB/s on 1 TB. You pay for it in advance. Raise it any time; lower it or switch mode only once per 24 h' },
          { name: 'Bursting', pick: 'Throughput can grow with stored size', note: 'E.g. 1 TB = 50 MB/s, burst to 100 MB/s' },
        ],
      },
      {
        title: 'Storage classes and lifecycle',
        rows: [
          { name: 'Standard', pick: 'Files used often' },
          { name: 'Infrequent Access', short: 'EFS-IA', pick: 'Files used rarely', note: 'Lower storage price, fee to read' },
          { name: 'Archive', pick: 'Files read a few times a year', note: 'Cheapest' },
          { name: 'Lifecycle policy', pick: 'Move files to a cheaper class after N days without access', note: 'Console defaults: 30 days to IA, 90 days to Archive. Can move back to Standard on first access' },
        ],
      },
      {
        title: 'Availability',
        rows: [
          { name: 'Regional (Standard)', pick: 'Production: survives an AZ failure', note: 'Data in many AZs' },
          { name: 'One Zone / One Zone-IA', pick: 'Dev/test, cheaper', note: 'One AZ. If that AZ fails, data cannot be reached. Backups available' },
        ],
      },
      {
        title: 'Access control (three layers)',
        rows: [
          { name: 'Security group', pick: 'Network: which instances can reach the mount target', note: 'Allow NFS port 2049' },
          { name: 'IAM file system policy', pick: 'Who may mount, and with what rights', note: 'E.g. read-only, write, root access. Resource policy on the file system' },
          { name: 'Access point', pick: 'Give each app its own entry: fixed user/group ID and root folder', note: 'App sees only its folder. Can be required in the file system policy' },
          { name: 'POSIX permissions', pick: 'Normal Unix user/group IDs on files and folders', note: 'Without an access point, the UID/GID the client sends is trusted' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon EBS', serviceId: 'ebs', diff: 'A disk for one instance in one AZ. Cheaper. Linux and Windows.' },
      { name: 'Amazon FSx for Windows File Server', serviceId: 'fsx', diff: 'Shared files for Windows (SMB, Active Directory). EFS is Linux NFS only.' },
      { name: 'Amazon S3', serviceId: 's3', diff: 'Object storage through an API, not a mounted file system.' },
    ],
    numbers: [
      { label: 'Cost', value: 'about 3x a gp2 EBS volume, pay per use' },
      { label: 'NFS port', value: '2049' },
      { label: 'Clients', value: 'thousands at once' },
      { label: 'Size', value: 'grows by itself to petabytes' },
      { label: 'Elastic throughput', value: 'up to 3 GB/s reads, 1 GB/s writes' },
      { label: 'Provisioned throughput: lower or switch mode', value: 'once per 24 h (raise any time)' },
      { label: 'Savings from storage classes', value: 'up to 90%' },
    ],
    tips: [
      'Shared files across AZs for Linux -> EFS.',
      'Windows shared drive -> FSx for Windows, not EFS.',
      'Unpredictable throughput -> Elastic mode.',
      'Cut cost -> lifecycle to EFS-IA / Archive; One Zone for dev.',
      'Mount fails -> check the security group allows NFS (2049) from the instances.',
      'Each app only in its own folder, fixed user ID -> EFS access point. Who can mount / read-only -> IAM file system policy.',
    ],
    diagrams: ['efs-shared-asg', 'efs-lifecycle'],
    links: [
      { to: 'kms', kind: 'uses', label: 'encryption at rest' },
      { to: 'fsx', kind: 'alternative', label: 'Windows files' },
    ],
  },

  // ---------- FSx ----------
  {
    id: 'fsx',
    name: 'Amazon FSx',
    icon: 'Arch_Amazon-FSx',
    job: 'storage',
    home: 'subnet-private',
    status: 'full',
    notes: 'FSx',
    aliases: ['FSx for Windows', 'FSx for Lustre', 'FSx for NetApp ONTAP', 'FSx for OpenZFS', 'SMB', 'Lustre', 'ONTAP', 'ZFS', 'HPC file system'],
    touches: [
      { scope: 'az', why: 'Single-AZ deployments, and Lustre always, live in one AZ' },
      { scope: 'onprem', why: 'Data centers mount it over VPN or Direct Connect; Windows DFS joins on-prem file servers' },
      { scope: 'region', why: 'Lustre reads and writes an S3 bucket; backups go to S3' },
    ],
    oneLine: 'Fully managed third-party file systems: Windows File Server, Lustre, NetApp ONTAP, OpenZFS. "RDS for file systems".',
    where:
      'The file system sits in your VPC subnets. Windows and ONTAP can be Single-AZ or Multi-AZ. ' +
      'Lustre is always in a single AZ. On-premises servers reach it over VPN or Direct Connect.',
    builtOn: {
      text: 'Each type is the real third-party file system, run by AWS for you. FSx for Lustre can link to an S3 bucket and read and write its data as files.',
      parts: [
        { name: 'Windows Server' },
        { name: 'Lustre' },
        { name: 'NetApp ONTAP' },
        { name: 'OpenZFS' },
        { name: 'Amazon S3 (Lustre link)', serviceId: 's3' },
      ],
      diagrams: ['fsx-lustre-s3'],
    },
    variants: [
      {
        title: 'File system types',
        rows: [
          { name: 'FSx for Windows File Server', pick: 'Windows shared drive: SMB, NTFS, Active Directory', note: 'ACLs, user quotas. Shadow copies: users restore old file versions themselves. DFS joins on-prem Windows file servers. Linux EC2 can mount it too. Multi-AZ option, daily backups to S3. No S3 link (that is Lustre)' },
          { name: 'FSx for Lustre', pick: 'HPC, ML, video processing, financial modelling, chip design (EDA)', note: 'Name = Linux + cluster. Hundreds of GB/s, sub-ms latency. Reads S3 as a file system and writes results back' },
          { name: 'FSx for NetApp ONTAP', pick: 'Move ONTAP or on-prem NAS workloads; need NFS + SMB + iSCSI', note: 'Widest OS support (Linux, Windows, macOS, VMware Cloud on AWS, WorkSpaces, ECS, EKS). Dedup, compression, snapshots, instant clones. Grows and shrinks by itself' },
          { name: 'FSx for OpenZFS', pick: 'Move ZFS workloads; NFS only', note: 'Up to 1 million IOPS, under 0.5 ms. Snapshots, compression, instant clones. No dedup' },
        ],
      },
      {
        title: 'Lustre deployment options',
        rows: [
          { name: 'Scratch', pick: 'Temporary, short jobs, lowest cost', note: 'No replication: data lost if a server fails. Burst 6x persistent, e.g. 200 MB/s per TB' },
          { name: 'Persistent', pick: 'Long-term storage, sensitive data', note: 'Replicated inside the same AZ. A failed server is replaced in minutes' },
        ],
      },
      {
        title: 'Storage type (Windows and Lustre)',
        rows: [
          { name: 'SSD', pick: 'Low latency, high IOPS, small random files: databases, media, analytics', note: 'Costs more' },
          { name: 'HDD', pick: 'Cheaper. Large sequential files, home directories, CMS' },
        ],
      },
      {
        title: 'Availability (Windows and ONTAP)',
        rows: [
          { name: 'Multi-AZ', pick: 'Production: survive an AZ failure' },
          { name: 'Single-AZ', pick: 'Cheaper, dev/test' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon EFS', serviceId: 'efs', diff: 'Plain managed NFS for Linux. FSx = special file systems (SMB, Lustre, ONTAP, ZFS).' },
      { name: 'S3 File Gateway', serviceId: 'storage-gateway', diff: 'Gives on-prem servers NFS/SMB access to S3. FSx is a real file system in AWS.' },
      { name: 'Amazon EBS', serviceId: 'ebs', diff: 'A block disk for one instance, not a shared file system.' },
    ],
    numbers: [
      { label: 'Windows', value: 'tens of GB/s, millions of IOPS, hundreds of PB' },
      { label: 'Lustre', value: 'hundreds of GB/s, millions of IOPS, sub-ms' },
      { label: 'OpenZFS', value: 'up to 1 million IOPS, under 0.5 ms' },
      { label: 'Lustre Scratch', value: '6x persistent burst, e.g. 200 MB/s per TB' },
    ],
    tips: [
      'Windows, SMB, NTFS, Active Directory -> FSx for Windows File Server.',
      'Users restore their own deleted or old files on a Windows share -> FSx for Windows shadow copies.',
      'HPC, ML, "Lustre", process data in S3 -> FSx for Lustre.',
      'Lustre for a short job -> Scratch. Long-term or sensitive -> Persistent.',
      'NFS + SMB + iSCSI, or moving a NetApp NAS -> FSx for NetApp ONTAP.',
      'Moving ZFS -> FSx for OpenZFS.',
      'Clone a file system fast for testing -> ONTAP or OpenZFS.',
    ],
    diagrams: ['fsx-windows-multi-az', 'fsx-lustre-s3'],
    links: [
      { to: 's3', kind: 'uses', label: 'Lustre data repository' },
      { to: 'directory-service', kind: 'uses', label: 'Active Directory' },
      { to: 'direct-connect', kind: 'connects', label: 'on-prem access' },
      { to: 'efs', kind: 'alternative', label: 'Linux NFS' },
    ],
  },

  // ---------- Storage Gateway ----------
  {
    id: 'storage-gateway',
    name: 'AWS Storage Gateway',
    icon: 'Arch_AWS-Storage-Gateway',
    job: 'storage',
    home: 'onprem',
    status: 'full',
    notes: 'Storage Gateway',
    aliases: ['File Gateway', 'S3 File Gateway', 'FSx File Gateway', 'Volume Gateway', 'Tape Gateway', 'VTL', 'virtual tape library', 'hybrid storage'],
    touches: [
      { scope: 'region', why: 'Data lands in S3, EBS snapshots or Glacier in a region' },
      { scope: 'subnet-private', why: 'The gateway can also run as an EC2 instance in your account' },
    ],
    oneLine: 'A bridge from on-premises servers to AWS storage. Local servers use NFS, SMB or iSCSI; data goes to S3.',
    where:
      'The gateway runs in your data center: a VM (VMware, Hyper-V, Linux KVM, Nutanix AHV) or hardware. ' +
      'It can also run on EC2. It keeps a local cache for fast access; the main copy lives in AWS.',
    builtOn: {
      text: 'The data lands in normal AWS storage. File Gateway saves files as S3 objects. Volume Gateway keeps data in S3 with EBS snapshots. Tape Gateway archives to Glacier.',
      parts: [
        { name: 'Amazon S3', serviceId: 's3' },
        { name: 'EBS snapshots', serviceId: 'ebs' },
        { name: 'S3 Glacier / Deep Archive', serviceId: 's3' },
      ],
      diagrams: ['built-storage-gateway'],
    },
    variants: [
      {
        title: 'Gateway types',
        rows: [
          { name: 'S3 File Gateway', pick: 'On-prem file shares (NFS/SMB) stored as S3 objects', note: 'Caches recent data locally. S3 Standard, Standard-IA, One Zone-IA, Intelligent-Tiering. Not Glacier directly: use a lifecycle policy. IAM role per gateway. SMB works with Active Directory' },
          { name: 'FSx File Gateway', pick: 'On-prem Windows users get low-latency access to FSx for Windows', note: 'The lecture says it is going away; AWS docs still list it. Do not expect it as the answer' },
          { name: 'Volume Gateway: cached volumes', pick: 'Block disks (iSCSI) with main data in S3, hot data cached on-prem', note: 'Backed by EBS snapshots; restore as EBS volumes in AWS' },
          { name: 'Volume Gateway: stored volumes', pick: 'Whole dataset must stay on-prem, with backups in AWS', note: 'Scheduled backups to S3 as EBS snapshots' },
          { name: 'Tape Gateway', pick: 'Replace physical tape backups', note: 'Virtual tape library (VTL) over iSCSI. Works with common backup software. Tapes go to S3 and Glacier / Glacier Deep Archive' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS DataSync', serviceId: 'datasync', diff: 'Copies data to AWS on a schedule. Storage Gateway gives ongoing local access with a cache.' },
      { name: 'Amazon FSx', serviceId: 'fsx', diff: 'A file system that lives in AWS. The gateway lives on-prem.' },
      { name: 'Amazon EFS', serviceId: 'efs', diff: 'NFS inside AWS. S3 itself has no NFS: the File Gateway adds it.' },
    ],
    numbers: [
      { label: 'Gateway types', value: 'File (S3 / FSx), Volume (cached / stored), Tape' },
      { label: 'Protocols', value: 'NFS, SMB (file); iSCSI (volume); iSCSI VTL (tape)' },
    ],
    tips: [
      'On-prem NFS/SMB access to S3 -> S3 File Gateway.',
      'On-prem block disks backed up to AWS -> Volume Gateway. All data on-prem = stored; main data in S3 = cached.',
      'Replace physical tapes -> Tape Gateway.',
      'File Gateway to Glacier -> S3 first, then a lifecycle policy.',
      'Low-latency local access to cloud data -> Storage Gateway cache.',
    ],
    diagrams: ['storage-gateway-s3-file', 'storage-gateway-volume-cached', 'storage-gateway-tape'],
    links: [
      { to: 's3', kind: 'stores', label: 'files, tapes' },
      { to: 'ebs', kind: 'stores', label: 'volume snapshots' },
      { to: 'fsx', kind: 'stores', label: 'FSx File Gateway' },
    ],
  },

  // ---------- AWS Backup ----------
  {
    id: 'backup',
    name: 'AWS Backup',
    icon: 'Arch_AWS-Backup',
    job: 'storage',
    home: 'region',
    status: 'full',
    notes: 'Disaster Recovery & Backup',
    aliases: ['backup plan', 'backup vault', 'Vault Lock', 'WORM'],
    oneLine: 'One place to plan, run and watch backups for many AWS services. Policy-based, no scripts.',
    where:
      'A regional service. Backups sit in a Backup Vault in the region. ' +
      'Plans can copy backups to other regions and other accounts for disaster recovery.',
    builtOn: {
      text:
        'AWS Backup often uses a service\'s own backup underneath. An EC2 backup is an AMI built from EBS snapshots; FSx uses its built-in backups. ' +
        'Backup adds plans, tags, vaults and cross-region copies on top.',
      parts: [
        { name: 'EBS snapshots', serviceId: 'ebs' },
        { name: 'EC2 AMIs', serviceId: 'ec2' },
        { name: 'FSx backups', serviceId: 'fsx' },
      ],
    },
    variants: [
      {
        title: 'Building blocks',
        rows: [
          { name: 'Backup Plan', pick: 'Set how often, when, and how long to keep', note: 'Frequency (12 h, daily, weekly, monthly, cron), backup window, move to cold storage, retention. Many rules per plan. Templates or JSON' },
          { name: 'Resource assignment', pick: 'Choose what the plan covers', note: 'By resource type or by tag, e.g. only "production"' },
          { name: 'Backup Vault', pick: 'Where backups are kept', note: 'Jobs: backup, restore, copy' },
          { name: 'Backup Vault Lock', pick: 'Nobody may delete or shorten backups (compliance, ransomware)', note: 'WORM (write once, read many). Not even the root user can delete. Covers only backups made by AWS Backup' },
        ],
      },
      {
        title: 'Options',
        rows: [
          { name: 'Cross-region copy', pick: 'Disaster recovery in another region' },
          { name: 'Cross-account copy', pick: 'Keep backups safe in a separate account' },
          { name: 'Point-in-time recovery', pick: 'Restore to an exact moment (e.g. Aurora)', note: 'Supported services only' },
          { name: 'On-demand backup', pick: 'One backup now, outside the schedule' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'EBS snapshots', serviceId: 'ebs', diff: 'Backup for one service. AWS Backup manages snapshots for many services from one plan.' },
      { name: 'AWS Elastic Disaster Recovery', serviceId: 'drs', diff: 'Continuous replication of whole servers for fast failover, not scheduled backups.' },
      { name: 'S3 Object Lock', serviceId: 's3', diff: 'WORM for S3 objects. Vault Lock is WORM for AWS Backup vaults.' },
      { name: 'EBS Recycle Bin', serviceId: 'ebs', diff: 'Catches deleted EBS snapshots and AMIs, even ones made by your own scripts. Vault Lock only guards AWS Backup backups.' },
    ],
    numbers: [
      { label: 'Services', value: 'EC2, EBS, S3, RDS, Aurora, DynamoDB, DocumentDB, Neptune, EFS, FSx, Storage Gateway (Volume)' },
      { label: 'Example templates', value: 'Daily-35day-Retention, Daily-Monthly-1yr-Retention' },
    ],
    tips: [
      'Central, policy-based backups across many services and accounts -> AWS Backup.',
      'Backups must never be deleted, even by root -> Backup Vault Lock.',
      'Snapshots made by your own scripts, protect from accidental delete -> EBS Recycle Bin, not Vault Lock.',
      'Back up only tagged resources -> tag-based assignment in a Backup Plan.',
      'Backups in another region or account for DR -> cross-region / cross-account copy.',
    ],
    diagrams: ['backup-plan-cross-region', 'backup-org-vault-lock'],
    links: [
      { to: 'ebs', kind: 'protects', label: 'backs up' },
      { to: 'efs', kind: 'protects', label: 'backs up' },
      { to: 'rds', kind: 'protects', label: 'backs up' },
      { to: 'dynamodb', kind: 'protects', label: 'backs up' },
      { to: 'fsx', kind: 'protects', label: 'backs up' },
      { to: 'storage-gateway', kind: 'protects', label: 'backs up volumes' },
    ],
  },

  // ---------- DMS ----------
  {
    id: 'dms',
    name: 'AWS Database Migration Service',
    short: 'DMS',
    icon: 'Arch_AWS-Database-Migration-Service',
    job: 'migration',
    home: 'region',
    status: 'full',
    notes: 'Migration Services',
    aliases: ['Schema Conversion Tool', 'Change Data Capture', 'replication instance', 'database migration'],
    touches: [
      { scope: 'subnet-private', why: 'The replication instance runs in your VPC subnets' },
      { scope: 'onprem', why: 'Source or target database can be on-premises' },
    ],
    oneLine: 'Moves databases to (or from) AWS. The source stays up during the move; changes keep flowing.',
    where: 'Runs on a replication instance in your VPC, or as DMS Serverless. Directions: on-prem to AWS, AWS to AWS, or AWS to on-prem.',
    builtOn: {
      text:
        'A DMS replication instance is an EC2 instance that DMS creates in your VPC. ' +
        'It reads the source, reshapes the data and writes it to the target. Multi-AZ adds a standby copy in another AZ.',
      parts: [
        { name: 'EC2 instance', serviceId: 'ec2' },
        { name: 'VPC', serviceId: 'vpc' },
      ],
    },
    variants: [
      {
        title: 'Same or different engine',
        rows: [
          { name: 'Homogeneous', pick: 'Same engine, e.g. Oracle -> Oracle, on-prem PostgreSQL -> RDS PostgreSQL', note: 'DMS only. RDS is just the platform; the engine is the same' },
          { name: 'Heterogeneous', pick: 'Different engine, e.g. SQL Server -> Aurora', note: 'DMS + SCT' },
          { name: 'Schema Conversion Tool', short: 'SCT', pick: 'Convert the schema between different engines', note: 'OLTP: SQL Server/Oracle -> MySQL/PostgreSQL/Aurora. Analytics: Teradata/Oracle -> Redshift. Best installed on-prem' },
          { name: 'Basic Schema Copy', pick: 'DMS alone makes the target tables, fine for tests', note: 'Tables and primary keys only. No secondary indexes, foreign keys or stored procedures: use SCT or native tools for those' },
        ],
      },
      {
        title: 'Endpoints beyond databases',
        rows: [
          { name: 'S3 as source', pick: 'Read files from a bucket as if they were a table' },
          { name: 'Kinesis Data Streams / Amazon MSK as target', pick: 'Stream rows or S3 files into a stream, no code', note: 'Full load + CDC' },
        ],
      },
      {
        title: 'Replication task type',
        rows: [
          { name: 'Full load', pick: 'Copy the existing data once' },
          { name: 'Full load + CDC', pick: 'Copy everything, then keep changes flowing until cutover', note: 'CDC = Change Data Capture' },
          { name: 'CDC only', pick: 'Only stream ongoing changes (e.g. after a Snowball bulk load)' },
        ],
      },
      {
        title: 'How DMS runs',
        rows: [
          { name: 'Replication instance', pick: 'Normal setup: you pick the instance size', note: 'Pulls from the source endpoint, writes to the target endpoint' },
          { name: 'DMS Serverless', pick: 'Load swings or is unknown; no instance to size', note: 'DMS scales compute for you. EC2 Auto Scaling cannot scale a replication instance' },
          { name: 'Multi-AZ', pick: 'Survive an AZ failure during the move', note: 'Synchronous standby in another AZ. Fewer I/O freezes and latency spikes' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Application Migration Service', serviceId: 'mgn', diff: 'Moves whole servers (lift-and-shift). DMS moves databases.' },
      { name: 'AWS DataSync', serviceId: 'datasync', diff: 'Copies files (NFS/SMB/HDFS), not database rows.' },
      { name: 'AWS Snow Family', serviceId: 'snow', diff: 'Ships bulk data on a device. Often paired: Snowball first, then DMS CDC for changes.' },
    ],
    numbers: [
      { label: 'Multi-AZ standby', value: 'synchronous, in a second AZ' },
      { label: 'Task types', value: 'full load, full load + CDC, CDC only' },
    ],
    tips: [
      'Different engines -> DMS + SCT. Same engine -> DMS only.',
      'Keep source running and replicate changes -> CDC.',
      'Huge database over a slow link -> Snowball for bulk, then DMS for changes.',
      'Ongoing replication from on-prem -> DMS (or DataSync for files).',
      'Load swings, no capacity planning, least ops -> DMS Serverless.',
      'Stream S3 files into Kinesis with no code -> DMS, S3 source + Kinesis target.',
      'Need indexes, foreign keys, procedures on target -> not Basic Schema Copy: use SCT.',
    ],
    diagrams: ['dms-heterogeneous', 'dms-multi-az'],
    links: [
      { to: 'rds', kind: 'sends', label: 'migrates to' },
      { to: 'aurora', kind: 'sends', label: 'migrates to' },
      { to: 'redshift', kind: 'sends', label: 'migrates to' },
      { to: 'dynamodb', kind: 'sends', label: 'migrates to' },
      { to: 's3', kind: 'sends', label: 'migrates to' },
      { to: 'kinesis-data-streams', kind: 'sends', label: 'streams to' },
    ],
  },

  // ---------- MGN ----------
  {
    id: 'mgn',
    name: 'AWS Application Migration Service',
    short: 'MGN',
    icon: 'Arch_AWS-Application-Migration-Service',
    job: 'migration',
    home: 'region',
    status: 'full',
    notes: 'Migration Services',
    aliases: ['AWS Transform MGN', 'CloudEndure Migration', 'Server Migration Service', 'SMS', 'lift and shift', 'rehost', 'VM Import/Export'],
    touches: [
      { scope: 'onprem', why: 'A replication agent runs on each source server (physical, virtual or other cloud)' },
      { scope: 'subnet-private', why: 'Staging and production EC2 instances run in your VPC' },
    ],
    oneLine: 'Lift-and-shift (rehost) servers into AWS. Disks copy continuously, then you cut over with little downtime.',
    where:
      'A regional service. Agents on your source servers send disk data to a low-cost staging area (EC2 + EBS). ' +
      'At cutover it launches right-sized EC2 instances. AWS now calls it "AWS Transform MGN"; was CloudEndure Migration.',
    variants: [
      {
        title: 'Other server migration tools',
        rows: [
          { name: 'VM Import/Export', pick: 'Bring existing VMs into EC2, or export EC2 back on-prem', note: 'Also a DR store for on-prem VMs' },
          { name: 'Server Migration Service', short: 'SMS', pick: 'Do not pick: retired 31 March 2022', note: 'AWS points to MGN instead' },
          { name: 'Amazon Linux 2 as a VM', pick: 'Run the Amazon Linux OS on-prem (VMware, KVM, VirtualBox, Hyper-V)', note: 'ISO image' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Database Migration Service', serviceId: 'dms', diff: 'Moves databases. MGN moves whole servers.' },
      { name: 'AWS Elastic Disaster Recovery', serviceId: 'drs', diff: 'Same agent + staging idea, but for failover and failback, not a one-way move.' },
      { name: 'VMware Cloud on AWS', serviceId: 'vmware-cloud', diff: 'Keep running VMware tools on AWS. MGN turns servers into native EC2.' },
    ],
    numbers: [
      { label: 'Cutover', value: 'minutes of downtime' },
    ],
    tips: [
      'Lift-and-shift / rehost servers -> MGN.',
      'Old names in questions: CloudEndure Migration, Server Migration Service (SMS) -> answer MGN.',
      'Plan first: Application Discovery Service finds servers and dependencies.',
    ],
    diagrams: ['mgn-lift-shift'],
    links: [
      { to: 'ec2', kind: 'sends', label: 'cuts over to' },
      { to: 'ebs', kind: 'stores', label: 'replicated disks' },
      { to: 'drs', kind: 'alternative', label: 'same agent idea' },
    ],
  },

  // ---------- Application Discovery Service ----------
  {
    id: 'discovery',
    name: 'AWS Application Discovery Service',
    icon: 'Arch_AWS-Application-Discovery-Service',
    job: 'migration',
    home: 'region',
    status: 'full',
    notes: 'Migration Services',
    aliases: ['Discovery Agent', 'Discovery Connector', 'dependency mapping', 'ADS'],
    touches: [
      { scope: 'onprem', why: 'Scans servers and VMs in your data center' },
    ],
    oneLine: 'Scans your on-prem servers before a migration: how busy they are and which servers talk to which.',
    where: 'Collectors run on-premises; results go to a home region in AWS for planning.',
    variants: [
      {
        title: 'Discovery methods',
        rows: [
          { name: 'Agentless Discovery (Connector)', pick: 'Quick inventory of VMs without touching each one', note: 'VM inventory, config, CPU / memory / disk history' },
          { name: 'Agent-based Discovery (Agent)', pick: 'Need dependency mapping between servers', note: 'Runs inside each VM: config, performance, running processes, network connections' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Migration Hub', serviceId: 'migration-hub', diff: 'Where discovery results were viewed and migrations tracked.' },
      { name: 'AWS Application Migration Service', serviceId: 'mgn', diff: 'Does the actual server move. Discovery only plans it.' },
    ],
    tips: [
      'Find server utilization and dependencies before migrating -> Application Discovery Service.',
      'Need network connections between servers -> agent-based, not agentless.',
    ],
    diagrams: ['discovery-plan'],
    links: [
      { to: 'migration-hub', kind: 'sends', label: 'results' },
    ],
  },

  // ---------- Migration Hub ----------
  {
    id: 'migration-hub',
    name: 'AWS Migration Hub',
    icon: 'Arch_AWS-Transform',
    job: 'migration',
    home: 'region',
    status: 'full',
    notes: 'Migration Services',
    aliases: ['AWS Transform'],
    oneLine: 'One place to see discovered servers and track migrations across AWS migration tools.',
    where:
      'A regional console. Closed to new customers since 7 November 2025; existing customers can keep using it. ' +
      'AWS Transform is the successor. Exam questions may still name Migration Hub.',
    lookAlikes: [
      { name: 'AWS Application Discovery Service', serviceId: 'discovery', diff: 'Collects the server data. Migration Hub shows it and tracks progress.' },
    ],
    tips: [
      'Track migration progress in one place -> Migration Hub.',
      'Discover servers and dependencies -> Application Discovery Service (results shown in Migration Hub).',
    ],
    links: [
      { to: 'mgn', kind: 'uses', label: 'tracks' },
      { to: 'dms', kind: 'uses', label: 'tracks' },
    ],
  },

  // ---------- DRS ----------
  {
    id: 'drs',
    name: 'AWS Elastic Disaster Recovery',
    short: 'DRS',
    icon: 'Arch_AWS-Elastic-Disaster-Recovery',
    job: 'migration',
    home: 'region',
    status: 'full',
    notes: 'Disaster Recovery & Backup',
    aliases: ['CloudEndure Disaster Recovery', 'disaster recovery', 'DR', 'RPO', 'RTO', 'pilot light', 'warm standby', 'multi-site', 'hot site', 'backup and restore'],
    touches: [
      { scope: 'onprem', why: 'A replication agent runs on each source server' },
      { scope: 'subnet-private', why: 'Staging and recovery EC2 instances run in your VPC' },
    ],
    oneLine: 'Keeps a live copy of your servers in AWS. If disaster strikes, fail over in minutes; fail back later.',
    where: 'Regional. Source servers can be physical, virtual or in another cloud. Was CloudEndure Disaster Recovery.',
    builtOn: {
      text:
        'An agent on each source server copies disk blocks continuously as they are written. ' +
        'They land in a staging area subnet in your account that uses cheap storage and little compute; on failover it launches EC2 recovery instances.',
      parts: [
        { name: 'Replication agent' },
        { name: 'Staging area subnet', serviceId: 'vpc' },
        { name: 'EC2 recovery instances', serviceId: 'ec2' },
      ],
    },
    variants: [
      {
        title: 'Recovery targets',
        rows: [
          { name: 'Recovery Point Objective', short: 'RPO', pick: 'How much data you may lose', note: 'Time from the last backup to the disaster. Hourly backups = up to 1 hour lost' },
          { name: 'Recovery Time Objective', short: 'RTO', pick: 'How much downtime you may have', note: 'Time from the disaster to recovery. Lower RPO/RTO = higher cost' },
        ],
      },
      {
        title: 'DR strategies (cheapest/slowest -> costliest/fastest)',
        rows: [
          { name: 'Backup and Restore', pick: 'Lowest cost; long recovery is fine', note: 'Only backups in AWS (snapshots, Storage Gateway, Snowball to S3 then Glacier). High RPO and RTO' },
          { name: 'Pilot Light', pick: 'Keep only the critical core (the data) always on', note: 'DB replicates; servers are not running. On failover, start compute and switch DNS. Cannot serve traffic until you act' },
          { name: 'Warm Standby', pick: 'Full system running at minimum size', note: 'Can serve traffic at once (small). On failover, Auto Scaling grows it to full load' },
          { name: 'Multi-Site / Hot Site', pick: 'Lowest RTO (seconds to minutes), money no object', note: 'Full production in two places, active-active. E.g. Aurora Global Database in another region' },
        ],
      },
      {
        title: 'How DRS works',
        rows: [
          { name: 'Replication agent + staging area', pick: 'Continuous block-level copy at low cost', note: 'Low-cost EC2 + EBS in AWS' },
          { name: 'Failover', pick: 'Disaster: launch production in AWS', note: 'Within minutes. Bigger EC2 and better EBS' },
          { name: 'Failback', pick: 'Source site is back: return to it' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Application Migration Service', serviceId: 'mgn', diff: 'Same agent + staging idea, but a one-way move (cutover), not DR.' },
      { name: 'AWS Backup', serviceId: 'backup', diff: 'Scheduled backups (higher RPO). DRS replicates continuously.' },
    ],
    numbers: [
      { label: 'Failover', value: 'within minutes' },
      { label: 'Replication', value: 'continuous, block level' },
      { label: 'Backup and Restore with weekly Snowball', value: 'RPO about 1 week' },
    ],
    tips: [
      'RPO = data loss. RTO = downtime.',
      'Only the database running, servers started on failover -> Pilot Light.',
      'Everything running small, scale up on failover -> Warm Standby.',
      'Lowest RTO, full scale in two places -> Multi-Site (active-active).',
      'Recover physical/virtual servers to AWS in minutes -> Elastic Disaster Recovery.',
      'Direct Connect fails -> Site-to-Site VPN as backup link.',
    ],
    diagrams: ['drs-failover'],
    links: [
      { to: 'ec2', kind: 'sends', label: 'recovers to' },
      { to: 'ebs', kind: 'stores', label: 'replicated disks' },
      { to: 'backup', kind: 'alternative', label: 'scheduled backups' },
    ],
  },

  // ---------- DataSync ----------
  {
    id: 'datasync',
    name: 'AWS DataSync',
    icon: 'Arch_AWS-DataSync',
    job: 'migration',
    home: 'region',
    status: 'full',
    notes: 'Data Transfer',
    aliases: ['DataSync agent', 'data sync'],
    touches: [
      { scope: 'onprem', why: 'The DataSync agent runs next to your NFS, SMB or HDFS storage' },
    ],
    oneLine: 'Copies large amounts of files into, out of, or between AWS storage, on a schedule. Keeps permissions and metadata.',
    where:
      'A regional service. From on-prem storage you need the DataSync agent (encrypted link to AWS). ' +
      'No agent between AWS storage services, or between S3 and object storage in other clouds (e.g. Google Cloud Storage, Azure Blob).',
    builtOn: {
      text:
        'To or from on-prem storage, DataSync uses an agent: a VM appliance you deploy next to your storage. ' +
        'Between AWS storage services in one account, no agent is needed.',
      parts: [
        { name: 'DataSync agent (VM)' },
      ],
    },
    variants: [
      {
        title: 'Sources and destinations',
        rows: [
          { name: 'On-prem / other cloud -> AWS', pick: 'NFS, SMB, HDFS and similar sources', note: 'Needs the agent. Snowcone shipped with the agent built in' },
          { name: 'AWS -> AWS', pick: 'Copy between S3, EFS and FSx', note: 'No agent' },
          { name: 'AWS targets', pick: 'S3 (any storage class, including Glacier), EFS, FSx', note: 'Either direction' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Storage Gateway', serviceId: 'storage-gateway', diff: 'Ongoing local access with a cache. DataSync copies on a schedule.' },
      { name: 'AWS Transfer Family', serviceId: 'transfer-family', diff: 'FTP/SFTP endpoint for users and partners. DataSync is bulk sync jobs.' },
      { name: 'AWS Snow Family', serviceId: 'snow', diff: 'Offline: ship a device when the network is too slow.' },
      { name: 'AWS Database Migration Service', serviceId: 'dms', diff: 'Databases, with continuous CDC. DataSync is files.' },
    ],
    numbers: [
      { label: 'Per task', value: 'up to 10 Gbps; bandwidth limit can be set' },
      { label: 'Schedule', value: 'hourly, daily or weekly (not continuous)' },
    ],
    tips: [
      'Move files and keep permissions / metadata -> DataSync.',
      'Scheduled sync on-prem -> AWS or AWS -> AWS -> DataSync.',
      'NFS/SMB source -> install the DataSync agent.',
      'DataSync is scheduled, not continuous.',
      'On-prem to EFS over Direct Connect, private -> agent -> DX private VIF -> DataSync interface VPC endpoint. VPC peering or an S3 gateway endpoint cannot carry on-prem traffic.',
    ],
    diagrams: ['datasync-onprem', 'datasync-efs-region'],
    links: [
      { to: 's3', kind: 'sends', label: 'syncs to' },
      { to: 'efs', kind: 'sends', label: 'syncs to' },
      { to: 'fsx', kind: 'sends', label: 'syncs to' },
      { to: 'storage-gateway', kind: 'alternative', label: 'hybrid access' },
    ],
  },

  // ---------- Transfer Family ----------
  {
    id: 'transfer-family',
    name: 'AWS Transfer Family',
    icon: 'Arch_AWS-Transfer-Family',
    job: 'migration',
    home: 'region',
    status: 'full',
    notes: 'Data Transfer',
    aliases: ['SFTP', 'FTPS', 'FTP', 'AWS Transfer for SFTP'],
    touches: [
      { scope: 'onprem', why: 'Users and partners connect from outside AWS with FTP clients' },
    ],
    oneLine: 'Managed FTP, FTPS and SFTP servers that read and write S3 or EFS.',
    where:
      'A regional service. Clients reach an endpoint (you can add your own host name with Route 53). ' +
      'The service uses an IAM role to read and write S3 or EFS.',
    variants: [
      {
        title: 'Protocols',
        rows: [
          { name: 'SFTP', pick: 'Secure file transfer over SSH', note: 'Encrypted' },
          { name: 'FTPS', pick: 'FTP over SSL/TLS', note: 'Encrypted' },
          { name: 'FTP', pick: 'Old clients that only speak plain FTP', note: 'Not encrypted. Only inside a VPC, not on the internet' },
          { name: 'AS2', pick: 'Business-to-business data exchange', note: 'Not in the course notes' },
        ],
      },
      {
        title: 'Who can log in',
        rows: [
          { name: 'Service-managed users', pick: 'Simple: keep users in the service' },
          { name: 'External identity', pick: 'Use existing logins', note: 'Active Directory, LDAP, Okta, Cognito, SAML 2.0 IdP, or a custom source' },
          { name: 'Per-user IAM role', pick: 'Each user or partner sees only their own bucket or prefix', note: 'Role (plus optional scope-down policy) limits access. Uploads logged in CloudTrail' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS DataSync', serviceId: 'datasync', diff: 'Scheduled bulk copy jobs, not an FTP endpoint for users.' },
      { name: 'S3 File Gateway', serviceId: 'storage-gateway', diff: 'NFS/SMB access to S3 from on-prem, not FTP.' },
    ],
    numbers: [
      { label: 'Price', value: 'per endpoint per hour + per GB in/out' },
    ],
    tips: [
      'FTP / FTPS / SFTP into S3 or EFS -> Transfer Family.',
      'Partners keep their FTP tools, data lands in S3 -> Transfer Family.',
      'Each vendor only in their own folder -> IAM role per user, scoped to bucket/prefix.',
    ],
    diagrams: ['transfer-family-sftp'],
    links: [
      { to: 's3', kind: 'stores', label: 'files' },
      { to: 'efs', kind: 'stores', label: 'files' },
      { to: 'iam', kind: 'uses', label: 'role' },
      { to: 'route53', kind: 'uses', label: 'custom host name' },
    ],
  },

  // ---------- Snow Family ----------
  {
    id: 'snow',
    name: 'AWS Snow Family',
    icon: 'Arch_AWS-Snowball-Edge',
    job: 'migration',
    home: 'onprem',
    status: 'full',
    notes: 'Snow Family',
    aliases: ['Snowball', 'Snowball Edge', 'Snowcone', 'Snowmobile', 'edge computing', 'offline transfer'],
    touches: [
      { scope: 'region', why: 'AWS loads the device data into S3 in a region (or exports from S3)' },
    ],
    oneLine: 'Rugged physical devices shipped to you. Load data offline and ship back, or compute where there is no network.',
    where:
      'The device sits at your site: data center, truck, ship, mine. AWS then imports its data into S3. ' +
      '"Edge" here means a remote site, not a CloudFront edge location. ' +
      'Since 7 November 2025 Snowball Edge is only for existing customers; new ones are pointed to DataSync, AWS Data Transfer Terminal or partners.',
    variants: [
      {
        title: 'Devices',
        rows: [
          { name: 'Snowball Edge Storage Optimized', pick: 'Data migration', note: 'About 210 TB' },
          { name: 'Snowball Edge Compute Optimized', pick: 'Compute at the edge: run EC2 and Lambda locally', note: '28 TB. Pre-process data, ML at the edge, media transcoding' },
          { name: 'Snowcone', pick: 'Small device (exam name only)', note: 'Has a DataSync agent built in. AWS no longer sells it' },
          { name: 'Snowmobile', pick: 'Exabyte-scale truck (exam name only)', note: 'AWS no longer offers it' },
        ],
      },
      {
        title: 'Job types',
        rows: [
          { name: 'Import into S3', pick: 'Move data into AWS' },
          { name: 'Export from S3', pick: 'Get data out of AWS onto a device' },
          { name: 'Local compute and storage only', pick: 'Edge work, no transfer' },
        ],
      },
      {
        title: 'Moving 200 TB on a 100 Mbps link',
        rows: [
          { name: 'Internet / Site-to-Site VPN', pick: 'Start now, small data', note: 'About 185 days for 200 TB' },
          { name: 'Direct Connect 1 Gbps', pick: 'Ongoing need, can wait about a month to set up', note: 'About 18.5 days' },
          { name: 'Snowball', pick: 'One-off bulk move', note: 'About 1 week end to end. Add DMS for changes after' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS DataSync', serviceId: 'datasync', diff: 'Online transfer over the network, scheduled and repeatable.' },
      { name: 'AWS Direct Connect', serviceId: 'direct-connect', diff: 'Private network link for ongoing traffic; about a month to set up.' },
      { name: 'AWS Outposts', serviceId: 'outposts', diff: 'AWS racks in your data center for permanent local compute. Snow is portable.' },
      { name: 'AWS Data Transfer Terminal', diff: 'A physical site where you bring your own drives to upload fast. Suggested for new customers instead of Snowball.' },
    ],
    numbers: [
      { label: 'Storage Optimized', value: 'about 210 TB' },
      { label: 'Compute Optimized', value: '28 TB' },
      { label: '100 TB over 1 Gbps', value: 'about 12 days' },
      { label: '200 TB over 100 Mbps', value: 'about 185 days' },
      { label: 'Use Snow when', value: 'network transfer would take over a week' },
      { label: 'Snowball end to end', value: 'about 1 week' },
    ],
    tips: [
      'TB to PB, one-off, slow or costly network, more than a week online -> Snowball.',
      'Compute with no internet (ship, truck, mine) -> Snowball Edge Compute Optimized.',
      'Snowball into Glacier -> import to S3, then a lifecycle policy. Never direct.',
      'Ongoing sync is not Snow: use DataSync, DMS, VPN or Direct Connect.',
      'Copy between AWS Regions -> not Snow (it is for on-prem or edge to AWS). Use S3 replication, DataSync or aws s3 sync.',
    ],
    diagrams: ['snow-import', 'snow-edge-compute'],
    links: [
      { to: 's3', kind: 'sends', label: 'imports into' },
      { to: 'datasync', kind: 'alternative', label: 'online transfer' },
      { to: 'direct-connect', kind: 'alternative', label: 'network link' },
    ],
  },
];
