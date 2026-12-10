import type { Diagram } from '../../types';
import { E, G, I, N } from './h';

const EC2 = 'Res_Amazon-EC2_Instance';
const EC2S = 'Res_Amazon-EC2_Instances';
const VOL = 'Res_Amazon-Elastic-Block-Store_Volume';
const SNAP = 'Res_Amazon-Elastic-Block-Store_Snapshot';
const S3 = 'Arch_Amazon-Simple-Storage-Service';
const BUCKET = 'Res_Amazon-Simple-Storage-Service_Bucket';
const EFS = 'Arch_Amazon-EFS';
const SERVER = 'Res_Server';
const SERVERS = 'Res_Servers';
const DB = 'Res_Database';
const VAULT = 'Res_AWS-Backup_Backup-Vault';
const DATASYNC = 'Arch_AWS-DataSync';
const SNOW = 'Arch_AWS-Snowball-Edge';

export const storageDiagrams: Diagram[] = [
  // ---------- EBS ----------
  {
    id: 'ebs-move-az',
    serviceId: 'ebs',
    title: 'Move an EBS volume to another AZ or region',
    caption:
      'An EBS volume is locked to one AZ. To move the volume, take a snapshot. Then create a new volume from the snapshot in the AZ you want. ' +
      'A snapshot lives at region level, so any AZ in that region can use the snapshot. ' +
      'To go to another region, copy the snapshot there first, then create the volume.',
    nodes: [
      G('ra', 'region', 0, 0, 900, 260, 'Region A'),
      G('aza', 'az', 20, 45, 210, 180, 'AZ a'),
      I('vol', 50, 95, VOL, 'EBS volume', 'gp3, 100 GiB'),
      I('snap', 370, 95, SNAP, 'Snapshot', 'region-level, in S3'),
      G('azb', 'az', 670, 45, 210, 180, 'AZ b'),
      I('newvol', 700, 95, VOL, 'New EBS volume', 'same data, AZ b'),
      G('rb', 'region', 0, 320, 900, 260, 'Region B'),
      N('rule', 20, 400, 260, 'A volume is tied to one AZ. A snapshot is not: it serves the whole region.'),
      I('copy', 370, 415, SNAP, 'Snapshot copy', 'copied across regions'),
      G('azc', 'az', 670, 365, 210, 180, 'AZ a (Region B)'),
      I('volb', 700, 415, VOL, 'New EBS volume', 'in Region B'),
    ],
    edges: [
      E('vol', 'snap', '1. snapshot'),
      E('snap', 'newvol', '2. create volume'),
      E('snap', 'copy', 'or: copy snapshot', { dashed: true, from: 'b', to: 't' }),
      E('copy', 'volb', 'create volume', { dashed: true }),
    ],
  },
  {
    id: 'ebs-encrypt-existing',
    serviceId: 'ebs',
    title: 'Encrypt an existing unencrypted EBS volume',
    caption:
      'You cannot turn on encryption for a volume that already exists. Instead, take a snapshot of the volume. Copy the snapshot with encryption on (pick a KMS key). ' +
      'Then create a new volume from the encrypted copy, and attach the new volume. ' +
      'A shortcut: create the new volume straight from the unencrypted snapshot and tick "encrypt". ' +
      'Everything made from an encrypted snapshot is encrypted too.',
    nodes: [
      I('vol', 0, 170, VOL, 'Old volume', 'unencrypted'),
      I('snap', 260, 170, SNAP, 'Snapshot', 'unencrypted'),
      I('kms', 570, 0, 'Arch_AWS-Key-Management-Service', 'KMS key', 'AWS or customer managed', { w: 170 }),
      I('enc', 580, 170, SNAP, 'Snapshot copy', 'encrypted'),
      I('newvol', 840, 170, VOL, 'New volume', 'encrypted'),
      I('ec2', 1100, 170, EC2, 'EC2 instance', 'swap the volume'),
      N('rule', 0, 330, 520, 'No in-place encryption. Copies, snapshots and volumes made from an encrypted volume stay encrypted.'),
    ],
    edges: [
      E('vol', 'snap', '1. snapshot'),
      E('snap', 'enc', '2. copy + encrypt'),
      E('kms', 'enc', undefined, { dashed: true, tone: 'muted', from: 'b', to: 't' }),
      E('enc', 'newvol', '3. create'),
      E('newvol', 'ec2', '4. attach'),
    ],
  },

  // ---------- EFS ----------
  {
    id: 'efs-shared-asg',
    serviceId: 'efs',
    title: 'One EFS file system shared by an Auto Scaling group',
    caption:
      'EFS has one mount target (a network interface with an IP) in each AZ. EC2 instances mount the file system through the mount target in their own AZ, over NFS port 2049. ' +
      'Every instance sees the same files, so a new instance from the Auto Scaling group gets the shared content at once. ' +
      'Exam hint: if the question says shared Linux files across AZs, pick EFS.',
    nodes: [
      G('region', 'region', 0, 0, 1000, 656, 'Region'),
      G('vpc', 'vpc', 20, 40, 960, 456, 'VPC'),
      G('aza', 'az', 40, 80, 293, 396, 'AZ a'),
      G('azb', 'az', 353, 80, 293, 396, 'AZ b'),
      G('azc', 'az', 666, 80, 293, 396, 'AZ c'),
      G('asg', 'asg', 55, 118, 890, 166, 'Auto Scaling group', 'web servers', { spans: true }),
      I('ea', 110, 158, EC2, 'EC2', 'mounts /mnt/shared'),
      I('eb', 425, 158, EC2, 'EC2', 'mounts /mnt/shared'),
      I('ec', 740, 158, EC2, 'EC2', 'mounts /mnt/shared'),
      I('mta', 110, 350, 'Res_Amazon-VPC_Elastic-Network-Interface', 'Mount target', '10.0.1.25'),
      I('mtb', 425, 350, 'Res_Amazon-VPC_Elastic-Network-Interface', 'Mount target', '10.0.2.25'),
      I('mtc', 740, 350, 'Res_Amazon-VPC_Elastic-Network-Interface', 'Mount target', '10.0.3.25'),
      I('efs', 425, 530, EFS, 'EFS file system', 'Standard, regional'),
      N('sg', 40, 540, 320, 'Mount target security group: allow NFS 2049 from the EC2 security group.'),
    ],
    edges: [
      E('ea', 'mta', 'NFS 2049', { from: 'b', to: 't' }),
      E('eb', 'mtb', 'NFS 2049', { from: 'b', to: 't' }),
      E('ec', 'mtc', 'NFS 2049', { from: 'b', to: 't' }),
      E('mta', 'efs', undefined, { from: 'b', to: 't' }),
      E('mtb', 'efs', undefined, { from: 'b', to: 't' }),
      E('mtc', 'efs', undefined, { from: 'b', to: 't' }),
    ],
  },
  {
    id: 'efs-lifecycle',
    serviceId: 'efs',
    title: 'EFS lifecycle: Standard -> IA -> Archive',
    caption:
      'A lifecycle policy moves a file to a cheaper storage class when nobody has read it for a set number of days (console defaults: 30 days to IA, 90 days to Archive). ' +
      'The app still sees the same file at the same path. Only the price and the first-byte speed change. ' +
      'An optional setting moves a file back to Standard on its first access. Exam hint: if the question says cut EFS cost, pick lifecycle to IA / Archive.',
    nodes: [
      I('ec2', 0, 220, EC2, 'App servers', 'read and write files'),
      G('fs', 'plain', 280, 0, 840, 490, 'One EFS file system'),
      I('std', 330, 80, 'Res_Amazon-Elastic-File-System_EFS-Standard', 'Standard', 'frequent access'),
      I('ia', 630, 220, 'Res_Amazon-Elastic-File-System_EFS-Standard-Infrequent-Access', 'Infrequent Access', 'cheaper, read fee'),
      I('arch', 930, 360, 'Res_Amazon-Simple-Storage-Service-Glacier_Archive', 'Archive', 'cheapest, rare reads'),
      N('rule', 300, 360, 300, 'Days count from the last access, not from file creation.'),
    ],
    edges: [
      E('ec2', 'std', 'NFS'),
      E('std', 'ia', 'not read 30 days', { from: 'r', to: 't' }),
      E('ia', 'arch', 'not read 90 days', { from: 'b', to: 'l' }),
      E('ia', 'std', 'first access', { dashed: true, tone: 'good', from: 'l', to: 'b' }),
      E('arch', 'std', 'first access', { dashed: true, tone: 'good', from: 't', to: 't' }),
    ],
  },

  // ---------- FSx ----------
  {
    id: 'fsx-windows-multi-az',
    serviceId: 'fsx',
    title: 'FSx for Windows File Server, Multi-AZ, joined to AD',
    caption:
      'FSx for Windows gives Windows users an SMB file share with NTFS permissions. It joins your Active Directory (AWS Managed AD or your own), so users log in with their normal accounts. ' +
      'Multi-AZ keeps a standby file server in a second AZ. If the preferred file server fails, the same DNS name points at the standby. ' +
      'Office users reach the share over VPN or Direct Connect. Exam hint: if the question says Windows, SMB or AD, pick FSx for Windows.',
    nodes: [
      G('dc', 'onprem', 0, 140, 230, 176, 'Office'),
      I('users', 40, 190, 'Res_Users', 'Windows users', 'map \\\\fs.corp.local'),
      I('link', 310, 190, 'Arch_AWS-Direct-Connect', 'VPN or Direct Connect', undefined, { w: 170 }),
      N('rule', 0, 350, 330, 'One DNS name for the share. It follows the active server after failover.'),
      G('vpc', 'vpc', 610, 0, 615, 420, 'VPC'),
      G('aza', 'az', 630, 40, 230, 336, 'AZ a'),
      I('fsa', 670, 90, 'Arch_Amazon-FSx-for-WFS', 'FSx (preferred)', 'active file server'),
      I('ec2', 670, 250, EC2, 'Windows EC2', 'SMB client'),
      G('azb', 'az', 970, 40, 230, 180, 'AZ b'),
      I('fsb', 1010, 90, 'Arch_Amazon-FSx-for-WFS', 'FSx (standby)', 'takes over on failure'),
      I('ad', 1000, 300, 'Res_AWS-Directory-Service_AWS-Managed-Microsoft-AD', 'Managed Microsoft AD', 'or self-managed AD', { w: 170 }),
    ],
    edges: [
      E('users', 'link', 'SMB'),
      E('link', 'fsa', 'SMB 445'),
      E('ec2', 'fsa', 'SMB', { from: 't', to: 'b' }),
      E('fsa', 'fsb', 'sync replication'),
      E('fsb', 'ad', 'joined to AD', { dashed: true, from: 'b', to: 't' }),
    ],
  },
  {
    id: 'fsx-lustre-s3',
    serviceId: 'fsx',
    title: 'FSx for Lustre linked to S3 for HPC',
    caption:
      'The Lustre file system is linked to an S3 bucket. Files show up at once, and the data of a file loads from S3 the first time a node reads that file. ' +
      'Hundreds of compute nodes then read in parallel at sub-millisecond latency. Results are written to Lustre and exported back to S3. ' +
      'Scratch means temporary and fastest, with no replication. Persistent means long-term, replicated inside one AZ. Exam hint: if the question says HPC, ML or Linux cluster, pick Lustre.',
    nodes: [
      G('region', 'region', 0, 0, 1060, 420, 'Region'),
      I('s3', 40, 200, BUCKET, 'S3 bucket', 'input/ and results/'),
      G('az', 'az', 420, 40, 620, 356, 'AZ a'),
      I('fsx', 470, 260, 'Arch_Amazon-FSx-for-Lustre', 'FSx for Lustre', 'scratch or persistent', { w: 170 }),
      I('batch', 840, 90, 'Arch_AWS-Batch', 'AWS Batch', 'schedules HPC jobs'),
      I('ec2', 830, 260, EC2S, 'HPC compute nodes', 'Lustre client (Linux)', { w: 170 }),
      N('rule', 0, 450, 520, 'Lustre lives in one AZ. Put the compute nodes in the same AZ for the lowest latency.'),
    ],
    edges: [
      E('s3', 'fsx', '1. linked: load on first read'),
      E('batch', 'ec2', 'launches', { from: 'b', to: 't' }),
      E('fsx', 'ec2', '2. read input, 3. write'),
      E('fsx', 's3', '4. export results', { dashed: true, from: 'b', to: 'b' }),
    ],
  },

  // ---------- Storage Gateway ----------
  {
    id: 'storage-gateway-s3-file',
    serviceId: 'storage-gateway',
    title: 'S3 File Gateway: on-prem file shares backed by S3',
    caption:
      'On-prem apps keep using NFS or SMB. The S3 File Gateway (a VM in your data center) stores each file as an object in S3, over HTTPS. ' +
      'Recently used files stay in the local cache, so reads are fast. SMB shares can use your Active Directory for logins. ' +
      'The gateway cannot write to Glacier directly, so use an S3 lifecycle rule. Exam hint: if the question says on-prem NFS/SMB into S3, pick S3 File Gateway.',
    nodes: [
      G('dc', 'onprem', 0, 0, 540, 310, 'Data center'),
      I('apps', 40, 110, SERVERS, 'App servers', 'NFS / SMB clients'),
      I('gw', 330, 110, 'Res_AWS-Storage-Gateway_Amazon-S3-File-Gateway', 'S3 File Gateway', 'VM + local cache', { w: 170 }),
      N('rule', 40, 240, 460, 'Cache = most recently used files on-prem. All files live in S3.'),
      G('region', 'region', 690, 0, 560, 250, 'Region'),
      I('s3', 740, 110, BUCKET, 'S3 bucket', 'Standard / IA / Int-Tiering'),
      I('gl', 1060, 110, 'Res_Amazon-Simple-Storage-Service_S3-Glacier-Flexible-Retrieval', 'Glacier', 'old files'),
    ],
    edges: [
      E('apps', 'gw', 'NFS / SMB'),
      E('gw', 's3', 'HTTPS (internet or DX)'),
      E('s3', 'gl', 'lifecycle rule'),
    ],
  },
  {
    id: 'storage-gateway-volume-cached',
    serviceId: 'storage-gateway',
    title: 'Volume Gateway (cached): iSCSI disks backed by S3',
    caption:
      'On-prem servers see a normal iSCSI disk. With cached volumes, the full data lives in S3 and only hot data stays in the local cache. ' +
      'Point-in-time EBS snapshots of the volume let you restore it as an EBS volume in AWS, for example for DR on EC2. ' +
      'Stored volumes are the other mode: all data stays on-prem and is backed up to S3 on a schedule.',
    nodes: [
      G('dc', 'onprem', 0, 0, 560, 420, 'Data center'),
      I('app', 40, 160, SERVER, 'App server', 'iSCSI initiator'),
      I('gw', 330, 160, 'Res_AWS-Storage-Gateway_Cached-Volume', 'Volume Gateway', 'cached volume, hot data', { w: 170 }),
      N('rule', 40, 320, 480, 'Cached: data in S3, hot data local. Stored: all data local, async backup to S3.'),
      G('region', 'region', 650, 0, 620, 420, 'Region'),
      I('s3', 700, 60, S3, 'Amazon S3', 'full volume data'),
      I('snap', 700, 260, SNAP, 'EBS snapshots', 'point in time'),
      I('ebs', 1000, 260, VOL, 'EBS volume', 'restored copy'),
      I('ec2', 1000, 60, EC2, 'EC2', 'DR or test'),
    ],
    edges: [
      E('app', 'gw', 'iSCSI'),
      E('gw', 's3', 'primary data'),
      E('gw', 'snap', 'snapshots', { dashed: true }),
      E('snap', 'ebs', 'restore'),
      E('ebs', 'ec2', 'attach', { from: 't', to: 'b' }),
    ],
  },
  {
    id: 'storage-gateway-tape',
    serviceId: 'storage-gateway',
    title: 'Tape Gateway: replace physical tapes with S3 and Glacier',
    caption:
      'Your backup software keeps writing to "tapes", but the tapes are virtual tapes in a virtual tape library (iSCSI VTL). ' +
      'Active tapes are stored in S3. When the backup software ejects a tape, the tape moves to Glacier or Glacier Deep Archive for cheap long-term keeping. ' +
      'The backup process does not change. Exam hint: if the question says replace tape backup, pick Tape Gateway.',
    nodes: [
      G('dc', 'onprem', 0, 0, 560, 310, 'Data center'),
      I('bk', 40, 110, SERVER, 'Backup server', 'existing backup software'),
      I('gw', 330, 110, 'Res_AWS-Storage-Gateway_Tape-Gateway', 'Tape Gateway', 'virtual tape library', { w: 170 }),
      N('rule', 40, 240, 480, 'Getting an archived tape back takes hours, not seconds.'),
      G('region', 'region', 650, 0, 600, 250, 'Region'),
      I('s3', 700, 110, 'Res_AWS-Storage-Gateway_Virtual-Tape-Library', 'S3 (tape library)', 'active virtual tapes'),
      I('gda', 1020, 110, 'Res_Amazon-Simple-Storage-Service_S3-Glacier-Deep-Archive', 'Glacier / Deep Archive', 'archived tapes', { w: 190 }),
    ],
    edges: [
      E('bk', 'gw', 'iSCSI VTL'),
      E('gw', 's3', 'HTTPS'),
      E('s3', 'gda', 'eject = archive'),
    ],
  },

  {
    id: 'built-storage-gateway',
    serviceId: 'storage-gateway',
    title: 'Storage Gateway underneath: one VM on-prem, AWS storage behind it',
    caption:
      'The gateway is a VM (or hardware box) in your data center. Each gateway type writes into normal AWS storage. ' +
      'S3 File Gateway stores each file as an S3 object. Volume Gateway keeps volume data in S3 and its snapshots as EBS snapshots. ' +
      'Tape Gateway archives tapes to Glacier Flexible Retrieval or Deep Archive. Exam hint: you can restore a Volume Gateway snapshot as an EBS volume for EC2.',
    nodes: [
      G('dc', 'onprem', 0, 130, 520, 190, 'Data center'),
      I('apps', 40, 180, SERVERS, 'Your servers', 'NFS / SMB / iSCSI'),
      I('gw', 300, 180, 'Arch_AWS-Storage-Gateway', 'Storage Gateway', 'VM or hardware appliance', { w: 180 }),
      G('region', 'region', 640, 0, 620, 470, 'Region'),
      I('s3', 700, 40, BUCKET, 'S3 bucket', 'File Gateway: files as objects', { w: 190 }),
      I('snap', 700, 190, SNAP, 'EBS snapshots', 'Volume Gateway backups'),
      I('gl', 700, 340, 'Res_Amazon-Simple-Storage-Service_S3-Glacier-Deep-Archive', 'Glacier / Deep Archive', 'Tape Gateway archive', { w: 190 }),
      I('ebs', 1040, 190, VOL, 'EBS volume', 'restored for EC2'),
    ],
    edges: [
      E('apps', 'gw'),
      E('gw', 's3', 'File'),
      E('gw', 'snap', 'Volume'),
      E('gw', 'gl', 'Tape'),
      E('snap', 'ebs', 'restore', { dashed: true }),
    ],
  },

  // ---------- AWS Backup ----------
  {
    id: 'backup-plan-cross-region',
    serviceId: 'backup',
    title: 'AWS Backup plan by tag, copied to another region',
    caption:
      'A backup plan sets the schedule and how long to keep backups. The plan picks resources by tag, so any new resource tagged backup=prod is covered at once. ' +
      'Backups land in a backup vault. A copy rule sends each recovery point to a vault in another region (or another account) for disaster recovery. ' +
      'Exam hint: if the question says one central, policy-based backup for many services, pick AWS Backup.',
    nodes: [
      G('ra', 'region', 0, 0, 950, 500, 'Region A'),
      I('plan', 25, 180, 'Res_AWS-Backup_Backup-Plan', 'Backup plan', 'daily 02:00, keep 35 days'),
      N('rule', 25, 330, 240, 'Add a copy to another account too, against ransomware.'),
      G('res', 'plain', 350, 30, 230, 440, 'Tag backup=prod'),
      I('ec2', 390, 80, EC2, 'EC2'),
      I('rds', 390, 216, 'Arch_Amazon-RDS', 'RDS'),
      I('efs', 390, 352, EFS, 'EFS'),
      I('va', 750, 216, VAULT, 'Backup vault', 'Region A'),
      G('rb', 'region', 1050, 150, 250, 200, 'Region B'),
      I('vb', 1100, 216, VAULT, 'Backup vault', 'Region B copy'),
    ],
    edges: [
      E('plan', 'res', 'selects by tag'),
      E('res', 'va', '1. backup jobs'),
      E('va', 'vb', '2. copy rule'),
    ],
  },
  {
    id: 'backup-org-vault-lock',
    serviceId: 'backup',
    title: 'Organization backup policy + Vault Lock (WORM)',
    caption:
      'A backup policy in AWS Organizations pushes the same backup plan to every member account. ' +
      'Each account stores its backups in a vault with Vault Lock. In compliance mode, after the grace period nobody can delete a backup or shorten its retention, not even the root user. ' +
      'Exam hint: if the question says backups must never be deleted (WORM), pick Vault Lock.',
    nodes: [
      I('org', 0, 190, 'Arch_AWS-Organizations', 'Organizations', 'backup policy (management)', { w: 170 }),
      G('acA', 'plain', 300, 0, 550, 210, 'Member account A'),
      I('planA', 340, 70, 'Res_AWS-Backup_Backup-Plan', 'Backup plan', 'from the policy'),
      I('vA', 640, 70, 'Res_AWS-Backup_Vault-Lock', 'Vault + Vault Lock', 'compliance mode', { w: 170 }),
      G('acB', 'plain', 300, 260, 550, 210, 'Member account B'),
      I('planB', 340, 330, 'Res_AWS-Backup_Backup-Plan', 'Backup plan', 'from the policy'),
      I('vB', 640, 330, 'Res_AWS-Backup_Vault-Lock', 'Vault + Vault Lock', 'compliance mode', { w: 170 }),
      I('root', 1010, 70, 'Res_User', 'Root user / attacker', 'tries to delete', { w: 170 }),
      N('rule', 300, 510, 550, 'Governance mode: users with special IAM rights can still remove the lock. Compliance mode: nobody can.'),
    ],
    edges: [
      E('org', 'planA', 'policy applies'),
      E('org', 'planB'),
      E('planA', 'vA', 'backups'),
      E('planB', 'vB', 'backups'),
      E('root', 'vA', 'delete: denied', { tone: 'bad' }),
    ],
  },

  // ---------- DMS ----------
  {
    id: 'dms-heterogeneous',
    serviceId: 'dms',
    title: 'Oracle to Aurora PostgreSQL with SCT + DMS',
    caption:
      'Different engines need two tools. SCT converts the schema and code (tables, views, procedures) from Oracle to PostgreSQL, and creates the converted schema on the target. ' +
      'DMS then copies the data: a full load first, then CDC (change data capture) keeps the target in sync while the source stays online. ' +
      'Cut over when ready. If both sides use the same engine (Oracle to RDS Oracle), skip SCT and use DMS only.',
    nodes: [
      G('dc', 'onprem', 0, 0, 230, 400, 'Data center'),
      I('ora', 40, 60, DB, 'Oracle database', 'source, stays online'),
      I('sct', 40, 260, 'Res_Generic-Application', 'AWS SCT', 'converts schema + code'),
      G('region', 'region', 370, 0, 540, 340, 'Region'),
      I('dms', 420, 120, 'Arch_AWS-Database-Migration-Service', 'DMS replication', 'task: full load + CDC', { w: 170 }),
      I('aur', 720, 120, 'Res_Amazon-Aurora-PostgreSQL-Instance', 'Aurora PostgreSQL', 'target'),
      N('rule', 0, 440, 560, 'Different engine = SCT + DMS. Same engine = DMS only.'),
    ],
    edges: [
      E('ora', 'sct', '1. read schema', { from: 'b', to: 't' }),
      E('sct', 'aur', '2. create converted schema', { from: 'r', to: 'b' }),
      E('ora', 'dms', '3. full load + CDC'),
      E('dms', 'aur', 'write rows'),
    ],
  },
  {
    id: 'dms-multi-az',
    serviceId: 'dms',
    title: 'DMS Multi-AZ replication instance for continuous replication',
    caption:
      'DMS copies all rows first, then keeps streaming changes (CDC) from source to target. ' +
      'With Multi-AZ, the replication instance has a synchronous standby in a second AZ. If AZ a fails, the standby takes over and replication goes on. ' +
      'Multi-AZ protects the replication instance only, not the source or target databases.',
    nodes: [
      I('src', 0, 200, DB, 'Source DB', 'on-prem MySQL'),
      N('rule', 0, 340, 210, 'Protects the replication instance, not the databases.'),
      G('vpc', 'vpc', 310, 0, 290, 472, 'VPC'),
      G('aza', 'az', 330, 40, 250, 176, 'AZ a'),
      I('pri', 370, 90, 'Arch_AWS-Database-Migration-Service', 'Replication instance', 'primary', { w: 170 }),
      G('azb', 'az', 330, 276, 250, 176, 'AZ b'),
      I('stb', 370, 326, 'Arch_AWS-Database-Migration-Service', 'Replication instance', 'standby', { w: 170 }),
      I('tgt', 790, 208, 'Res_Amazon-Aurora_Amazon-RDS-Instance', 'Target DB', 'RDS MySQL'),
    ],
    edges: [
      E('src', 'pri', 'full load + CDC'),
      E('pri', 'stb', 'sync standby', { from: 'b', to: 't' }),
      E('pri', 'tgt', 'continuous changes'),
      E('stb', 'tgt', 'on AZ failure', { dashed: true, from: 'r', to: 'b' }),
    ],
  },

  // ---------- MGN ----------
  {
    id: 'mgn-lift-shift',
    serviceId: 'mgn',
    title: 'MGN lift and shift: replicate, test, cut over',
    caption:
      'You install the replication agent on each source server (physical, VMware, or another cloud). The agent copies the disks block by block, all the time, to cheap EC2 and EBS in a staging subnet. ' +
      'You launch a test instance first. At cutover, MGN launches right-sized production EC2 from the latest data, so downtime is only minutes. ' +
      'Exam hint: if the question says rehost servers with no code change, pick MGN.',
    nodes: [
      G('dc', 'onprem', 0, 0, 230, 440, 'Data center'),
      I('s1', 40, 90, SERVER, 'Source server', '+ replication agent'),
      I('s2', 40, 280, SERVER, 'Source server', '+ replication agent'),
      G('region', 'region', 410, 0, 650, 440, 'Region'),
      G('stg', 'private', 430, 40, 250, 376, 'Staging area subnet'),
      I('rep', 480, 100, EC2, 'Replication server', 'small, low-cost EC2'),
      I('disks', 480, 280, 'Res_Amazon-Elastic-Block-Store_Multiple-Volumes', 'Replicated disks', 'cheap EBS'),
      G('tgt', 'private', 790, 40, 250, 376, 'Target subnet'),
      I('test', 840, 100, EC2, 'Test instance', 'check the app works'),
      I('prod', 840, 280, EC2, 'Cutover instance', 'right-sized production'),
      N('rule', 0, 480, 560, 'Same agent-and-staging idea as Elastic Disaster Recovery (DRS).'),
    ],
    edges: [
      E('s1', 'rep', '1. continuous block copy'),
      E('s2', 'rep'),
      E('rep', 'disks', 'writes', { from: 'b', to: 't' }),
      E('disks', 'test', '2. launch test'),
      E('disks', 'prod', '3. cutover'),
    ],
  },

  // ---------- Application Discovery Service ----------
  {
    id: 'discovery-plan',
    serviceId: 'discovery',
    title: 'Discover on-prem servers, then plan the migration',
    caption:
      'The Agentless Collector runs as a VM in VMware vCenter and reads VM config and performance (CPU, memory, disk). ' +
      'The Discovery Agent runs on each server (any kind) and adds running processes and network connections. ' +
      'The collected data is shown in Migration Hub. There you group servers into apps and plan which tool moves each app.',
    nodes: [
      G('dc', 'onprem', 0, 0, 470, 400, 'Data center'),
      I('vms', 30, 70, SERVERS, 'VMware VMs', 'managed by vCenter'),
      I('col', 290, 70, 'Res_AWS-Application-Discovery-Service_AWS-Agentless-Collector', 'Agentless Collector', 'VM in vCenter', { h: 110 }),
      N('rule', 30, 230, 220, 'Agentless: VMware only, no process data. Agent: any server, more detail.'),
      I('agent', 290, 260, 'Res_AWS-Application-Discovery-Service_AWS-Discovery-Agent', 'Discovery Agent', 'on each server'),
      G('region', 'region', 640, 100, 480, 200, 'Region'),
      I('ads', 680, 165, 'Arch_AWS-Application-Discovery-Service', 'Application Discovery', 'Service', { w: 170 }),
      I('hub', 940, 165, 'Arch_AWS-Transform', 'Migration Hub', 'group servers into apps'),
      I('plan', 1220, 165, 'Res_Document', 'Migration plan', 'MGN, DMS, or rebuild'),
    ],
    edges: [
      E('vms', 'col', 'config + perf'),
      E('col', 'ads', '1. inventory'),
      E('agent', 'ads', '1. processes, connections'),
      E('ads', 'hub', '2. view'),
      E('hub', 'plan', '3. plan'),
    ],
  },

  // ---------- DRS ----------
  {
    id: 'drs-failover',
    serviceId: 'drs',
    title: 'Elastic Disaster Recovery: replicate, fail over, fail back',
    caption:
      'An agent on each server copies the server disks block by block, all the time, into a small, cheap staging area in AWS. ' +
      'If the data center fails, DRS launches recovery EC2 instances from the latest point in time: RPO in seconds, RTO in minutes. ' +
      'When the site is back, you fail back by replicating the other way. You pay little until a failover.',
    nodes: [
      G('dc', 'onprem', 0, 250, 230, 186, 'Data center'),
      I('srv', 40, 300, SERVER, 'Source servers', '+ replication agent'),
      N('rule', 0, 480, 500, 'RPO seconds, RTO minutes. Staging stays small and cheap.'),
      G('region', 'region', 410, 0, 670, 450, 'Recovery region'),
      G('stg', 'private', 430, 40, 250, 336, 'Staging area subnet'),
      I('rep', 480, 90, EC2, 'Replication server', 'low-cost EC2'),
      I('snaps', 480, 250, SNAP, 'EBS + snapshots', 'point-in-time copies'),
      G('rec', 'private', 810, 196, 250, 180, 'Recovery subnet'),
      I('ec2', 860, 250, EC2, 'Recovery EC2', 'launched on failover'),
    ],
    edges: [
      E('srv', 'rep', '1. continuous block copy'),
      E('rep', 'snaps', 'keeps', { from: 'b', to: 't' }),
      E('snaps', 'ec2', '2. failover: launch'),
      E('ec2', 'srv', '3. failback', { dashed: true, from: 'b', to: 'b' }),
    ],
  },

  // ---------- DataSync ----------
  {
    id: 'datasync-onprem',
    serviceId: 'datasync',
    title: 'DataSync: scheduled copy from on-prem NAS to AWS',
    caption:
      'A DataSync agent (a VM next to your NAS) reads files over NFS or SMB and sends them, encrypted, to the DataSync service. ' +
      'The task runs on a schedule (hourly, daily, weekly) and copies only what changed. It keeps file metadata and permissions, and checks the data after copy. ' +
      'Targets: S3 (any class), EFS or FSx. DataSync is scheduled, not continuous.',
    nodes: [
      G('dc', 'onprem', 0, 100, 490, 270, 'Data center'),
      I('nas', 40, 160, 'Res_Disk', 'NAS / file server', 'NFS or SMB share'),
      I('agent', 300, 160, 'Res_AWS-Datasync_Agent', 'DataSync agent', 'VM on-prem'),
      N('rule', 40, 300, 420, 'Agent needed only for on-prem. AWS to AWS needs no agent.'),
      I('link', 640, 160, 'Arch_AWS-Direct-Connect', 'DX / VPN / internet', 'TLS encrypted', { w: 170 }),
      G('region', 'region', 860, 0, 560, 470, 'Region'),
      I('ds', 900, 190, DATASYNC, 'DataSync', 'task + schedule'),
      I('s3', 1210, 50, BUCKET, 'S3 bucket'),
      I('efs', 1210, 190, EFS, 'EFS'),
      I('fsx', 1210, 330, 'Arch_Amazon-FSx', 'FSx'),
    ],
    edges: [
      E('nas', 'agent', 'NFS / SMB'),
      E('agent', 'link', '1. changed files'),
      E('link', 'ds'),
      E('ds', 's3'),
      E('ds', 'efs', '2. copy'),
      E('ds', 'fsx'),
    ],
  },
  {
    id: 'datasync-efs-region',
    serviceId: 'datasync',
    title: 'DataSync: copy EFS to another region',
    caption:
      'DataSync reads the source EFS and copies changed files to an EFS in another region, on a schedule. AWS to AWS needs no agent. ' +
      'The DR app servers in Region B mount the copy if Region A fails. ' +
      'For a hands-off, always-on copy, EFS Replication is the built-in choice.',
    nodes: [
      G('ra', 'region', 0, 0, 530, 420, 'Region A'),
      I('appA', 40, 50, EC2S, 'App servers', 'write files'),
      N('rule', 320, 60, 200, 'Always-on copy instead: EFS Replication.'),
      I('efsA', 40, 260, EFS, 'EFS (source)'),
      I('ds', 340, 260, DATASYNC, 'DataSync task', 'no agent needed'),
      G('rb', 'region', 700, 0, 250, 420, 'Region B'),
      I('appB', 750, 50, EC2S, 'DR app servers', 'mount on failover'),
      I('efsB', 750, 260, EFS, 'EFS (copy)'),
    ],
    edges: [
      E('appA', 'efsA', 'NFS', { from: 'b', to: 't' }),
      E('efsA', 'ds', '1. read changes'),
      E('ds', 'efsB', '2. scheduled copy'),
      E('appB', 'efsB', 'on failover', { dashed: true, from: 'b', to: 't' }),
    ],
  },

  // ---------- Transfer Family ----------
  {
    id: 'transfer-family-sftp',
    serviceId: 'transfer-family',
    title: 'Transfer Family: partners upload by SFTP into S3',
    caption:
      'Partners keep their SFTP clients and connect to a managed SFTP endpoint, using your own host name in Route 53. ' +
      'Users are checked by the service itself or by an external identity provider (AD, or a Lambda / API Gateway custom IdP). ' +
      'The service assumes an IAM role to write the files into S3 or EFS. Exam hint: if the question says FTP / FTPS / SFTP into S3 or EFS, pick Transfer Family.',
    nodes: [
      I('partners', 0, 180, 'Res_Users', 'Partners', 'SFTP client'),
      I('r53', 300, 0, 'Arch_Amazon-Route-53', 'Route 53', 'sftp.example.com'),
      I('tf', 300, 180, 'Arch_AWS-Transfer-Family', 'Transfer Family', 'SFTP endpoint', { w: 170 }),
      I('idp', 180, 380, 'Arch_AWS-Directory-Service', 'Identity provider', 'service-managed or external', { w: 190 }),
      I('iam', 470, 380, 'Res_AWS-Identity-Access-Management_Role', 'IAM role', 'access to bucket / EFS'),
      I('s3', 700, 90, BUCKET, 'S3 bucket', 'incoming/'),
      I('efs', 700, 270, EFS, 'EFS', 'or a file system'),
    ],
    edges: [
      E('partners', 'r53', '1. DNS', { from: 't', to: 'l' }),
      E('partners', 'tf', '2. SFTP port 22'),
      E('tf', 'idp', '3. login', { from: 'b', to: 't' }),
      E('tf', 'iam', 'assumes', { dashed: true, from: 'b', to: 't' }),
      E('tf', 's3', '4. store file'),
      E('tf', 'efs', undefined, { dashed: true }),
    ],
  },

  // ---------- Snow Family ----------
  {
    id: 'snow-import',
    serviceId: 'snow',
    title: 'Snowball import: ship data to S3, then lifecycle to Glacier',
    caption:
      'When the network is too slow (the copy would take over a week), you order a Snowball import job. AWS ships the device. You copy data onto the device locally, then ship the device back. ' +
      'AWS loads the data into your S3 bucket. Snowball cannot import into Glacier directly, so an S3 lifecycle rule moves the data there. ' +
      'Note: since 7 Nov 2025, Snowball Edge is only for existing customers.',
    nodes: [
      G('dc', 'onprem', 0, 0, 530, 376, 'Data center'),
      I('nas', 40, 60, SERVERS, 'File servers', '80 TB to move'),
      I('sb', 340, 60, SNOW, 'Snowball Edge', 'Storage Optimized'),
      I('you', 340, 240, 'Res_User', 'You', 'order import job'),
      G('region', 'region', 680, 100, 540, 280, 'Region'),
      I('s3', 730, 150, BUCKET, 'S3 bucket', 'imported data'),
      I('gl', 1010, 150, 'Res_Amazon-Simple-Storage-Service_S3-Glacier-Deep-Archive', 'Glacier Deep Archive', 'cheap long-term', { w: 170 }),
      N('rule', 730, 300, 450, 'No direct import to Glacier. Always S3 first, then a lifecycle rule.'),
    ],
    edges: [
      E('you', 'sb', '1. order job', { from: 't', to: 'b' }),
      E('region', 'sb', '2. AWS ships device', { dashed: true, from: 't', to: 't' }),
      E('nas', 'sb', '3. copy locally'),
      E('sb', 's3', '4. ship back, import'),
      E('s3', 'gl', '5. lifecycle rule'),
    ],
  },
  {
    id: 'snow-edge-compute',
    serviceId: 'snow',
    title: 'Snowball Edge compute at a site with no network',
    caption:
      'At a remote site with no internet (a ship, a mine, a field camp), a Compute Optimized Snowball Edge runs EC2 instances and Lambda functions locally. ' +
      'The Snowball Edge processes sensor or video data on site, for example ML inference or transcoding, and shows results to local staff. ' +
      'Later the device is shipped back and the data is loaded into S3.',
    nodes: [
      G('site', 'onprem', 0, 0, 890, 406, 'Remote site, no network'),
      I('sens', 40, 150, 'Res_AWS-IoT_Thing_Camera', 'Cameras / sensors', 'raw data'),
      G('sb', 'plain', 310, 40, 230, 336, 'Snowball Edge (compute)'),
      I('ec2', 350, 90, EC2, 'EC2 instance', 'your AMI, ML inference'),
      I('fn', 350, 250, 'Arch_AWS-Lambda', 'Lambda', 'via IoT Greengrass'),
      I('staff', 700, 90, 'Res_Users', 'Local staff', 'see results'),
      G('region', 'region', 280, 470, 290, 176, 'Region'),
      I('s3', 350, 520, BUCKET, 'S3 bucket', 'data after return'),
      N('rule', 620, 500, 270, 'Snowball Edge = compute at the edge. Plain data move = storage device or DataSync.'),
    ],
    edges: [
      E('sens', 'ec2', '1. raw data'),
      E('sens', 'fn', 'events'),
      E('ec2', 'staff', '2. results on site'),
      E('sb', 's3', '3. ship back, import', { dashed: true }),
    ],
  },

  // ---------------- Built on (behind the scenes) ----------------
  {
    id: 'built-ebs-snapshots',
    serviceId: 'ebs',
    title: 'Under EBS: a network disk in one AZ, snapshots kept in S3',
    caption:
      'An EBS volume is network storage, not a disk inside the server. It lives in one AZ and is copied inside that AZ only. ' +
      'Snapshots are stored in Amazon S3, in buckets AWS manages and you cannot see. The first snapshot stores all used blocks. Later snapshots store only changed blocks. ' +
      'Because S3 is Regional, any AZ can make a new volume from a snapshot. ' +
      'Exam hint: to move a volume to another AZ, snapshot it and create a new volume from the snapshot.',
    nodes: [
      G('region', 'region', 0, 0, 1000, 540, 'Region'),
      G('aza', 'az', 30, 50, 230, 430, 'AZ a'),
      I('ec2a', 70, 100, EC2, 'EC2 instance'),
      I('vola', 70, 330, VOL, 'EBS volume', 'copied inside AZ a'),
      G('s3', 'plain', 380, 150, 240, 330, 'Amazon S3', 'AWS managed, hidden'),
      I('snap1', 425, 200, SNAP, 'Snapshot 1', 'all used blocks'),
      I('snap2', 425, 360, SNAP, 'Snapshot 2', 'changed blocks only'),
      G('azb', 'az', 740, 50, 230, 430, 'AZ b'),
      I('ec2b', 780, 100, EC2, 'EC2 instance'),
      I('volb', 780, 330, VOL, 'New EBS volume', 'made from snapshot'),
      N('n1', 0, 570, 620, 'Deleting a snapshot never breaks the others. Only its unique blocks go.'),
    ],
    edges: [
      E('ec2a', 'vola', '1. over the network', { from: 'b', to: 't' }),
      E('vola', 'snap1', '2. first', { from: 'r', to: 'l' }),
      E('vola', 'snap2', '3. later', { from: 'r', to: 'l' }),
      E('snap2', 'volb', '4. restore', { tone: 'good' }),
      E('volb', 'ec2b', 'attach', { from: 't', to: 'b' }),
    ],
  },
  {
    id: 'built-efs-mount-targets',
    serviceId: 'efs',
    title: 'Under EFS: NFS v4 through one mount target per AZ',
    caption:
      'EFS speaks the standard NFS v4 protocol (4.0 and 4.1) on port 2049. ' +
      'In each AZ you create a mount target: a network interface with an IP address in your subnet. ' +
      'Servers, containers and Lambda in that AZ mount the file system through that mount target, like any network drive. ' +
      'A Regional file system stores its data in several AZs, so all clients see the same files. ' +
      'Exam hint: the mount target security group must allow NFS (port 2049) from the clients.',
    nodes: [
      G('region', 'region', 0, 0, 1060, 520, 'Region'),
      G('aza', 'az', 30, 50, 520, 200, 'AZ a'),
      I('ec2', 70, 110, EC2, 'EC2 (Linux)', 'NFS client'),
      I('mta', 360, 110, 'Res_Amazon-VPC_Elastic-Network-Interface', 'Mount target', 'an IP in your subnet'),
      G('azb', 'az', 30, 290, 520, 200, 'AZ b'),
      I('lam', 70, 350, 'Arch_AWS-Lambda', 'Lambda', 'or a container'),
      I('mtb', 360, 350, 'Res_Amazon-VPC_Elastic-Network-Interface', 'Mount target', 'an IP in your subnet'),
      I('efs', 820, 230, 'Res_Amazon-Elastic-File-System_File-System', 'EFS file system', 'data stored in several AZs', { w: 170 }),
      N('n1', 0, 550, 560, 'Clients use the mount target in their own AZ.'),
    ],
    edges: [
      E('ec2', 'mta', '1. NFS v4'),
      E('lam', 'mtb', '1. NFS v4'),
      E('mta', 'efs', '2. same files', { tone: 'good' }),
      E('mtb', 'efs', '2. same files', { tone: 'good' }),
    ],
  },
  {
    id: 'built-fsx-real-filesystems',
    serviceId: 'fsx',
    title: 'Under FSx: four real file systems, run by AWS',
    caption:
      'FSx is not one new file system. Each type is the real product, set up and run by AWS: Windows File Server, Lustre, NetApp ONTAP or OpenZFS. ' +
      'So clients use the normal protocol and tools of that product. ' +
      'FSx for Lustre can also link to an S3 bucket: S3 objects show up as files, and changed files can be exported back. ' +
      'Exam hint: pick the FSx type by the file system the app already needs.',
    nodes: [
      I('win', 0, 50, SERVERS, 'Windows servers', 'SMB, Active Directory'),
      I('hpc', 0, 190, EC2S, 'Linux HPC nodes', 'Lustre client'),
      I('mix', 0, 330, SERVERS, 'Linux + Windows apps', 'NAS users', { w: 170 }),
      I('lin', 0, 470, SERVERS, 'Linux apps', 'NFS client'),
      G('aws', 'region', 320, 0, 720, 600, 'AWS manages these'),
      I('fw', 370, 50, 'Arch_Amazon-FSx-for-WFS', 'FSx for Windows File Server', 'Windows Server', { w: 220 }),
      I('fl', 370, 190, 'Arch_Amazon-FSx-for-Lustre', 'FSx for Lustre', 'Lustre', { w: 220 }),
      I('fo', 370, 330, 'Arch_Amazon-FSx-for-NetApp-ONTAP', 'FSx for NetApp ONTAP', 'NetApp ONTAP', { w: 220 }),
      I('fz', 370, 470, 'Arch_Amazon-FSx-for-OpenZFS', 'FSx for OpenZFS', 'OpenZFS', { w: 220 }),
      I('s3', 840, 190, BUCKET, 'S3 bucket', 'linked to Lustre'),
    ],
    edges: [
      E('win', 'fw', 'SMB'),
      E('hpc', 'fl', 'Lustre'),
      E('mix', 'fo', 'NFS, SMB, iSCSI'),
      E('lin', 'fz', 'NFS'),
      E('fl', 's3', 'import / export', { dashed: true, heads: 'both' }),
    ],
  },
  {
    id: 'built-backup-native',
    serviceId: 'backup',
    title: 'Under AWS Backup: each service makes its own backup',
    caption:
      'A backup plan says when to back up and which resources (often by tag). AWS Backup then asks each service to use its own backup. ' +
      'For EC2, that is an AMI built from EBS snapshots. For FSx, it is the FSx built-in backup. ' +
      'Every backup is listed as a recovery point in a backup vault, and can be copied to a vault in another region. ' +
      'Exam hint: if the question says one central place for backup schedules, retention and cross-region copies, pick AWS Backup.',
    nodes: [
      G('ra', 'region', 0, 0, 1240, 440, 'Region A'),
      I('plan', 30, 170, 'Res_AWS-Backup_Backup-Plan', 'Backup plan', 'schedule + tag rule'),
      I('bk', 290, 170, 'Arch_AWS-Backup', 'AWS Backup'),
      I('ec2', 540, 50, EC2, 'EC2 instance', 'tag backup=daily'),
      I('fsx', 540, 290, 'Arch_Amazon-FSx', 'FSx file system', 'tag backup=daily'),
      I('ami', 820, 50, SNAP, 'AMI + EBS snapshots', 'made by EC2 and EBS', { w: 170 }),
      I('fsxbk', 820, 290, 'Res_AWS-Backup_Storage', 'FSx backup', 'made by FSx', { w: 170 }),
      I('vault', 1060, 170, VAULT, 'Backup vault', 'lists recovery points'),
      G('rb', 'region', 1020, 480, 230, 170, 'Region B'),
      I('vault2', 1060, 530, VAULT, 'Backup vault', 'copy'),
    ],
    edges: [
      E('plan', 'bk', '1. schedule'),
      E('bk', 'ec2', '2. back up'),
      E('bk', 'fsx', '2. back up'),
      E('ec2', 'ami', '3. own backup'),
      E('fsx', 'fsxbk', '3. own backup'),
      E('ami', 'vault', undefined, { from: 'r', to: 't' }),
      E('fsxbk', 'vault', '4. recorded', { from: 'r', to: 'l' }),
      E('vault', 'vault2', '5. copy', { from: 'b', to: 't', tone: 'good' }),
    ],
  },
  {
    id: 'built-dms-replication-instance',
    serviceId: 'dms',
    title: 'Under DMS: a replication instance (EC2) in your VPC',
    caption:
      'DMS creates a replication instance, a managed EC2 instance, in a subnet of your VPC. ' +
      'Source and target endpoints hold the connection details. A task first copies all data (full load), then keeps copying changes (CDC) read from the source database log. ' +
      'With Multi-AZ, DMS keeps a standby replication instance in another AZ, in sync, for failover. ' +
      'Exam hint: the replication instance needs network access to both databases.',
    nodes: [
      G('dc', 'onprem', 0, 110, 230, 190, 'Data center'),
      I('src', 40, 160, DB, 'Source database', 'Oracle'),
      G('region', 'region', 480, 0, 640, 560, 'Region'),
      G('vpc', 'vpc', 510, 40, 580, 480, 'Your VPC'),
      G('aza', 'az', 540, 90, 230, 180, 'AZ a'),
      I('ri', 580, 145, 'Arch_AWS-Database-Migration-Service', 'Replication instance', 'EC2, made by DMS', { w: 170 }),
      G('azb', 'az', 540, 330, 230, 170, 'AZ b'),
      I('sb', 580, 380, 'Arch_AWS-Database-Migration-Service', 'Standby instance', 'Multi-AZ only', { w: 170 }),
      I('tgt', 910, 145, 'Res_Amazon-Aurora-PostgreSQL-Instance', 'Target database', 'Aurora PostgreSQL'),
      N('n1', 0, 600, 560, 'Endpoints = connection details for source and target.'),
    ],
    edges: [
      E('src', 'ri', '1. full load + CDC', { tone: 'good' }),
      E('ri', 'tgt', '2. write'),
      E('ri', 'sb', 'sync copy', { dashed: true, from: 'b', to: 't' }),
    ],
  },
  {
    id: 'built-drs-staging',
    serviceId: 'drs',
    title: 'Under Elastic Disaster Recovery: a cheap staging area in AWS',
    caption:
      'An agent on each source server copies disk blocks to AWS, all the time, as they are written. ' +
      'In a staging area subnet in your account, lightweight replication servers (small EC2) write the blocks to low-cost EBS volumes and take point-in-time snapshots. ' +
      'On failover, DRS launches recovery EC2 instances from those snapshots. ' +
      'Exam hint: you pay for small servers and cheap disks until a failover.',
    nodes: [
      G('dc', 'onprem', 0, 50, 240, 200, 'Data center'),
      I('srv', 45, 100, SERVER, 'Source server', '+ replication agent'),
      G('region', 'region', 360, 0, 940, 560, 'Recovery region'),
      G('stg', 'private', 390, 40, 500, 200, 'Staging area subnet'),
      I('rep', 420, 100, EC2, 'Replication server', 'small, low-cost EC2', { w: 170 }),
      I('vols', 690, 100, VOL, 'Staging EBS volumes', 'low-cost disks', { w: 170 }),
      I('snaps', 690, 380, SNAP, 'EBS snapshots', 'point in time', { w: 170 }),
      G('rec', 'private', 1000, 330, 260, 190, 'Recovery subnet'),
      I('ec2', 1055, 380, EC2, 'Recovery instance', 'launched on failover'),
      N('n1', 390, 290, 260, 'Until failover, nothing big runs here.'),
    ],
    edges: [
      E('srv', 'rep', '1. block copy'),
      E('rep', 'vols', '2. write'),
      E('vols', 'snaps', '3. snapshots', { from: 'b', to: 't' }),
      E('snaps', 'ec2', '4. failover', { tone: 'good' }),
    ],
  },
  {
    id: 'built-datasync-agent',
    serviceId: 'datasync',
    title: 'Under DataSync: an agent VM next to your storage',
    caption:
      'For on-prem storage, you deploy the DataSync agent, a VM, next to your NAS or file server. ' +
      'The agent reads the files and sends them, encrypted with TLS, to the DataSync service. The service writes them to S3, EFS or FSx and checks the data after the copy. ' +
      'Between AWS storage services in one account, no agent is needed. ' +
      'Exam hint: if the question says online file copy to AWS, pick DataSync with an on-prem agent. If it says ongoing hybrid access, pick Storage Gateway.',
    nodes: [
      G('dc', 'onprem', 0, 100, 500, 220, 'Data center'),
      I('nas', 40, 190, 'Res_Disk', 'NAS / file server', 'NFS / SMB / HDFS'),
      I('agent', 310, 190, 'Res_AWS-Datasync_Agent', 'DataSync agent', 'VM near your storage'),
      N('n1', 0, 360, 500, 'After the copy, DataSync checks the data matches.', 'good'),
      G('region', 'region', 640, 0, 640, 480, 'Region'),
      I('ds', 690, 190, DATASYNC, 'DataSync service', 'runs the task'),
      I('s3', 1080, 50, BUCKET, 'S3 bucket'),
      I('efs', 1080, 190, EFS, 'EFS'),
      I('fsx', 1080, 330, 'Arch_Amazon-FSx', 'FSx'),
    ],
    edges: [
      E('nas', 'agent', '1. read'),
      E('agent', 'ds', '2. send (TLS)', { tone: 'good' }),
      E('ds', 's3'),
      E('ds', 'efs', '3. write'),
      E('ds', 'fsx'),
    ],
  },
];
