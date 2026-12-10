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
      { scope: 'region', why: 'Snapshots belong to the region, not to one AZ. You can restore a snapshot into any AZ in the region, or copy the snapshot to another region.' },
    ],
    oneLine: 'A network disk ("volume") for an EC2 instance. Data stays when the instance stops. When the instance is terminated, the root volume is deleted by default, but extra volumes are kept by default (the Delete on Termination setting).',
    where:
      'A volume is locked to one AZ. For example, a volume in us-east-1a cannot attach to an instance in us-east-1b. ' +
      'To move a volume to another AZ or region, take a snapshot. Then create a new volume from the snapshot there. ' +
      'Normally a volume attaches to one instance at a time. But one instance can have many volumes.',
    builtOn: {
      text:
        'A volume is network storage in one AZ. The volume data is copied inside that AZ only. Snapshots are stored in Amazon S3, in buckets you cannot see or open. ' +
        'Snapshots are incremental (each new snapshot stores only the changed blocks). Snapshots are copied across all AZs in the region, so any AZ can make a new volume from a snapshot.',
      parts: [
        { name: 'Network storage in one AZ' },
        { name: 'Amazon S3 (hidden buckets)', serviceId: 's3' },
      ],
      diagrams: ['built-ebs-snapshots'],
    },
    variants: [
      {
        title: 'Volume types',
        rows: [
          { name: 'General Purpose SSD gp3', short: 'gp3', pick: 'Default for most work: boot disks, dev/test, virtual desktops, medium databases', note: 'Baseline 3,000 IOPS + 125 MB/s at any size. You can raise IOPS (to 80,000) and throughput (to 2,000 MB/s) without changing the size' },
          { name: 'General Purpose SSD gp2', short: 'gp2', pick: 'Same jobs as gp3 (older type)', note: 'IOPS tied to size: 3 IOPS per GB, max 16,000 (at about 5,334 GB). Small volumes burst to 3,000 IOPS' },
          { name: 'Provisioned IOPS SSD io1', short: 'io1', pick: 'Critical databases that need steady, high IOPS', note: 'IOPS are set separately from size, about 50 IOPS per GB. Up to 64,000 IOPS on Nitro instances, 32,000 on other instances. Supports Multi-Attach' },
          { name: 'Provisioned IOPS SSD io2 Block Express', short: 'io2', pick: 'Highest performance: more than 64,000 IOPS, sub-millisecond latency', note: 'Up to 256,000 IOPS, 1,000 IOPS per GB. Supports Multi-Attach' },
          { name: 'Throughput Optimized HDD', short: 'st1', pick: 'Big, sequential reads: big data, data warehouse, log processing', note: 'Max 500 MB/s, 500 IOPS. Cannot be a boot volume' },
          { name: 'Cold HDD', short: 'sc1', pick: 'Data read rarely, lowest cost', note: 'Max 250 MB/s, 250 IOPS. Cannot be a boot volume' },
        ],
      },
      {
        title: 'Snapshot features',
        rows: [
          { name: 'Snapshot', pick: 'Point-in-time backup of a volume', note: 'Detaching the volume first is advised, not required. A snapshot uses I/O, so avoid heavy traffic times' },
          { name: 'Snapshot copy', pick: 'Move a volume to another AZ or region (DR), or add encryption', note: 'A snapshot copy can turn on encryption and pick the KMS key' },
          { name: 'EBS Snapshots Archive', pick: 'Keep old snapshots for a long time, cheaply', note: 'Up to 75% cheaper. Restore takes 24 to 72 hours' },
          { name: 'Recycle Bin', pick: 'Protect against deleting a snapshot by mistake', note: 'Deleted snapshots (and AMIs) wait in the bin. A retention rule keeps them 1 day to 1 year. The rule can be locked' },
          { name: 'Fast Snapshot Restore', short: 'FSR', pick: 'New volume must be fast from the first read (very big snapshots)', note: 'FSR fully loads the snapshot ahead of time. Expensive' },
        ],
      },
      {
        title: 'Attach, delete and encrypt options',
        rows: [
          { name: 'Multi-Attach', pick: 'Clustered Linux apps that share one disk (e.g. Teradata) and manage their own writes', note: 'io1/io2 only. Up to 16 Nitro instances in the same AZ, all with read/write. Needs a cluster-aware file system (not XFS/EXT4). Not for boot volumes. On Windows: io2 only' },
          { name: 'Delete on Termination', pick: 'Decide if a volume is deleted when its instance terminates', note: 'Default: on for the root volume, off for extra volumes. Turn it off for the root volume to keep the root data' },
          { name: 'Encryption', pick: 'Data must be encrypted at rest', note: 'Uses KMS keys (AES-256). Covers data at rest, data moving to the instance, snapshots, and volumes made from those snapshots. Almost no latency cost' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'EC2 instance store', serviceId: 'ec2', diff: 'A physical disk on the host. Faster than EBS, but its data is lost on stop, terminate or hardware failure.' },
      { name: 'Amazon EFS', serviceId: 'efs', diff: 'Shared network file system for many Linux instances across AZs. EBS is for one instance in one AZ.' },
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
      'If the question says boot volume, pick gp2, gp3, io1 or io2. Never st1 or sc1 (because st1 and sc1 cannot be boot volumes).',
      'If the question says a database needs more than 32,000 IOPS, pick io1/io2 on a Nitro instance (because io1 goes above 32,000 IOPS only on Nitro).',
      'If the question says cheapest disk for cold data, pick sc1. If it says big sequential throughput, pick st1.',
      'If the question says move a volume to another AZ or region, take a snapshot. Then restore the snapshot there.',
      'If the question says encrypt an existing volume: take a snapshot, copy the snapshot with encryption on, create a new volume from the copy, then attach the new volume.',
      'If the question says a snapshot was deleted by mistake, pick Recycle Bin. If it says no slow first read, pick Fast Snapshot Restore.',
      'If the question says the same disk on many instances in one AZ, pick io1/io2 Multi-Attach (max 16 instances).',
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
      { scope: 'subnet-private', why: 'Each AZ has one mount target in a subnet. A security group guards each mount target, on NFS port 2049.' },
      { scope: 'az', why: 'One Zone storage keeps all data in a single AZ' },
    ],
    oneLine: 'A managed shared network file system (NFS). Many Linux instances, in many AZs, can mount the same file system at the same time.',
    where:
      'EFS is a regional service. You reach EFS through mount targets: one mount target per AZ, each in a subnet of your VPC. ' +
      'Standard (Regional) storage keeps data across many AZs. One Zone storage keeps data in one AZ. EFS works with Linux only, not Windows.',
    builtOn: {
      text:
        'EFS speaks the standard NFS v4 protocol (4.0 and 4.1). Each AZ has a mount target (a network interface in your subnet). ' +
        'Through the mount target, Linux servers, containers and Lambda mount the file system like any network drive. A Regional file system stores data in several AZs.',
      parts: [
        { name: 'NFS v4 protocol' },
        { name: 'Mount targets (network interfaces)', serviceId: 'vpc' },
      ],
      diagrams: ['built-efs-mount-targets'],
    },
    variants: [
      {
        title: 'Performance mode (set at creation)',
        rows: [
          { name: 'General Purpose', pick: 'Default. Use when latency matters: web servers, CMS, WordPress', note: 'The only mode allowed with Elastic throughput. Recommended: General Purpose + Elastic' },
          { name: 'Max I/O', pick: 'Very parallel work: big data, media processing', note: 'Higher throughput, but higher latency' },
        ],
      },
      {
        title: 'Throughput mode',
        rows: [
          { name: 'Elastic', pick: 'Unpredictable load (recommended)', note: 'Scales up and down by itself, and you pay for what you use. Up to 3 GB/s reads, 1 GB/s writes' },
          { name: 'Provisioned', pick: 'Need fixed high throughput, whatever the size', note: 'E.g. 1 GB/s on 1 TB. You pay for the set throughput in advance. You can raise throughput any time, but lower it or switch mode only once per 24 h' },
          { name: 'Bursting', pick: 'Throughput can grow with stored size', note: 'E.g. 1 TB stored gives 50 MB/s, with bursts to 100 MB/s' },
        ],
      },
      {
        title: 'Storage classes and lifecycle',
        rows: [
          { name: 'Standard', pick: 'Files used often' },
          { name: 'Infrequent Access', short: 'EFS-IA', pick: 'Files used rarely', note: 'Lower storage price, but you pay a fee to read' },
          { name: 'Archive', pick: 'Files read a few times a year', note: 'Cheapest' },
          { name: 'Lifecycle policy', pick: 'Move files to a cheaper class after N days without access', note: 'Console defaults: 30 days to IA, 90 days to Archive. A file can move back to Standard on first access' },
        ],
      },
      {
        title: 'Availability',
        rows: [
          { name: 'Regional (Standard)', pick: 'Production: survives an AZ failure', note: 'Data in many AZs' },
          { name: 'One Zone / One Zone-IA', pick: 'Dev/test, cheaper', note: 'Data in one AZ. If that AZ fails, the data cannot be reached. Backups are available' },
        ],
      },
      {
        title: 'Access control (three layers)',
        rows: [
          { name: 'Security group', pick: 'Network: which instances can reach the mount target', note: 'Allow NFS port 2049' },
          { name: 'IAM file system policy', pick: 'Who may mount, and with what rights', note: 'E.g. read-only, write, root access. A resource policy attached to the file system' },
          { name: 'Access point', pick: 'Give each app its own entry: fixed user/group ID and root folder', note: 'The app sees only its own folder. The file system policy can require access points' },
          { name: 'POSIX permissions', pick: 'Normal Unix user/group IDs on files and folders', note: 'Without an access point, the UID/GID the client sends is trusted' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon EBS', serviceId: 'ebs', diff: 'A disk for one instance in one AZ. Cheaper than EFS. Works with Linux and Windows.' },
      { name: 'Amazon FSx for Windows File Server', serviceId: 'fsx', diff: 'Shared files for Windows (SMB, Active Directory). EFS is Linux NFS only.' },
      { name: 'Amazon S3', serviceId: 's3', diff: 'Object storage through an API, not a mounted file system.' },
    ],
    numbers: [
      { label: 'Cost', value: 'about 3x the price of a gp2 EBS volume, pay per use' },
      { label: 'NFS port', value: '2049' },
      { label: 'Clients', value: 'thousands at once' },
      { label: 'Size', value: 'grows by itself to petabytes' },
      { label: 'Elastic throughput', value: 'up to 3 GB/s reads, 1 GB/s writes' },
      { label: 'Provisioned throughput: lower or switch mode', value: 'once per 24 h (raise any time)' },
      { label: 'Savings from storage classes', value: 'up to 90%' },
    ],
    tips: [
      'If the question says shared files across AZs for Linux, pick EFS.',
      'If the question says Windows shared drive, pick FSx for Windows, not EFS (because EFS is Linux only).',
      'If the question says unpredictable throughput, pick Elastic mode.',
      'If the question says cut EFS cost, pick a lifecycle policy to EFS-IA / Archive. For dev, pick One Zone.',
      'If the question says mount fails, check that the security group allows NFS (port 2049) from the instances.',
      'If the question says each app only in its own folder with a fixed user ID, pick an EFS access point. If it says who can mount, or read-only, pick an IAM file system policy.',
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
      { scope: 'az', why: 'Single-AZ deployments live in one AZ. FSx for Lustre always lives in one AZ.' },
      { scope: 'onprem', why: 'Data centers mount the file system over VPN or Direct Connect. Windows DFS joins FSx for Windows with on-prem file servers.' },
      { scope: 'region', why: 'FSx for Lustre reads and writes an S3 bucket. FSx backups go to S3.' },
    ],
    oneLine: 'Fully managed third-party file systems: Windows File Server, Lustre, NetApp ONTAP, OpenZFS. Think of FSx as "RDS for file systems".',
    where:
      'The file system sits in your VPC subnets. FSx for Windows and FSx for ONTAP can be Single-AZ or Multi-AZ. ' +
      'FSx for Lustre is always in a single AZ. On-premises servers reach the file system over VPN or Direct Connect.',
    builtOn: {
      text: 'Each FSx type is the real third-party file system, run by AWS for you. FSx for Lustre can link to an S3 bucket. Then Lustre reads and writes the data in that bucket as files.',
      parts: [
        { name: 'Windows Server' },
        { name: 'Lustre' },
        { name: 'NetApp ONTAP' },
        { name: 'OpenZFS' },
        { name: 'Amazon S3 (Lustre link)', serviceId: 's3' },
      ],
      diagrams: ['built-fsx-real-filesystems'],
    },
    variants: [
      {
        title: 'File system types',
        rows: [
          { name: 'FSx for Windows File Server', pick: 'Windows shared drive: SMB, NTFS, Active Directory', note: 'ACLs, user quotas. Shadow copies let users restore old file versions themselves. DFS joins on-prem Windows file servers. Linux EC2 can mount the share too. Multi-AZ option, daily backups to S3. No S3 link (only Lustre has one)' },
          { name: 'FSx for Lustre', pick: 'HPC, ML, video processing, financial modelling, chip design (EDA)', note: 'The name comes from Linux + cluster. Hundreds of GB/s, sub-ms latency. Reads S3 as a file system and writes results back to S3' },
          { name: 'FSx for NetApp ONTAP', pick: 'Move ONTAP or on-prem NAS workloads; need NFS + SMB + iSCSI', note: 'Widest OS support (Linux, Windows, macOS, VMware Cloud on AWS, WorkSpaces, ECS, EKS). Dedup, compression, snapshots, instant clones. Storage grows and shrinks by itself' },
          { name: 'FSx for OpenZFS', pick: 'Move ZFS workloads; NFS only', note: 'Up to 1 million IOPS, under 0.5 ms. Snapshots, compression, instant clones. No dedup' },
        ],
      },
      {
        title: 'Lustre deployment options',
        rows: [
          { name: 'Scratch', pick: 'Temporary, short jobs, lowest cost', note: 'No replication, so data is lost if a server fails. Scratch 2: baseline 200 MB/s per TiB, bursts up to 1,300 MB/s per TiB' },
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
      { name: 'Amazon EFS', serviceId: 'efs', diff: 'Plain managed NFS for Linux. FSx gives special file systems (SMB, Lustre, ONTAP, ZFS).' },
      { name: 'S3 File Gateway', serviceId: 'storage-gateway', diff: 'Gives on-prem servers NFS/SMB access to S3. FSx is a real file system in AWS.' },
      { name: 'Amazon EBS', serviceId: 'ebs', diff: 'A block disk for one instance, not a shared file system.' },
    ],
    numbers: [
      { label: 'Windows', value: 'tens of GB/s, millions of IOPS, hundreds of PB' },
      { label: 'Lustre', value: 'hundreds of GB/s, millions of IOPS, sub-ms' },
      { label: 'OpenZFS', value: 'up to 1 million IOPS, under 0.5 ms' },
      { label: 'Lustre Scratch', value: 'Scratch 2: 200 MB/s per TiB baseline, burst up to 1,300 MB/s per TiB' },
    ],
    tips: [
      'If the question says Windows, SMB, NTFS or Active Directory, pick FSx for Windows File Server.',
      'If the question says users restore their own deleted or old files on a Windows share, pick FSx for Windows shadow copies.',
      'If the question says HPC, ML, "Lustre", or process data in S3, pick FSx for Lustre.',
      'If the question says Lustre for a short job, pick Scratch. If it says long-term or sensitive data, pick Persistent (because Persistent is replicated).',
      'If the question says NFS + SMB + iSCSI, or moving a NetApp NAS, pick FSx for NetApp ONTAP.',
      'If the question says moving ZFS, pick FSx for OpenZFS.',
      'If the question says clone a file system fast for testing, pick ONTAP or OpenZFS (because both have instant clones).',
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
    oneLine: 'A bridge from on-premises servers to AWS storage. Local servers use NFS, SMB or iSCSI, and the data goes to S3.',
    where:
      'The gateway runs in your data center, as a VM (VMware, Hyper-V, Linux KVM, Nutanix AHV) or as hardware. ' +
      'The gateway can also run on EC2. The gateway keeps a local cache for fast access, but the main copy of the data lives in AWS.',
    builtOn: {
      text: 'The data lands in normal AWS storage. File Gateway saves files as S3 objects. Volume Gateway keeps volume data in S3 and stores its snapshots as EBS snapshots. Tape Gateway archives tapes to Glacier.',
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
          { name: 'S3 File Gateway', pick: 'On-prem file shares (NFS/SMB) stored as S3 objects', note: 'Caches recent data locally. Writes to S3 Standard, Standard-IA, One Zone-IA or Intelligent-Tiering. Cannot write to Glacier directly, so use a lifecycle policy. One IAM role per gateway. SMB shares work with Active Directory' },
          { name: 'FSx File Gateway', pick: 'On-prem Windows users get low-latency access to FSx for Windows', note: 'The lecture says FSx File Gateway is going away, but AWS docs still list it. Do not expect FSx File Gateway as the answer' },
          { name: 'Volume Gateway: cached volumes', pick: 'Block disks (iSCSI) with main data in S3, hot data cached on-prem', note: 'Backed up as EBS snapshots. You can restore the snapshots as EBS volumes in AWS' },
          { name: 'Volume Gateway: stored volumes', pick: 'Whole dataset must stay on-prem, with backups in AWS', note: 'Scheduled backups to S3 as EBS snapshots' },
          { name: 'Tape Gateway', pick: 'Replace physical tape backups', note: 'Virtual tape library (VTL) over iSCSI. Works with common backup software. Tapes go to S3 and Glacier / Glacier Deep Archive' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS DataSync', serviceId: 'datasync', diff: 'Copies data to AWS on a schedule. Storage Gateway gives ongoing local access with a cache.' },
      { name: 'Amazon FSx', serviceId: 'fsx', diff: 'A file system that lives in AWS. The gateway lives on-prem.' },
      { name: 'Amazon EFS', serviceId: 'efs', diff: 'NFS inside AWS. S3 itself has no NFS, so the File Gateway adds NFS in front of S3.' },
    ],
    numbers: [
      { label: 'Gateway types', value: 'File (S3 / FSx), Volume (cached / stored), Tape' },
      { label: 'Protocols', value: 'NFS, SMB (file); iSCSI (volume); iSCSI VTL (tape)' },
    ],
    tips: [
      'If the question says on-prem NFS/SMB access to S3, pick S3 File Gateway.',
      'If the question says on-prem block disks backed up to AWS, pick Volume Gateway. All data on-prem means stored volumes. Main data in S3 means cached volumes.',
      'If the question says replace physical tapes, pick Tape Gateway.',
      'If the question says File Gateway to Glacier, write to S3 first, then use a lifecycle policy (because File Gateway cannot write to Glacier directly).',
      'If the question says low-latency local access to cloud data, pick the Storage Gateway cache.',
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
    oneLine: 'One place to plan, run and watch backups for many AWS services. Backups follow policies, with no scripts.',
    where:
      'AWS Backup is a regional service. Backups sit in a Backup Vault in the region. ' +
      'Backup plans can copy backups to other regions and other accounts for disaster recovery.',
    builtOn: {
      text:
        'AWS Backup often uses a service\'s own backup feature underneath. For example, an EC2 backup is an AMI built from EBS snapshots. An FSx backup uses the FSx built-in backups. ' +
        'AWS Backup adds plans, tags, vaults and cross-region copies on top.',
      parts: [
        { name: 'EBS snapshots', serviceId: 'ebs' },
        { name: 'EC2 AMIs', serviceId: 'ec2' },
        { name: 'FSx backups', serviceId: 'fsx' },
      ],
      diagrams: ['built-backup-native'],
    },
    variants: [
      {
        title: 'Building blocks',
        rows: [
          { name: 'Backup Plan', pick: 'Set how often, when, and how long to keep', note: 'Frequency (12 h, daily, weekly, monthly, cron), backup window, move to cold storage, retention. A plan can have many rules. Build plans from templates or JSON' },
          { name: 'Resource assignment', pick: 'Choose what the plan covers', note: 'By resource type or by tag, e.g. only "production"' },
          { name: 'Backup Vault', pick: 'Where backups are kept', note: 'Jobs: backup, restore, copy' },
          { name: 'Backup Vault Lock', pick: 'Nobody may delete or shorten backups (compliance, ransomware)', note: 'WORM (write once, read many). Not even the root user can delete a backup. Covers only backups made by AWS Backup' },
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
      { name: 'EBS snapshots', serviceId: 'ebs', diff: 'EBS snapshots back up one service only. AWS Backup manages backups for many services from one plan.' },
      { name: 'AWS Elastic Disaster Recovery', serviceId: 'drs', diff: 'Continuous replication of whole servers for fast failover, not scheduled backups.' },
      { name: 'S3 Object Lock', serviceId: 's3', diff: 'WORM for S3 objects. Vault Lock is WORM for AWS Backup vaults.' },
      { name: 'EBS Recycle Bin', serviceId: 'ebs', diff: 'Catches deleted EBS snapshots and AMIs, even ones made by your own scripts. Vault Lock only guards AWS Backup backups.' },
    ],
    numbers: [
      { label: 'Services', value: 'EC2, EBS, S3, RDS, Aurora, DynamoDB, DocumentDB, Neptune, EFS, FSx, Storage Gateway (Volume)' },
      { label: 'Example templates', value: 'Daily-35day-Retention, Daily-Monthly-1yr-Retention' },
    ],
    tips: [
      'If the question says central, policy-based backups across many services and accounts, pick AWS Backup.',
      'If the question says backups must never be deleted, even by root, pick Backup Vault Lock.',
      'If the question says protect snapshots made by your own scripts from accidental delete, pick EBS Recycle Bin, not Vault Lock (because Vault Lock only guards AWS Backup backups).',
      'If the question says back up only tagged resources, pick tag-based assignment in a Backup Plan.',
      'If the question says backups in another region or account for DR, pick cross-region / cross-account copy.',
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
    oneLine: 'Moves databases to (or from) AWS. The source database stays up during the move, and changes keep flowing to the target.',
    where: 'DMS runs on a replication instance in your VPC, or as DMS Serverless. DMS can move data from on-prem to AWS, from AWS to AWS, or from AWS to on-prem.',
    builtOn: {
      text:
        'A DMS replication instance is an EC2 instance that DMS creates in your VPC. ' +
        'The replication instance connects through source and target endpoints. The replication instance first copies all data (full load). Then it keeps copying changes (CDC, change data capture). ' +
        'Multi-AZ adds a standby replication instance in another AZ.',
      parts: [
        { name: 'EC2 instance', serviceId: 'ec2' },
        { name: 'VPC', serviceId: 'vpc' },
      ],
      diagrams: ['built-dms-replication-instance'],
    },
    variants: [
      {
        title: 'Same or different engine',
        rows: [
          { name: 'Homogeneous', pick: 'Same engine, e.g. Oracle to Oracle, on-prem PostgreSQL to RDS PostgreSQL', note: 'DMS only. RDS is just the platform, so the engine is still the same' },
          { name: 'Heterogeneous', pick: 'Different engine, e.g. SQL Server to Aurora', note: 'DMS + SCT' },
          { name: 'Schema Conversion Tool', short: 'SCT', pick: 'Convert the schema between different engines', note: 'OLTP: SQL Server/Oracle to MySQL/PostgreSQL/Aurora. Analytics: Teradata/Oracle to Redshift. Best installed on-prem' },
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
          { name: 'Full load + CDC', pick: 'Copy everything, then keep changes flowing until cutover', note: 'CDC means Change Data Capture' },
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
      { name: 'AWS Snow Family', serviceId: 'snow', diff: 'Ships bulk data on a device. Often paired with DMS: Snowball first, then DMS CDC for changes.' },
    ],
    numbers: [
      { label: 'Multi-AZ standby', value: 'synchronous, in a second AZ' },
      { label: 'Task types', value: 'full load, full load + CDC, CDC only' },
    ],
    tips: [
      'If the question says different engines, pick DMS + SCT. If it says same engine, pick DMS only.',
      'If the question says keep the source running and replicate changes, pick CDC.',
      'If the question says huge database over a slow link, pick Snowball for the bulk data, then DMS for changes.',
      'If the question says ongoing replication from on-prem, pick DMS (or DataSync for files).',
      'If the question says load swings, no capacity planning, least ops, pick DMS Serverless.',
      'If the question says stream S3 files into Kinesis with no code, pick DMS with an S3 source and a Kinesis target.',
      'If the question says the target needs indexes, foreign keys or procedures, do not pick Basic Schema Copy. Pick SCT (because Basic Schema Copy makes only tables and primary keys).',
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
    oneLine: 'Lift-and-shift (rehost) servers into AWS. Server disks are copied continuously, then you cut over with little downtime.',
    where:
      'MGN is a regional service. Agents on your source servers send disk data to a low-cost staging area (EC2 + EBS). ' +
      'At cutover, MGN launches right-sized EC2 instances. AWS now calls MGN "AWS Transform MGN". MGN was formerly CloudEndure Migration.',
    variants: [
      {
        title: 'Other server migration tools',
        rows: [
          { name: 'VM Import/Export', pick: 'Bring existing VMs into EC2, or export EC2 back on-prem', note: 'Also a disaster recovery store: keep copies of on-prem VM images in AWS as AMIs' },
          { name: 'Server Migration Service', short: 'SMS', pick: 'Do not pick: retired 31 March 2022', note: 'AWS points to MGN instead' },
          { name: 'Amazon Linux 2 as a VM', pick: 'Run the Amazon Linux OS on-prem (VMware, KVM, VirtualBox, Hyper-V)', note: 'ISO image' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Database Migration Service', serviceId: 'dms', diff: 'Moves databases. MGN moves whole servers.' },
      { name: 'AWS Elastic Disaster Recovery', serviceId: 'drs', diff: 'Same agent + staging idea as MGN, but for failover and failback, not a one-way move.' },
      { name: 'VMware Cloud on AWS', serviceId: 'vmware-cloud', diff: 'Keep running VMware tools on AWS. MGN turns servers into native EC2.' },
    ],
    numbers: [
      { label: 'Cutover', value: 'minutes of downtime' },
    ],
    tips: [
      'If the question says lift-and-shift or rehost servers, pick MGN.',
      'If the question uses the old names CloudEndure Migration or Server Migration Service (SMS), pick MGN.',
      'If the question says plan the migration first, pick Application Discovery Service (it finds servers and dependencies).',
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
    where: 'Collectors run on-premises. The results go to a home region in AWS for planning.',
    variants: [
      {
        title: 'Discovery methods',
        rows: [
          { name: 'Agentless Discovery (Connector)', pick: 'Quick inventory of VMs without touching each one', note: 'VM inventory, config, CPU / memory / disk history' },
          { name: 'Agent-based Discovery (Agent)', pick: 'Need dependency mapping between servers', note: 'Runs inside each VM. Collects config, performance, running processes, network connections' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Migration Hub', serviceId: 'migration-hub', diff: 'Where discovery results were viewed and migrations tracked.' },
      { name: 'AWS Application Migration Service', serviceId: 'mgn', diff: 'Does the actual server move. Discovery only plans it.' },
    ],
    tips: [
      'If the question says find server utilization and dependencies before migrating, pick Application Discovery Service.',
      'If the question needs network connections between servers, pick agent-based discovery, not agentless (because only the agent collects network connections).',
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
      'A regional console. Migration Hub is closed to new customers since 7 November 2025, but existing customers can keep using it. ' +
      'AWS Transform is the successor. Exam questions may still name Migration Hub.',
    lookAlikes: [
      { name: 'AWS Application Discovery Service', serviceId: 'discovery', diff: 'Collects the server data. Migration Hub shows it and tracks progress.' },
    ],
    tips: [
      'If the question says track migration progress in one place, pick Migration Hub.',
      'If the question says discover servers and dependencies, pick Application Discovery Service (the results are shown in Migration Hub).',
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
    oneLine: 'Keeps a live copy of your servers in AWS. If disaster strikes, you fail over in minutes, and you fail back later.',
    where: 'A regional service. Source servers can be physical, virtual or in another cloud. DRS was formerly CloudEndure Disaster Recovery.',
    builtOn: {
      text:
        'An agent on each source server copies disk blocks continuously, as the blocks are written. ' +
        'In a staging area subnet, small replication servers write the blocks to cheap EBS volumes and take snapshots. On failover, DRS launches EC2 recovery instances.',
      parts: [
        { name: 'Replication agent' },
        { name: 'Staging area subnet', serviceId: 'vpc' },
        { name: 'Replication servers + EBS volumes and snapshots', serviceId: 'ebs' },
        { name: 'EC2 recovery instances', serviceId: 'ec2' },
      ],
      diagrams: ['built-drs-staging'],
    },
    variants: [
      {
        title: 'Recovery targets',
        rows: [
          { name: 'Recovery Point Objective', short: 'RPO', pick: 'How much data you may lose', note: 'Time from the last backup to the disaster. Hourly backups mean up to 1 hour of data lost' },
          { name: 'Recovery Time Objective', short: 'RTO', pick: 'How much downtime you may have', note: 'Time from the disaster to recovery. Lower RPO/RTO means higher cost' },
        ],
      },
      {
        title: 'DR strategies (cheapest/slowest -> costliest/fastest)',
        rows: [
          { name: 'Backup and Restore', pick: 'Lowest cost; long recovery is fine', note: 'Only backups in AWS (snapshots, Storage Gateway, Snowball to S3 then Glacier). High RPO and RTO' },
          { name: 'Pilot Light', pick: 'Keep only the critical core (the data) always on', note: 'The DB replicates, but servers are not running. On failover, you start compute and switch DNS. Pilot Light cannot serve traffic until you act' },
          { name: 'Warm Standby', pick: 'Full system running at minimum size', note: 'Can serve traffic at once, at small size. On failover, Auto Scaling grows the system to full load' },
          { name: 'Multi-Site / Hot Site', pick: 'Lowest RTO (seconds to minutes), money no object', note: 'Full production in two places, active-active. E.g. Aurora Global Database in another region' },
        ],
      },
      {
        title: 'How DRS works',
        rows: [
          { name: 'Replication agent + staging area', pick: 'Continuous block-level copy at low cost', note: 'Low-cost EC2 + EBS in AWS' },
          { name: 'Failover', pick: 'Disaster: launch production in AWS', note: 'Within minutes. Recovery uses bigger EC2 and better EBS than staging' },
          { name: 'Failback', pick: 'Source site is back: return to it' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Application Migration Service', serviceId: 'mgn', diff: 'Same agent + staging idea as DRS, but a one-way move (cutover), not DR.' },
      { name: 'AWS Backup', serviceId: 'backup', diff: 'Scheduled backups (higher RPO). DRS replicates continuously.' },
    ],
    numbers: [
      { label: 'Failover', value: 'within minutes' },
      { label: 'Replication', value: 'continuous, block level' },
      { label: 'Backup and Restore with weekly Snowball', value: 'RPO about 1 week' },
    ],
    tips: [
      'If the question says how much data you may lose, that is RPO. If it says how much downtime, that is RTO.',
      'If the question says only the database is running and servers start on failover, pick Pilot Light.',
      'If the question says everything runs small and scales up on failover, pick Warm Standby.',
      'If the question says lowest RTO, full scale in two places, pick Multi-Site (active-active).',
      'If the question says recover physical/virtual servers to AWS in minutes, pick Elastic Disaster Recovery.',
      'If the question says a backup link for when Direct Connect fails, pick Site-to-Site VPN.',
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
    oneLine: 'Copies large amounts of files into, out of, or between AWS storage, on a schedule. DataSync keeps file permissions and metadata.',
    where:
      'A regional service. To copy from on-prem storage, you need the DataSync agent, which makes an encrypted link to AWS. ' +
      'No agent is needed between AWS storage services, or between S3 and object storage in other clouds (e.g. Google Cloud Storage, Azure Blob).',
    builtOn: {
      text:
        'To copy to or from on-prem storage, DataSync uses an agent: a VM appliance you deploy next to your storage. ' +
        'The DataSync service writes the files to S3, EFS or FSx, and checks the files after the copy. Between AWS storage services in one account, no agent is needed.',
      parts: [
        { name: 'DataSync agent (VM)' },
      ],
      diagrams: ['built-datasync-agent'],
    },
    variants: [
      {
        title: 'Sources and destinations',
        rows: [
          { name: 'On-prem / other cloud -> AWS', pick: 'NFS, SMB, HDFS and similar sources', note: 'Needs the agent. Snowcone shipped with the agent built in' },
          { name: 'AWS -> AWS', pick: 'Copy between S3, EFS and FSx', note: 'No agent' },
          { name: 'AWS targets', pick: 'S3 (any storage class, including Glacier), EFS, FSx', note: 'Copies in either direction' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Storage Gateway', serviceId: 'storage-gateway', diff: 'Ongoing local access with a cache. DataSync copies on a schedule.' },
      { name: 'AWS Transfer Family', serviceId: 'transfer-family', diff: 'An FTP/SFTP endpoint for users and partners. DataSync runs bulk sync jobs.' },
      { name: 'AWS Snow Family', serviceId: 'snow', diff: 'Offline: ship a device when the network is too slow.' },
      { name: 'AWS Database Migration Service', serviceId: 'dms', diff: 'Moves databases, with continuous CDC. DataSync moves files.' },
    ],
    numbers: [
      { label: 'Per task', value: 'up to 10 Gbps; you can set a bandwidth limit' },
      { label: 'Schedule', value: 'hourly, daily or weekly (not continuous)' },
    ],
    tips: [
      'If the question says move files and keep permissions / metadata, pick DataSync.',
      'If the question says scheduled sync from on-prem to AWS, or from AWS to AWS, pick DataSync.',
      'If the question says an on-prem NFS/SMB source, install the DataSync agent.',
      'If the question says continuous sync, do not pick DataSync (because DataSync is scheduled, not continuous).',
      'If the question says on-prem to EFS over Direct Connect, privately, the path is: agent, then DX private VIF, then a DataSync interface VPC endpoint. VPC peering or an S3 gateway endpoint cannot carry on-prem traffic.',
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
      'A regional service. Clients reach an endpoint, and you can add your own host name with Route 53. ' +
      'The service uses an IAM role to read and write S3 or EFS.',
    variants: [
      {
        title: 'Protocols',
        rows: [
          { name: 'SFTP', pick: 'Secure file transfer over SSH', note: 'Encrypted' },
          { name: 'FTPS', pick: 'FTP over SSL/TLS', note: 'Encrypted' },
          { name: 'FTP', pick: 'Old clients that only speak plain FTP', note: 'Not encrypted. Allowed only inside a VPC, not on the internet' },
          { name: 'AS2', pick: 'Business-to-business data exchange', note: 'Not in the course notes' },
        ],
      },
      {
        title: 'Who can log in',
        rows: [
          { name: 'Service-managed users', pick: 'Simple: keep users in the service' },
          { name: 'External identity', pick: 'Use existing logins', note: 'Active Directory, LDAP, Okta, Cognito, SAML 2.0 IdP, or a custom source' },
          { name: 'Per-user IAM role', pick: 'Each user or partner sees only their own bucket or prefix', note: 'The role (plus an optional scope-down policy) limits access. Uploads are logged in CloudTrail' },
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
      'If the question says FTP / FTPS / SFTP into S3 or EFS, pick Transfer Family.',
      'If the question says partners keep their FTP tools and data lands in S3, pick Transfer Family.',
      'If the question says each vendor only in their own folder, pick an IAM role per user, scoped to the bucket/prefix.',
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
      { scope: 'region', why: 'AWS loads the data from the device into S3 in a region (or exports data from S3 onto the device)' },
    ],
    oneLine: 'Rugged physical devices shipped to you. You load data offline and ship the device back, or you compute where there is no network.',
    where:
      'The device sits at your site: data center, truck, ship, mine. AWS then imports the data from the device into S3. ' +
      '"Edge" here means a remote site, not a CloudFront edge location. ' +
      'Since 7 November 2025 Snowball Edge is only for existing customers. New customers are pointed to DataSync, AWS Data Transfer Terminal or partners.',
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
          { name: 'Snowball', pick: 'One-off bulk move', note: 'About 1 week end to end. Add DMS afterwards for changes' },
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
      'If the question says TB to PB, one-off, slow or costly network, more than a week online, pick Snowball.',
      'If the question says compute with no internet (ship, truck, mine), pick Snowball Edge Compute Optimized.',
      'If the question says Snowball into Glacier, import to S3 first, then use a lifecycle policy. Snowball never imports directly into Glacier.',
      'If the question says ongoing sync, do not pick Snow. Pick DataSync, DMS, VPN or Direct Connect.',
      'If the question says copy between AWS Regions, do not pick Snow (because Snow is for on-prem or edge to AWS). Pick S3 replication, DataSync or aws s3 sync.',
    ],
    diagrams: ['snow-import', 'snow-edge-compute'],
    links: [
      { to: 's3', kind: 'sends', label: 'imports into' },
      { to: 'datasync', kind: 'alternative', label: 'online transfer' },
      { to: 'direct-connect', kind: 'alternative', label: 'network link' },
    ],
  },
];
