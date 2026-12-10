import type { Diagram } from '../../types';
import { E, G, I, N } from './h';

const EC2 = 'Res_Amazon-EC2_Instance';
const RDSI = 'Res_Amazon-Aurora_Amazon-RDS-Instance';
const AURI = 'Res_Amazon-Aurora-Instance';
const TABLE = 'Res_Amazon-DynamoDB_Table';
const DAX = 'Res_Amazon-DynamoDB_Amazon-DynamoDB-Accelerator';
const LAMBDA = 'Arch_AWS-Lambda';
const EC = 'Arch_Amazon-ElastiCache';
const ALB = 'Res_Elastic-Load-Balancing_Application-Load-Balancer';
const DOCDB = 'Arch_Amazon-DocumentDB';
const NEPTUNE = 'Arch_Amazon-Neptune';

export const databaseDiagrams: Diagram[] = [
  // ---------------- RDS ----------------
  {
    id: 'rds-multi-az',
    serviceId: 'rds',
    title: 'RDS Multi-AZ: standby in a second AZ',
    caption:
      'The app connects to one DNS name. Every write goes to the primary and is copied synchronously to a standby in another AZ. ' +
      'If the primary, its AZ or its storage fails, the standby is promoted and the DNS name moves to it. The app only needs to reconnect. ' +
      'Exam hint: Multi-AZ is for high availability, not for reads; the standby cannot be read. To scale reads, use read replicas.',
    nodes: [
      I('app', 0, 150, EC2, 'App', 'uses one DNS name'),
      G('region', 'region', 370, 0, 700, 420, 'Region'),
      G('aza', 'az', 400, 40, 260, 250, 'AZ a'),
      G('azb', 'az', 790, 40, 250, 250, 'AZ b'),
      I('primary', 460, 110, RDSI, 'Primary DB', 'reads + writes'),
      I('standby', 840, 110, RDSI, 'Standby DB', 'no reads, no writes'),
      N('n1', 400, 320, 260, 'Standby is not for scaling. It only waits for a failover.'),
      N('n2', 790, 320, 250, 'Single-AZ to Multi-AZ: just modify the DB. Zero downtime.'),
    ],
    edges: [
      E('app', 'primary', '1. reads + writes'),
      E('primary', 'standby', '2. sync copy'),
      E('app', 'standby', 'on failure: DNS fails over', { dashed: true, tone: 'good', from: 'b', to: 'b' }),
    ],
  },
  {
    id: 'rds-read-replicas',
    serviceId: 'rds',
    title: 'RDS read replicas: move reporting reads off the primary',
    caption:
      'The app writes to the primary. Changes are copied to read replicas asynchronously, so replica reads are eventually consistent. ' +
      'The reporting tool reads only from replicas, so heavy queries do not slow the primary. The app must use the replica DNS names. ' +
      'You can have up to 15 replicas, in the same AZ, another AZ or another region. Cross-AZ copy in one region is free, but cross-region copy is paid. A replica can be promoted to a standalone DB.',
    nodes: [
      I('app', 0, 40, EC2, 'App', 'writes'),
      I('reports', 0, 300, 'Res_Generic-Application', 'Reporting tool', 'reads only (SELECT)'),
      G('ra', 'region', 200, 0, 530, 440, 'Region A'),
      I('primary', 435, 40, RDSI, 'Primary DB', 'reads + writes'),
      I('rr1', 330, 260, RDSI, 'Read replica 1', 'async copy'),
      I('rr2', 540, 260, RDSI, 'Read replica 2', 'async copy'),
      G('rb', 'region', 960, 0, 300, 180, 'Region B'),
      I('rr3', 1030, 40, RDSI, 'Cross-region replica', 'can be promoted for DR', { w: 190 }),
      N('n1', 200, 470, 530, 'Async = eventual consistency. A replica can itself be Multi-AZ.'),
    ],
    edges: [
      E('app', 'primary', '1. writes'),
      E('primary', 'rr1', '2. async', { dashed: true, from: 'b', to: 't' }),
      E('primary', 'rr2', '2. async', { dashed: true, from: 'b', to: 't' }),
      E('primary', 'rr3', 'async, cross-region (paid)', { dashed: true }),
      E('reports', 'rr1', '3. SELECT', { from: 'r', to: 'l' }),
      E('reports', 'rr2', undefined, { from: 'b', to: 'b' }),
    ],
  },
  {
    id: 'rds-proxy-lambda',
    serviceId: 'rds',
    title: 'RDS Proxy: many Lambda functions, few DB connections',
    caption:
      'Lambda scales out fast and each function opens its own short connection, which can exhaust the database. ' +
      'RDS Proxy sits in the VPC, pools and shares connections, and keeps the DB load low. RDS Proxy can enforce IAM authentication, and it reads the DB password from Secrets Manager. ' +
      'Exam hint: "too many connections from Lambda" or "cut failover time" means RDS Proxy. RDS Proxy is never publicly reachable.',
    nodes: [
      G('vpc', 'vpc', 0, 0, 930, 470, 'VPC'),
      I('l1', 40, 50, LAMBDA, 'Lambda function'),
      I('l2', 40, 190, LAMBDA, 'Lambda function'),
      I('l3', 40, 330, LAMBDA, 'Lambda function', '... hundreds more'),
      I('proxy', 360, 190, 'Res_Amazon-RDS-Proxy-Instance', 'RDS Proxy', 'pools + shares connections', { w: 180 }),
      I('rds', 710, 190, RDSI, 'RDS database', 'few, reused connections'),
      N('n1', 670, 340, 240, 'Failover time cut by up to 66%. No code change: new endpoint.'),
      I('iam', 260, 530, 'Arch_AWS-Identity-and-Access-Management', 'IAM', 'auth enforced'),
      I('secrets', 550, 530, 'Arch_AWS-Secrets-Manager', 'Secrets Manager', 'DB user + password', { w: 170 }),
    ],
    edges: [
      E('l1', 'proxy'),
      E('l2', 'proxy', '1. connect (IAM auth)'),
      E('l3', 'proxy'),
      E('proxy', 'rds', '2. pooled connections'),
      E('proxy', 'iam', 'checks token', { dashed: true, tone: 'muted', from: 'b', to: 't' }),
      E('proxy', 'secrets', 'gets DB secret', { dashed: true, tone: 'muted', from: 'b', to: 't' }),
    ],
  },

  {
    id: 'built-rds-underneath',
    serviceId: 'rds',
    title: 'Under RDS: a DB server, EBS disks, backups in S3',
    caption:
      'A DB instance is a managed server. Its instance class (for example db.r6g.large) sets CPU and memory. Its data and logs sit on EBS volumes. ' +
      'Multi-AZ adds a standby in another AZ, kept in sync on every write. Backups are snapshots of the storage volume, kept in S3. ' +
      'Exam hint: for more CPU or memory, change the instance class. For more IOPS, change the EBS storage type (gp3, io2).',
    nodes: [
      I('app', 0, 150, EC2, 'App', 'one DNS name'),
      G('region', 'region', 220, 0, 780, 640, 'Region'),
      G('aza', 'az', 250, 40, 300, 360, 'AZ a'),
      I('primary', 325, 90, RDSI, 'Primary DB instance', 'class: db.r6g.large', { w: 170 }),
      I('ebsA', 335, 260, 'Res_Amazon-Elastic-Block-Store_Volume', 'EBS volume', 'data + logs'),
      G('azb', 'az', 670, 40, 300, 360, 'AZ b'),
      I('standby', 745, 90, RDSI, 'Standby instance', 'Multi-AZ, no reads', { w: 170 }),
      I('ebsB', 755, 260, 'Res_Amazon-Elastic-Block-Store_Volume', 'EBS volume', 'its own copy'),
      I('s3', 335, 480, 'Arch_Amazon-Simple-Storage-Service', 'S3 (AWS managed)', 'automated backups + snapshots', { w: 190 }),
      N('n1', 670, 470, 300, 'You never see these disks or the S3 bucket. With Multi-AZ, backups are taken from the standby, so the primary does not pause.'),
    ],
    edges: [
      E('app', 'primary'),
      E('primary', 'ebsA', 'reads + writes', { from: 'b', to: 't' }),
      E('primary', 'standby', 'sync copy'),
      E('standby', 'ebsB', undefined, { from: 'b', to: 't' }),
      E('ebsA', 's3', 'volume snapshots', { from: 'b', to: 't' }),
    ],
  },

  // ---------------- Aurora ----------------
  {
    id: 'aurora-endpoints',
    serviceId: 'aurora',
    title: 'Aurora endpoints: writer, reader and custom',
    caption:
      'Writes use the writer endpoint, which always points to the current writer, even after a failover. ' +
      'Reads use the reader endpoint, which spreads connections over the replicas. A custom endpoint points to a chosen subset, here the big replicas for analytics. ' +
      'All instances share one storage volume: 6 copies over 3 AZs (4 of 6 to write, 3 of 6 to read). You can have up to 15 replicas, and failover takes under 30 seconds.',
    nodes: [
      I('app', 0, 200, EC2, 'Web app'),
      I('bi', 0, 525, 'Res_Generic-Application', 'Analytics tool', 'heavy queries'),
      G('cl', 'plain', 300, 0, 460, 660, 'Aurora cluster'),
      I('writer', 330, 50, AURI, 'Writer', 'reads + writes'),
      I('r1', 330, 200, AURI, 'Replica 1', 'small'),
      I('r2', 330, 340, AURI, 'Replica 2', 'small'),
      G('cust', 'plain', 320, 480, 420, 160, 'Custom endpoint: analytics'),
      I('r3', 340, 525, AURI, 'Replica 3', 'big instance'),
      I('r4', 560, 525, AURI, 'Replica 4', 'big instance'),
      G('stor', 'plain', 840, 0, 400, 480, 'Shared storage volume', 'self-healing, grows by itself'),
      G('sa', 'az', 860, 50, 360, 100, 'AZ a'),
      N('ca', 880, 95, 320, '2 copies of the data'),
      G('sb', 'az', 860, 165, 360, 100, 'AZ b'),
      N('cb', 880, 210, 320, '2 copies of the data'),
      G('sc', 'az', 860, 280, 360, 100, 'AZ c'),
      N('cc', 880, 325, 320, '2 copies of the data'),
      N('nr', 860, 400, 360, 'Writer and all replicas use this one volume. Read: 3 of 6 copies.'),
    ],
    edges: [
      E('app', 'writer', '1. writer endpoint'),
      E('app', 'r1', '2. reader endpoint'),
      E('app', 'r2'),
      E('bi', 'cust', 'custom endpoint'),
      E('writer', 'stor', 'write: 4 of 6 copies'),
    ],
  },
  {
    id: 'aurora-global',
    serviceId: 'aurora',
    title: 'Aurora Global Database: cross-region DR in under a minute',
    caption:
      'One primary region takes writes. Aurora copies the storage to secondary regions in under 1 second, so apps there get fast local reads. ' +
      'If the primary region fails, you promote a secondary region to read/write. Recovery takes under a minute. ' +
      'You can have up to 10 secondary regions, with up to 16 replicas in each. Exam hint: "replicate across regions in under 1 second" means Aurora Global Database.',
    nodes: [
      G('ra', 'region', 0, 0, 520, 440, 'Primary region', 'reads + writes'),
      I('appA', 40, 60, EC2, 'App'),
      I('writer', 320, 60, AURI, 'Writer', 'reads + writes'),
      I('readerA', 320, 240, AURI, 'Reader', 'local reads'),
      G('rb', 'region', 680, 0, 520, 440, 'Secondary region', 'read-only'),
      I('readerB', 720, 60, AURI, 'Reader 1', 'read-only'),
      I('readerB2', 720, 240, AURI, 'Reader 2', 'read-only'),
      I('appB', 1010, 60, EC2, 'App', 'local reads'),
      N('n1', 960, 230, 220, 'Disaster: promote this region to read/write in under 1 minute.', 'good'),
    ],
    edges: [
      E('appA', 'writer', 'writes'),
      E('writer', 'readerA', 'same storage', { dashed: true, tone: 'muted' }),
      E('writer', 'readerB', 'storage copy, < 1 s'),
      E('writer', 'readerB2'),
      E('appB', 'readerB', 'reads'),
    ],
  },
  {
    id: 'aurora-clone',
    serviceId: 'aurora',
    title: 'Aurora cloning: a test copy of production, fast',
    caption:
      'A clone is a new Aurora cluster that starts by sharing the same storage pages as production. Nothing is copied up front (copy-on-write). ' +
      'Only pages that the clone changes get new storage. So it is faster and cheaper than snapshot and restore, and production is not slowed down. ' +
      'Exam hint: "staging or test database from production, quickly, without impact" means Aurora cloning.',
    nodes: [
      I('prodApp', 0, 60, EC2, 'Production app'),
      G('pc', 'plain', 300, 0, 230, 190, 'Production cluster'),
      I('prodDB', 340, 60, AURI, 'Prod writer'),
      G('tc', 'plain', 670, 0, 250, 190, 'Clone cluster', 'test / staging'),
      I('testDB', 720, 60, AURI, 'Clone writer'),
      I('testApp', 1080, 60, EC2, 'Test app'),
      G('st', 'plain', 240, 420, 690, 180, 'Aurora storage'),
      I('orig', 320, 465, 'Res_Database', 'Shared data pages', 'used by both, not copied', { w: 190 }),
      I('newp', 700, 465, 'Res_Database', 'New pages', 'only what the clone changes', { w: 190 }),
      N('n1', 970, 470, 220, 'Faster than snapshot + restore. Prod is not affected.', 'good'),
    ],
    edges: [
      E('prodApp', 'prodDB', 'reads + writes'),
      E('prodDB', 'testDB', '1. create clone'),
      E('testApp', 'testDB', '2. test queries'),
      E('prodDB', 'orig', undefined, { from: 'b', to: 't' }),
      E('testDB', 'orig', 'reads unchanged pages', { dashed: true, from: 'b', to: 'r' }),
      E('testDB', 'newp', 'writes', { from: 'b', to: 't' }),
    ],
  },

  // ---------------- DynamoDB ----------------
  {
    id: 'dynamodb-dax',
    serviceId: 'dynamodb',
    title: 'DAX: in-memory cache in front of a DynamoDB table',
    caption:
      'The app sends the same DynamoDB API calls to the DAX cluster instead of the table: no code logic change. ' +
      'A cache hit answers in microseconds. On a miss, DAX reads the table and keeps the item in the cache (default TTL 5 minutes). ' +
      'Exam hint: "microsecond reads for DynamoDB" means DAX. To cache computed results, such as aggregations, use ElastiCache instead.',
    nodes: [
      I('app', 0, 170, EC2, 'App', 'same DynamoDB API'),
      G('dax', 'plain', 330, 0, 230, 440, 'DAX cluster', 'in-memory cache'),
      I('n1', 370, 60, DAX, 'Cache node'),
      I('n2', 370, 190, DAX, 'Cache node'),
      I('n3', 370, 320, DAX, 'Cache node'),
      I('table', 720, 170, TABLE, 'DynamoDB table', 'milliseconds'),
      N('hit', 720, 330, 260, 'Cache hit: microseconds. Miss: read table, keep item for TTL.', 'good'),
    ],
    edges: [
      E('app', 'dax', '1. GetItem / Query'),
      E('dax', 'table', '2. miss only', { dashed: true }),
    ],
  },
  {
    id: 'dynamodb-streams',
    serviceId: 'dynamodb',
    title: 'DynamoDB Streams: react to every table change',
    caption:
      'Every create, update and delete in the table becomes an ordered record in DynamoDB Streams, kept for 24 hours. ' +
      'Lambda reads the stream in batches and acts: send a welcome email through SNS, update a search index in OpenSearch, or fill a summary table. ' +
      'Exam hint: if you need longer retention (up to 1 year) or many consumers, send the changes to Kinesis Data Streams instead.',
    nodes: [
      I('app', 0, 150, EC2, 'App', 'put / update / delete'),
      I('table', 260, 150, TABLE, 'Users table'),
      I('stream', 520, 150, 'Res_Amazon-DynamoDB_Stream', 'DynamoDB Streams', '24 h, ordered'),
      I('lambda', 780, 150, LAMBDA, 'Lambda'),
      I('sns', 1020, 0, 'Arch_Amazon-Simple-Notification-Service', 'SNS', 'welcome email'),
      I('os', 1020, 150, 'Arch_Amazon-OpenSearch-Service', 'OpenSearch', 'search index'),
      I('t2', 1020, 300, TABLE, 'Another table', 'derived / summary data'),
    ],
    edges: [
      E('app', 'table', '1. write'),
      E('table', 'stream', '2. change'),
      E('stream', 'lambda', '3. batch'),
      E('lambda', 'sns', '4. notify'),
      E('lambda', 'os', 'index'),
      E('lambda', 't2', 'update'),
    ],
  },
  {
    id: 'dynamodb-global-tables',
    serviceId: 'dynamodb',
    title: 'DynamoDB global tables: active-active in many regions',
    caption:
      'The same table has a replica in each chosen region. Users read and write the replica nearest to them, so latency is low everywhere. ' +
      'Each write is copied to the other regions in the background, in both directions. ' +
      'Exam hint: "multi-region, active-active, low latency writes" means global tables. In the default (eventual) mode, replication reads DynamoDB Streams, so Streams must be on. Strong-consistency mode does not use Streams.',
    nodes: [
      I('usersA', 0, 80, 'Res_Users', 'Users near Region A', 'write locally', { w: 170 }),
      G('ra', 'region', 300, 0, 250, 300, 'Region A'),
      I('tA', 340, 80, TABLE, 'Orders table replica', 'read + write', { w: 170 }),
      G('rb', 'region', 670, 0, 250, 300, 'Region B'),
      I('tB', 710, 140, TABLE, 'Orders table replica', 'read + write', { w: 170 }),
      I('usersB', 1050, 140, 'Res_Users', 'Users near Region B', 'write locally', { w: 170 }),
      N('n1', 300, 330, 620, 'Active-active: any replica takes writes. Same item written in 2 regions at once: last writer wins.'),
    ],
    edges: [
      E('usersA', 'tA', 'read + write'),
      E('usersB', 'tB', 'read + write'),
      E('tA', 'tB', 'replicate (async)', { from: 'r', to: 'l' }),
      E('tB', 'tA', 'replicate (async)', { from: 'b', to: 'b' }),
    ],
  },

  // ---------------- ElastiCache ----------------
  {
    id: 'elasticache-lazy-loading',
    serviceId: 'elasticache',
    title: 'Lazy loading: cache in front of RDS',
    caption:
      'The app asks the cache first. On a hit, the data comes back in sub-milliseconds and RDS is not touched. ' +
      'On a miss, the app reads RDS, then writes the result into the cache with a TTL so the next read hits. ' +
      'Only data that is read gets cached, but cached data can be stale until the TTL ends. Write-through (update the cache on every DB write) avoids stale data.',
    nodes: [
      I('users', 0, 150, 'Res_Users', 'Users'),
      I('app', 230, 150, EC2, 'App', 'cache logic in app code'),
      I('cache', 560, 0, EC, 'ElastiCache', 'Redis / Valkey / Memcached', { w: 190 }),
      I('rds', 560, 300, RDSI, 'RDS database'),
      N('n1', 790, 140, 240, 'Hard part: invalidation. TTL limits how stale data can get.'),
    ],
    edges: [
      E('users', 'app', 'request'),
      E('app', 'cache', '1. get key (hit = done)'),
      E('app', 'rds', '2. miss: read RDS'),
      E('app', 'cache', '3. write result + TTL', { dashed: true, from: 't', to: 't' }),
    ],
  },
  {
    id: 'elasticache-sessions',
    serviceId: 'elasticache',
    title: 'Session store: stateless web servers, sessions in ElastiCache',
    caption:
      'The user\'s browser keeps only a session ID cookie. The session data lives in ElastiCache, keyed by that ID, and expires with a TTL. ' +
      'Any instance can serve any request, so the ALB needs no stickiness and the Auto Scaling group can add or remove instances freely. ' +
      'Exam hint: "users get logged out when instances scale in" means move sessions to ElastiCache (or DynamoDB).',
    nodes: [
      I('users', 0, 210, 'Res_Users', 'Users', 'cookie: session ID'),
      I('alb', 250, 210, ALB, 'ALB', 'no stickiness needed'),
      G('asg', 'asg', 470, 0, 280, 510, 'Auto Scaling group', 'stateless EC2'),
      I('e1', 535, 70, EC2, 'EC2'),
      I('e2', 535, 210, EC2, 'EC2'),
      I('e3', 535, 350, EC2, 'EC2'),
      I('cache', 930, 210, EC, 'ElastiCache', 'session store, TTL'),
      N('n1', 920, 350, 200, 'Instance killed? Nobody is logged out.', 'good'),
    ],
    edges: [
      E('users', 'alb', '1. HTTPS'),
      E('alb', 'e1'),
      E('alb', 'e2'),
      E('alb', 'e3'),
      E('e1', 'cache', '2. write session'),
      E('e3', 'cache', '3. read session'),
    ],
  },

  // ---------------- DocumentDB ----------------
  {
    id: 'documentdb-migrate',
    serviceId: 'documentdb',
    title: 'Move MongoDB to DocumentDB with DMS',
    caption:
      'AWS DMS copies all existing data from the on-premises MongoDB, then keeps copying new changes (CDC) so the source stays live until cut-over. ' +
      'DocumentDB is managed and MongoDB-compatible, built like Aurora: one primary takes writes, replicas in other AZs serve reads, storage spans 3 AZs. ' +
      'Exam hint: "MongoDB" means DocumentDB.',
    nodes: [
      G('dc', 'onprem', 0, 80, 250, 176, 'On-premises'),
      I('mongo', 55, 120, 'Res_Database', 'MongoDB', 'self-managed'),
      G('region', 'region', 420, 0, 870, 500, 'Region'),
      I('dms', 470, 120, 'Arch_AWS-Database-Migration-Service', 'AWS DMS', 'full load + ongoing CDC', { w: 170 }),
      G('cl', 'plain', 760, 40, 500, 430, 'DocumentDB cluster', 'MongoDB-compatible'),
      G('aza', 'az', 910, 80, 220, 150, 'AZ a'),
      I('primary', 945, 120, DOCDB, 'Primary', 'reads + writes'),
      G('azb', 'az', 780, 290, 220, 150, 'AZ b'),
      I('r1', 815, 330, DOCDB, 'Replica', 'reads'),
      G('azc', 'az', 1020, 290, 220, 150, 'AZ c'),
      I('r2', 1055, 330, DOCDB, 'Replica', 'reads'),
      N('n1', 0, 300, 250, 'Storage is shared over 3 AZs and grows in 10 GB steps.'),
    ],
    edges: [
      E('mongo', 'dms', '1. read + capture changes'),
      E('dms', 'primary', '2. write'),
      E('primary', 'r1', 'replicate', { dashed: true, from: 'b', to: 't' }),
      E('primary', 'r2', 'replicate', { dashed: true, from: 'b', to: 't' }),
    ],
  },

  // ---------------- Neptune ----------------
  {
    id: 'neptune-graph',
    serviceId: 'neptune',
    title: 'Neptune: graph database for highly connected data',
    caption:
      'A social app stores people as nodes and "friend of" or "liked" as edges. Questions like "friends of friends who liked this post" are fast in a graph, but slow with many SQL joins. ' +
      'One writer takes changes; up to 15 read replicas across 3 AZs serve the queries. ' +
      'Exam hint: "relationships", "social network", "fraud rings" or "knowledge graph" means Neptune.',
    nodes: [
      I('users', 0, 240, 'Res_Users', 'Users', 'post, like, add friend'),
      I('app', 210, 240, EC2, 'Social app'),
      G('cl', 'plain', 570, 0, 270, 560, 'Neptune cluster'),
      G('aza', 'az', 590, 40, 230, 160, 'AZ a'),
      I('writer', 630, 85, NEPTUNE, 'Writer', 'adds nodes + edges'),
      G('azb', 'az', 590, 210, 230, 160, 'AZ b'),
      I('r1', 630, 255, NEPTUNE, 'Read replica', 'graph queries'),
      G('azc', 'az', 590, 380, 230, 160, 'AZ c'),
      I('r2', 630, 425, NEPTUNE, 'Read replica', 'graph queries'),
      N('n1', 880, 60, 260, 'Uses: social networks, fraud rings, recommendations, knowledge graphs.'),
    ],
    edges: [
      E('users', 'app'),
      E('app', 'writer', '1. add friend'),
      E('app', 'r1', '2. friends of friends?'),
      E('app', 'r2'),
    ],
  },

  // ---------------- Built on (behind the scenes) ----------------
  {
    id: 'built-aurora-storage',
    serviceId: 'aurora',
    title: 'Under Aurora: instances only compute, one shared volume holds the data',
    caption:
      'Aurora splits compute from storage. The writer and up to 15 replicas only run the database engine. ' +
      'All data lives in one shared cluster volume, cut into 10 GB segments. Each segment has 6 copies, 2 in each of 3 AZs. ' +
      'A write is done when 4 of 6 copies confirm; a read needs 3 of 6. Bad copies repair themselves from the others. ' +
      'A new replica just attaches to the volume, so no data is copied. ' +
      'Exam hint: Aurora keeps writing with 2 copies lost, and keeps reading with 3 copies lost.',
    nodes: [
      I('app', 0, 40, EC2, 'App', 'SQL'),
      I('writer', 340, 40, AURI, 'Writer instance', 'compute only'),
      I('replica', 0, 352, AURI, 'Replica instance', 'compute only'),
      G('vol', 'plain', 340, 240, 720, 320, 'Shared cluster volume', '10 GB segments, self-healing'),
      G('aza', 'az', 360, 290, 200, 230, 'AZ a'),
      I('ca', 385, 360, 'Res_Disk', 'Storage nodes', '2 copies'),
      G('azb', 'az', 600, 290, 200, 230, 'AZ b'),
      I('cb', 625, 360, 'Res_Disk', 'Storage nodes', '2 copies'),
      G('azc', 'az', 840, 290, 200, 230, 'AZ c'),
      I('cc', 865, 360, 'Res_Disk', 'Storage nodes', '2 copies'),
      N('n1', 560, 60, 500, 'A write is done when 4 of 6 copies confirm. A read needs 3 of 6.', 'good'),
    ],
    edges: [
      E('app', 'writer', '1. write'),
      E('writer', 'vol', '2. to 6 copies', { tone: 'good' }),
      E('app', 'replica', '3. read'),
      E('replica', 'vol', '4. same volume'),
    ],
  },
  {
    id: 'built-dynamodb-partitions',
    serviceId: 'dynamodb',
    title: 'Under DynamoDB: key-hash partitions, 3 AZ copies, Streams',
    caption:
      'A table is split into partitions. DynamoDB hashes the partition key to pick the partition for each item. ' +
      'Each write is copied synchronously to 3 AZs in the region. You never see or manage partitions. ' +
      'For global tables (default eventual mode), each change goes into the DynamoDB Stream, and the replica tables in other regions are updated from it. ' +
      'Exam hint: a key with few distinct values sends all traffic to one partition ("hot partition"). Pick a key with many values.',
    nodes: [
      G('ra', 'region', 0, 0, 1250, 490, 'Region A'),
      I('app', 20, 210, EC2, 'App', 'PutItem order#123'),
      I('p1', 410, 50, TABLE, 'Partition 1', 'other keys'),
      G('p2', 'plain', 380, 160, 560, 150, 'Partition 2', 'order#123 lands here'),
      I('c1', 400, 200, 'Res_Disk', 'Copy', 'AZ a'),
      I('c2', 580, 200, 'Res_Disk', 'Copy', 'AZ b'),
      I('c3', 760, 200, 'Res_Disk', 'Copy', 'AZ c'),
      I('p3', 410, 360, TABLE, 'Partition 3', 'other keys'),
      I('stream', 1060, 210, 'Res_Amazon-DynamoDB_Stream', 'DynamoDB Stream', 'every change, in order'),
      G('rb', 'region', 1020, 530, 230, 170, 'Region B'),
      I('rep', 1060, 575, TABLE, 'Replica table', 'global table'),
      N('n1', 0, 540, 600, 'Partitions and their copies are hidden. You only see the table.'),
    ],
    edges: [
      E('app', 'p2', '1. hash of key', { tone: 'good' }),
      E('app', 'p1', undefined, { dashed: true, tone: 'muted' }),
      E('app', 'p3', undefined, { dashed: true, tone: 'muted' }),
      E('p2', 'stream', '2. change'),
      E('stream', 'rep', '3. replicate', { from: 'b', to: 't' }),
    ],
  },
  {
    id: 'built-documentdb-cluster-volume',
    serviceId: 'documentdb',
    title: 'Under DocumentDB: instances compute, one volume keeps 6 copies',
    caption:
      'A DocumentDB cluster has 1 primary instance, up to 15 replicas, and exactly one cluster volume. ' +
      'Instances only process queries. The volume stores 6 copies of the data across 3 AZs. ' +
      'A write is acknowledged once a majority of copies have it. Replicas read the same volume, so adding a replica copies no data. ' +
      'Exam hint: durability comes from the storage, so even a single-instance cluster keeps its data safe.',
    nodes: [
      I('app', 0, 40, EC2, 'App', 'MongoDB driver'),
      I('primary', 340, 40, DOCDB, 'Primary instance', 'reads + writes'),
      I('replica', 0, 352, DOCDB, 'Replica instance', 'reads only'),
      G('vol', 'plain', 340, 240, 720, 320, 'Cluster volume', 'shared by all instances'),
      G('aza', 'az', 360, 290, 200, 230, 'AZ a'),
      I('ca', 385, 360, 'Res_Disk', 'Storage', '2 copies'),
      G('azb', 'az', 600, 290, 200, 230, 'AZ b'),
      I('cb', 625, 360, 'Res_Disk', 'Storage', '2 copies'),
      G('azc', 'az', 840, 290, 200, 230, 'AZ c'),
      I('cc', 865, 360, 'Res_Disk', 'Storage', '2 copies'),
      N('n1', 560, 60, 500, 'A write is done when a majority of the 6 copies have it.', 'good'),
    ],
    edges: [
      E('app', 'primary', '1. write'),
      E('primary', 'vol', '2. to 6 copies', { tone: 'good' }),
      E('app', 'replica', '3. read'),
      E('replica', 'vol', '4. same volume'),
    ],
  },
  {
    id: 'built-neptune-cluster-volume',
    serviceId: 'neptune',
    title: 'Under Neptune: instances compute, one cluster volume across 3 AZs',
    caption:
      'A Neptune cluster has 1 writer instance, up to 15 read replicas, and one cluster volume on SSDs. ' +
      'Instances only run graph queries. The volume keeps copies of the graph data in 3 AZs and grows by itself. ' +
      'Read replicas use the same volume, so adding a read replica copies no data. ' +
      'Exam hint: losing an instance does not lose data; a replica is promoted and uses the same volume.',
    nodes: [
      I('app', 0, 40, EC2, 'App', 'Gremlin / SPARQL query'),
      I('writer', 340, 40, NEPTUNE, 'Writer instance', 'reads + writes'),
      I('replica', 0, 352, NEPTUNE, 'Read replica', 'reads only'),
      G('vol', 'plain', 340, 240, 720, 320, 'Cluster volume', 'shared by all instances'),
      G('aza', 'az', 360, 290, 200, 230, 'AZ a'),
      I('ca', 385, 360, 'Res_Disk', 'Storage', 'copy of the data'),
      G('azb', 'az', 600, 290, 200, 230, 'AZ b'),
      I('cb', 625, 360, 'Res_Disk', 'Storage', 'copy of the data'),
      G('azc', 'az', 840, 290, 200, 230, 'AZ c'),
      I('cc', 865, 360, 'Res_Disk', 'Storage', 'copy of the data'),
      N('n1', 560, 60, 500, 'Add a replica: it attaches to the volume. No data is copied.', 'good'),
    ],
    edges: [
      E('app', 'writer', '1. write'),
      E('writer', 'vol', '2. to 3 AZs', { tone: 'good' }),
      E('app', 'replica', '3. read'),
      E('replica', 'vol', '4. same volume'),
    ],
  },
];
