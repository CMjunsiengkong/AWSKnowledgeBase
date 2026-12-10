import type { Diagram } from '../../types';
import { E, G, I, N } from './h';

const KDS = 'Arch_Amazon-Kinesis-Data-Streams';
const FH = 'Arch_Amazon-Data-Firehose';
const FLINK = 'Arch_Amazon-Managed-Service-for-Apache-Flink';
const MSK = 'Arch_Amazon-Managed-Streaming-for-Apache-Kafka';
const ATHENA = 'Arch_Amazon-Athena';
const GLUE = 'Arch_AWS-Glue';
const LAMBDA = 'Arch_AWS-Lambda';
const S3 = 'Arch_Amazon-Simple-Storage-Service';
const BUCKET = 'Res_Amazon-Simple-Storage-Service_Bucket';
const QS = 'Arch_Amazon-Quick';
const RS = 'Arch_Amazon-Redshift';
const RS_NODE = 'Res_Amazon-Redshift_Dense-Compute-Node';
const OS = 'Arch_Amazon-OpenSearch-Service';
const EC2 = 'Res_Amazon-EC2_Instance';
const APP = 'Res_Generic-Application';
const DB = 'Res_Database';

export const analyticsDiagrams: Diagram[] = [
  // ---------------- Kinesis Data Streams ----------------
  {
    id: 'kinesis-data-streams-producers-consumers',
    serviceId: 'kinesis-data-streams',
    title: 'Kinesis Data Streams: producers, shards, consumers',
    caption:
      'Producers put records into a stream made of shards. Many consumers read the same stream, each consumer at its own pace. ' +
      'Records stay in the stream for 1 day by default, and up to 365 days, so a consumer can replay old records. ' +
      'Exam hint: if the question says real time, ordered per key and replay, pick Kinesis Data Streams.',
    nodes: [
      I('sdk', 0, 60, APP, 'Your app (AWS SDK)', 'PutRecord / PutRecords', { w: 180 }),
      I('kpl', 0, 200, 'Res_SDK', 'KPL', 'batches for high throughput', { w: 180 }),
      I('agent', 0, 340, 'Res_Server', 'Kinesis Agent', 'ships log files', { w: 180 }),
      G('stream', 'plain', 320, 0, 250, 500, 'Kinesis data stream'),
      I('s1', 370, 50, KDS, 'Shard 1'),
      I('s2', 370, 200, KDS, 'Shard 2'),
      I('s3', 370, 350, KDS, 'Shard 3'),
      I('lambda', 760, -30, LAMBDA, 'Lambda', 'polls in batches', { w: 180 }),
      I('kcl', 760, 140, EC2, 'KCL app on EC2', 'checkpoints in DynamoDB', { w: 180 }),
      I('fh', 760, 290, FH, 'Firehose', 'delivers to S3 etc.', { w: 180 }),
      I('flink', 760, 440, FLINK, 'Managed Flink', 'real-time analytics', { w: 180 }),
      N('ret', 0, 540, 570, 'Retention 1 to 365 days. Consumers can replay old records. Records cannot be deleted, they only expire.'),
    ],
    edges: [
      E('sdk', 'stream', 'put records'),
      E('kpl', 'stream'),
      E('agent', 'stream'),
      E('stream', 'lambda', 'event source mapping'),
      E('stream', 'kcl'),
      E('stream', 'fh'),
      E('stream', 'flink'),
    ],
  },
  {
    id: 'kinesis-data-streams-partition-ordering',
    serviceId: 'kinesis-data-streams',
    title: 'Partition key picks the shard: order per key, hot shards',
    caption:
      'Kinesis hashes the partition key to choose a shard. The same key always lands in the same shard, so records for one key stay in order. ' +
      'Each shard takes 1 MB/s or 1,000 records/s in, and 2 MB/s out. If one key is very busy, that key overloads its shard, and the shard gets throttled (a "hot shard"). ' +
      'To fix a hot shard, use a key with many distinct values, or add shards. More shards means more throughput.',
    nodes: [
      I('t1', 0, 0, 'Res_AWS-IoT_Thing_Generic', 'Truck 1', 'partition key: truck-1', { w: 170 }),
      I('t2', 0, 150, 'Res_AWS-IoT_Thing_Generic', 'Truck 2', 'partition key: truck-2', { w: 170 }),
      I('t3', 0, 300, 'Res_AWS-IoT_Thing_Generic', 'Truck 3 (very busy)', 'partition key: truck-3', { w: 170, tone: 'bad' }),
      G('stream', 'plain', 350, 0, 250, 460, 'Stream: hash(key) -> shard'),
      I('s1', 390, 45, KDS, 'Shard 1', '1 MB/s in, 2 MB/s out'),
      I('s2', 390, 185, KDS, 'Shard 2', '1 MB/s in, 2 MB/s out'),
      I('s3', 390, 325, KDS, 'Shard 3', 'hot shard: throttled', { tone: 'bad' }),
      I('con', 780, 185, EC2, 'Consumer (KCL)', 'reads each shard in order', { w: 170 }),
      N('fix', 760, 340, 240, 'Fix a hot shard: spread keys (many values), or split the shard / add shards.', 'good'),
    ],
    edges: [
      E('t1', 's1', 'same key, same shard'),
      E('t2', 's2'),
      E('t3', 's3', 'too much for 1 shard', { tone: 'bad' }),
      E('s1', 'con', 'in order per key'),
      E('s2', 'con'),
      E('s3', 'con'),
    ],
  },

  // ---------------- Firehose ----------------
  {
    id: 'firehose-delivery',
    serviceId: 'firehose',
    title: 'Firehose: buffer, transform, deliver to S3, Redshift, OpenSearch',
    caption:
      'Firehose takes records from apps (Direct PUT), a Kinesis data stream or CloudWatch Logs. Firehose buffers the records and writes them out when a size or time limit is hit, so Firehose is near real time. ' +
      'An optional Lambda function can transform the records. Firehose can also convert records to Parquet/ORC and compress them. ' +
      'For Redshift, Firehose writes to S3 first, then runs COPY. Failed records go to a backup S3 bucket.',
    nodes: [
      I('put', 0, 60, APP, 'Apps (Direct PUT)', 'SDK, Kinesis Agent'),
      I('kds', 0, 200, KDS, 'Kinesis Data Streams'),
      I('cwl', 0, 340, 'Res_Amazon-CloudWatch_Logs', 'CloudWatch Logs', 'subscription filter'),
      I('lambda', 260, 40, LAMBDA, 'Lambda (optional)', 'transform: CSV -> JSON'),
      I('fh', 260, 210, FH, 'Firehose', 'buffer: size or time'),
      I('backup', 260, 390, BUCKET, 'Backup bucket', 'failed (or all) records'),
      I('s3', 600, 0, S3, 'S3', 'Parquet/ORC, compressed', { w: 170 }),
      I('rs', 600, 140, RS, 'Redshift', 'via S3, then COPY'),
      I('os', 600, 280, OS, 'OpenSearch'),
      I('splunk', 600, 420, 'Res_Internet', 'Splunk / HTTP endpoint', 'partner destinations', { w: 180 }),
      N('nrt', 0, 540, 420, 'Near real time, not real time: the buffer adds delay. Serverless, scales by itself, no replay.'),
    ],
    edges: [
      E('put', 'fh'),
      E('kds', 'fh'),
      E('cwl', 'fh'),
      E('fh', 'lambda', 'optional transform', { dashed: true, from: 't', to: 'b' }),
      E('fh', 'backup', 'failed records', { dashed: true, from: 'b', to: 't' }),
      E('fh', 's3'),
      E('fh', 'rs'),
      E('fh', 'os'),
      E('fh', 'splunk'),
    ],
  },
  {
    id: 'firehose-big-data-pipeline',
    serviceId: 'firehose',
    title: 'Serverless big data ingestion pipeline',
    caption:
      'Devices and apps send events to Kinesis Data Streams in real time. Firehose buffers the events and writes raw files to S3. ' +
      'An S3 event starts Lambda or a Glue job, which cleans the data and writes Parquet files. Athena queries the Parquet files with SQL, and QuickSight draws dashboards. ' +
      'Optionally, you can also load the clean data into Redshift. Every part is managed and serverless.',
    nodes: [
      I('dev', 0, 0, 'Res_AWS-IoT_Thing_Generic', 'IoT devices / apps', 'send events'),
      I('kds', 280, 0, KDS, 'Kinesis Data Streams', 'real-time collection', { w: 170 }),
      I('fh', 560, 0, FH, 'Firehose', 'buffer, optional Lambda'),
      I('raw', 840, 0, BUCKET, 'S3 raw bucket', 'ingestion zone'),
      I('etl', 840, 220, GLUE, 'Lambda / Glue ETL', 'clean, convert to Parquet'),
      I('proc', 560, 220, BUCKET, 'S3 processed bucket', 'Parquet, partitioned', { w: 170 }),
      I('athena', 280, 220, ATHENA, 'Athena', 'serverless SQL'),
      I('qs', 0, 220, QS, 'QuickSight', 'dashboards'),
      I('rs', 280, 420, RS, 'Redshift (optional)', 'data warehouse', { w: 170 }),
    ],
    edges: [
      E('dev', 'kds', '1. events'),
      E('kds', 'fh', '2. read'),
      E('fh', 'raw', '3. write files'),
      E('raw', 'etl', '4. S3 event', { from: 'b', to: 't' }),
      E('etl', 'proc', '5. Parquet'),
      E('proc', 'athena', '6. SQL'),
      E('athena', 'qs', '7. visualise'),
      E('proc', 'rs', 'COPY', { dashed: true }),
      E('rs', 'qs', undefined, { dashed: true, from: 'l', to: 'b' }),
    ],
  },

  // ---------------- Managed Service for Apache Flink ----------------
  {
    id: 'flink-real-time',
    serviceId: 'flink',
    title: 'Real-time stream processing with Managed Flink',
    caption:
      'A Flink app reads events from Kinesis Data Streams or MSK as the events arrive. The Flink app computes over time windows and spots anomalies. ' +
      'Results go to Firehose, which stores the results in S3. Anomalies go to another stream, where Lambda sends an alert. ' +
      'Exam trap: Flink reads Kinesis Data Streams or MSK, not Firehose.',
    nodes: [
      I('kds', 0, 0, KDS, 'Kinesis Data Streams', 'click events', { h: 110 }),
      I('msk', 0, 180, MSK, 'Amazon MSK', 'Kafka topic'),
      I('flink', 260, 90, FLINK, 'Managed Flink app', 'windows, anomaly detection', { w: 170 }),
      I('fh', 540, 0, FH, 'Firehose', 'results per minute'),
      I('kout', 540, 180, KDS, 'Output stream', 'anomalies only'),
      I('s3', 800, 0, S3, 'S3', 'history for Athena'),
      I('lambda', 800, 180, LAMBDA, 'Lambda', 'checks and alerts'),
      I('sns', 1060, 180, 'Arch_Amazon-Simple-Notification-Service', 'SNS', 'email / SMS on-call'),
      N('src', 0, 340, 430, 'Flink sources: Kinesis Data Streams or MSK only. It cannot read from Firehose.'),
    ],
    edges: [
      E('kds', 'flink', '1. events'),
      E('msk', 'flink'),
      E('flink', 'fh', '2. results'),
      E('flink', 'kout', '2. anomalies'),
      E('fh', 's3'),
      E('kout', 'lambda'),
      E('lambda', 'sns', '3. alert'),
    ],
  },

  // ---------------- MSK ----------------
  {
    id: 'msk-cluster',
    serviceId: 'msk',
    title: 'Amazon MSK: managed Kafka brokers across 3 AZs',
    caption:
      'MSK runs Kafka brokers in your VPC, spread over up to 3 AZs. Each topic partition is copied to brokers in other AZs. Data sits on EBS for as long as you pay for the storage. ' +
      'Consumers can be Lambda (event source), Managed Flink, Glue streaming ETL, or your own Kafka app on ECS/EKS/EC2. ' +
      'Exam hint: if the question says existing Kafka, or messages over 1 MB, pick MSK. MSK Serverless removes broker sizing.',
    nodes: [
      I('prod', 0, 290, APP, 'Kafka producers', 'your apps, IoT, CDC'),
      N('sls', 0, 430, 200, 'Or MSK Serverless: no brokers to size. Message size 1 MB by default, can be raised (e.g. 10 MB).'),
      G('vpc', 'vpc', 330, 0, 280, 630, 'VPC: MSK cluster'),
      G('az1', 'az', 350, 40, 240, 150, 'AZ a'),
      I('b1', 395, 80, MSK, 'Broker 1'),
      G('az2', 'az', 350, 250, 240, 150, 'AZ b'),
      I('b2', 395, 290, MSK, 'Broker 2'),
      G('az3', 'az', 350, 460, 240, 150, 'AZ c'),
      I('b3', 395, 500, MSK, 'Broker 3'),
      I('lambda', 750, 20, LAMBDA, 'Lambda', 'MSK event source'),
      I('flink', 750, 180, FLINK, 'Managed Flink'),
      I('glue', 750, 340, GLUE, 'Glue streaming ETL', 'Spark streaming'),
      I('eks', 750, 500, 'Arch_Amazon-Elastic-Kubernetes-Service', 'Kafka app on ECS/EKS', 'your own consumer', { w: 170 }),
    ],
    edges: [
      E('prod', 'b2', 'write to topic'),
      E('b1', 'b2', 'replicate', { dashed: true, tone: 'muted', from: 'b', to: 't' }),
      E('b2', 'b3', undefined, { dashed: true, tone: 'muted', from: 'b', to: 't' }),
      E('vpc', 'lambda', 'consume'),
      E('vpc', 'flink'),
      E('vpc', 'glue'),
      E('vpc', 'eks'),
    ],
  },

  // ---------------- Athena ----------------
  {
    id: 'athena-s3-logs',
    serviceId: 'athena',
    title: 'Query logs in S3 with Athena',
    caption:
      'ALB logs, CloudTrail logs and VPC Flow Logs land in an S3 bucket. A Glue crawler reads the logs and writes table definitions to the Data Catalog. ' +
      'Athena runs SQL straight on S3 with no servers, and charges per TB scanned. QuickSight shows the results. ' +
      'To cut cost, store the logs as Parquet, compress the files, partition by date, and use bigger files.',
    nodes: [
      I('alb', 0, 60, 'Res_Elastic-Load-Balancing_Application-Load-Balancer', 'ALB access logs'),
      I('ct', 0, 200, 'Arch_AWS-CloudTrail', 'CloudTrail logs'),
      I('vpc', 0, 340, 'Res_Amazon-VPC_Flow-Logs', 'VPC Flow Logs'),
      I('s3', 240, 200, BUCKET, 'S3 log bucket', 'year=/month=/day= folders', { w: 190 }),
      I('crawler', 500, 0, 'Res_AWS-Glue_Crawler', 'Glue crawler', 'finds schema'),
      I('cat', 790, 0, 'Res_AWS-Glue_Data-Catalog', 'Glue Data Catalog', 'tables, columns'),
      I('athena', 790, 200, ATHENA, 'Athena', 'SQL, pay per TB scanned'),
      I('qs', 1050, 200, QS, 'QuickSight', 'dashboards'),
      N('cost', 240, 380, 520, 'Scan less = pay less: Parquet (columnar), compression, partitions, files 128 MB or bigger.', 'good'),
    ],
    edges: [
      E('alb', 's3'),
      E('ct', 's3'),
      E('vpc', 's3'),
      E('s3', 'crawler', '1. crawl'),
      E('crawler', 'cat', '2. write tables'),
      E('cat', 'athena', '3. schema', { from: 'b', to: 't' }),
      E('s3', 'athena', '4. SQL scans S3'),
      E('athena', 'qs', '5. visualise'),
    ],
  },
  {
    id: 'athena-federated',
    serviceId: 'athena',
    title: 'Athena federated query across many data sources',
    caption:
      'Athena can query data outside S3. Each source has a data source connector, which is a Lambda function. ' +
      'One SQL statement can JOIN tables from RDS, DynamoDB and an on-premises database. Athena saves the results in S3. ' +
      'Exam hint: if the question says one SQL query over many databases without moving data, pick Athena federated query.',
    nodes: [
      I('user', 0, 150, 'Res_User', 'Analyst', 'one SQL with JOINs'),
      I('athena', 230, 150, ATHENA, 'Athena', 'federated query'),
      I('c1', 480, 0, 'Res_Amazon-Athena_Data-Source-Connectors', 'Lambda connector', 'MySQL', { w: 170 }),
      I('c2', 480, 150, 'Res_Amazon-Athena_Data-Source-Connectors', 'Lambda connector', 'DynamoDB', { w: 170 }),
      I('c3', 480, 300, 'Res_Amazon-Athena_Data-Source-Connectors', 'Lambda connector', 'JDBC', { w: 170 }),
      I('rds', 760, 0, 'Arch_Amazon-RDS', 'RDS MySQL'),
      I('ddb', 760, 150, 'Arch_Amazon-DynamoDB', 'DynamoDB'),
      G('onprem', 'onprem', 730, 280, 220, 160, 'On-premises'),
      I('db', 765, 320, DB, 'SQL Server', 'via VPN / Direct Connect'),
      I('res', 230, 340, BUCKET, 'S3 results bucket', 'query output'),
    ],
    edges: [
      E('user', 'athena', '1. SQL'),
      E('athena', 'c1', '2. invoke'),
      E('athena', 'c2'),
      E('athena', 'c3'),
      E('c1', 'rds'),
      E('c2', 'ddb'),
      E('c3', 'db'),
      E('athena', 'res', '3. results', { from: 'b', to: 't' }),
    ],
  },

  // ---------------- Glue ----------------
  {
    id: 'glue-etl-parquet',
    serviceId: 'glue',
    title: 'Glue ETL: convert new CSV files to Parquet for Athena',
    caption:
      'A CSV file lands in the raw bucket. The S3 event goes to EventBridge. An EventBridge rule starts a Glue workflow, and the workflow runs the ETL job. ' +
      'The workflow is needed because EventBridge can start a Glue workflow, but cannot start a Glue job directly. ' +
      'Job bookmarks make the job read only new files. The job writes Parquet to the processed bucket. Then a crawler updates the Data Catalog, and Athena queries the Parquet files. ' +
      'Exam favourite: convert CSV to Parquet with Glue, so Athena scans less data.',
    nodes: [
      I('src', 0, 0, APP, 'Source system', 'drops daily CSV'),
      I('raw', 260, 0, BUCKET, 'S3 raw bucket', 'sales/2026-12-07.csv'),
      I('eb', 520, 0, 'Arch_Amazon-EventBridge', 'EventBridge rule', 'Object Created'),
      I('job', 820, 0, GLUE, 'Glue workflow + ETL job', 'bookmarks: new files only', { w: 190 }),
      I('out', 820, 220, BUCKET, 'S3 processed bucket', 'Parquet, partitioned', { w: 190 }),
      I('crawler', 520, 220, 'Res_AWS-Glue_Crawler', 'Glue crawler'),
      I('cat', 260, 220, 'Res_AWS-Glue_Data-Catalog', 'Glue Data Catalog', 'table schema'),
      I('athena', 520, 420, ATHENA, 'Athena', 'queries Parquet'),
    ],
    edges: [
      E('src', 'raw', '1. upload'),
      E('raw', 'eb', '2. event'),
      E('eb', 'job', '3. start workflow'),
      E('job', 'out', '4. write Parquet', { from: 'b', to: 't' }),
      E('out', 'crawler', '5. crawl'),
      E('crawler', 'cat', '6. update'),
      E('cat', 'athena', 'schema', { from: 'b', to: 'l' }),
      E('athena', 'out', '7. scan less data', { from: 'r', to: 'b' }),
    ],
  },

  // ---------------- Lake Formation ----------------
  {
    id: 'lake-formation-lake',
    serviceId: 'lake-formation',
    title: 'Lake Formation: one data lake, one place for permissions',
    caption:
      'Lake Formation blueprints pull data from S3, RDS and on-premises databases into a data lake in S3, and catalog the data. Lake Formation is built on Glue. ' +
      'Admins grant access in one place, down to rows and columns. Athena, Redshift, EMR and QuickSight all obey the Lake Formation rules. ' +
      'Exam hint: if the question says central data lake permissions with row/column security, pick Lake Formation.',
    nodes: [
      I('s3', 0, 40, S3, 'S3', 'existing files'),
      I('rds', 0, 180, 'Arch_Amazon-RDS', 'RDS / Aurora'),
      I('onp', 0, 320, DB, 'On-prem database', 'via JDBC'),
      I('bp', 210, 180, 'Arch_AWS-Lake-Formation', 'Blueprints', 'ingest, clean, dedupe', { w: 160 }),
      G('lake', 'plain', 510, 40, 230, 400, 'Data lake'),
      I('bucket', 550, 100, 'Res_AWS-Lake-Formation_Data-Lake', 'Data in S3', 'structured + unstructured'),
      I('cat', 550, 270, 'Res_AWS-Glue_Data-Catalog', 'Data Catalog', 'tables'),
      I('perm', 820, 180, 'Arch_AWS-Lake-Formation', 'Lake Formation', 'row + column permissions', { w: 170 }),
      I('athena', 1140, 0, ATHENA, 'Athena'),
      I('rs', 1140, 140, RS, 'Redshift Spectrum'),
      I('emr', 1140, 280, 'Arch_Amazon-EMR', 'EMR'),
      I('qs', 1140, 420, QS, 'QuickSight', 'analysts'),
      N('one', 0, 480, 440, 'One place to grant access, instead of S3 bucket policies plus users in each service.', 'good'),
    ],
    edges: [
      E('s3', 'bp'),
      E('rds', 'bp'),
      E('onp', 'bp'),
      E('bp', 'lake', 'load + catalog'),
      E('lake', 'perm'),
      E('perm', 'athena', 'only allowed rows'),
      E('perm', 'rs'),
      E('perm', 'emr'),
      E('perm', 'qs'),
    ],
  },

  // ---------------- EMR ----------------
  {
    id: 'emr-cluster',
    serviceId: 'emr',
    title: 'EMR cluster: primary, core and task nodes',
    caption:
      'An EMR cluster runs in one AZ. The primary node manages the cluster. Core nodes run tasks and store HDFS data, so use On-Demand or Reserved for core nodes. ' +
      'Task nodes only compute, so Spot is a good fit for task nodes. ' +
      'If you keep input and output in S3 through EMRFS (the EMR file system for S3), you can run a transient cluster: start the cluster, run the job, write to S3, then terminate the cluster.',
    nodes: [
      I('user', 0, 230, 'Res_User', 'Data engineer', 'submits Spark job'),
      G('az', 'az', 260, 0, 620, 540, 'One AZ'),
      G('cluster', 'plain', 280, 40, 590, 470, 'EMR cluster'),
      I('primary', 310, 230, EC2, 'Primary node', 'manages cluster'),
      G('core', 'plain', 490, 80, 370, 170, 'Core nodes: tasks + HDFS', 'On-Demand / Reserved'),
      I('c1', 505, 130, EC2, 'Core node'),
      I('c2', 695, 130, EC2, 'Core node'),
      G('task', 'plain', 490, 280, 370, 190, 'Task nodes: compute only', 'Spot: OK to lose'),
      I('t1', 505, 340, 'Res_Amazon-EC2_Spot-Instance', 'Task node', 'Spot'),
      I('t2', 695, 340, 'Res_Amazon-EC2_Spot-Instance', 'Task node', 'Spot'),
      I('s3', 1020, 230, S3, 'S3 (EMRFS)', 'input + output data'),
      N('tr', 260, 570, 460, 'Transient cluster: data lives in S3, not HDFS, so the cluster can be deleted after the job.'),
    ],
    edges: [
      E('user', 'primary', 'submit'),
      E('primary', 'core'),
      E('primary', 'task'),
      E('cluster', 's3', 'EMRFS read/write'),
    ],
  },

  // ---------------- OpenSearch ----------------
  {
    id: 'opensearch-ddb-search',
    serviceId: 'opensearch',
    title: 'Search DynamoDB data with OpenSearch',
    caption:
      'DynamoDB finds items only by key or index. To search any field, DynamoDB Streams sends each change to Lambda, and Lambda indexes the item in OpenSearch. ' +
      'The app searches OpenSearch to get item IDs, then reads the full items from DynamoDB. ' +
      'DynamoDB stays the source of truth; OpenSearch is the search index.',
    nodes: [
      I('app', 0, 260, APP, 'Web app', 'search box'),
      I('ddb', 260, 0, 'Res_Amazon-DynamoDB_Table', 'DynamoDB table', 'source of truth'),
      I('stream', 520, 0, 'Res_Amazon-DynamoDB_Stream', 'DynamoDB Streams', 'every change'),
      I('lambda', 780, 0, LAMBDA, 'Lambda', 'indexes the item'),
      I('os', 520, 260, 'Res_Amazon-OpenSearch-Service_Index', 'OpenSearch index', 'search any field', { w: 170 }),
      N('n', 780, 230, 200, 'OpenSearch = search. DynamoDB = source of truth.'),
    ],
    edges: [
      E('app', 'ddb', '1. write; 5. GetItem by id'),
      E('ddb', 'stream', '2. change'),
      E('stream', 'lambda', '3. trigger'),
      E('lambda', 'os', 'index document'),
      E('app', 'os', '4. search -> item ids'),
    ],
  },
  {
    id: 'opensearch-logs',
    serviceId: 'opensearch',
    title: 'Stream CloudWatch Logs into OpenSearch',
    caption:
      'A subscription filter on a CloudWatch Logs group sends matching log events onward. ' +
      'If the log events go through Firehose, delivery is near real time, and failed records are backed up to S3. ' +
      'If the log events go through a Lambda function, delivery is real time. OpenSearch indexes the logs, and OpenSearch Dashboards shows the logs. ' +
      'Exam hint: if the question says search and visualise logs, pick OpenSearch.',
    nodes: [
      I('apps', 0, 150, EC2, 'Apps on EC2 / Lambda', 'write logs', { w: 170 }),
      I('cwl', 240, 150, 'Res_Amazon-CloudWatch_Logs', 'CloudWatch Logs', 'subscription filter'),
      I('fh', 500, 0, FH, 'Firehose', 'near real time'),
      I('lambda', 500, 300, LAMBDA, 'Lambda', 'real time'),
      I('bak', 760, 0, BUCKET, 'S3 backup', 'failed records'),
      I('os', 760, 170, OS, 'OpenSearch', 'indexes logs'),
      I('dash', 1020, 170, 'Res_Amazon-OpenSearch-Service_OpenSearch-Dashboards', 'OpenSearch Dashboards', 'search, charts', { w: 210 }),
      N('n', 0, 330, 380, 'Firehose = near real time (buffered). Lambda = real time.'),
    ],
    edges: [
      E('apps', 'cwl'),
      E('cwl', 'fh', 'option A'),
      E('cwl', 'lambda', 'option B', { dashed: true }),
      E('fh', 'os'),
      E('fh', 'bak', undefined, { dashed: true }),
      E('lambda', 'os', undefined, { dashed: true, from: 'r', to: 'b' }),
      E('os', 'dash'),
    ],
  },

  // ---------------- Redshift ----------------
  {
    id: 'redshift-load-spectrum',
    serviceId: 'redshift',
    title: 'Load Redshift, and query S3 with Redshift Spectrum',
    caption:
      'Firehose writes data to S3, then runs COPY into the cluster. You can also run COPY from S3 yourself, using an IAM role. ' +
      'The leader node plans each query, and the compute nodes run the query. Redshift Spectrum queries data in S3 without loading the data. ' +
      'BI tools connect over JDBC/ODBC, or you can use QuickSight.',
    nodes: [
      I('fh', 0, 0, FH, 'Firehose'),
      I('stg', 0, 190, BUCKET, 'S3 staging bucket'),
      G('cluster', 'plain', 240, 0, 480, 400, 'Redshift cluster'),
      I('leader', 425, 60, RS, 'Leader node', 'plans, merges results'),
      I('c1', 320, 260, RS_NODE, 'Compute node'),
      I('c2', 530, 260, RS_NODE, 'Compute node'),
      I('spec', 425, 480, RS, 'Redshift Spectrum', 'many nodes read S3'),
      I('lake', 0, 480, BUCKET, 'S3 data lake', 'not loaded'),
      I('qs', 820, 40, QS, 'QuickSight'),
      I('bi', 820, 220, 'Res_Client', 'SQL / BI tool', 'JDBC / ODBC', { w: 160 }),
    ],
    edges: [
      E('fh', 'stg', '1. write', { from: 'b', to: 't' }),
      E('stg', 'leader', '2. COPY'),
      E('leader', 'c1', undefined, { from: 'b', to: 't' }),
      E('leader', 'c2', undefined, { from: 'b', to: 't' }),
      E('cluster', 'spec', 'external table', { from: 'b', to: 't' }),
      E('spec', 'lake', 'reads in place'),
      E('qs', 'leader', 'SQL'),
      E('bi', 'leader'),
    ],
  },
  {
    id: 'redshift-dr-snapshot',
    serviceId: 'redshift',
    title: 'Redshift DR: copy snapshots to another region',
    caption:
      'Redshift takes automated snapshots (about every 8 hours or 5 GB of change) and manual snapshots. Snapshots are incremental (only changes are saved) and stored in S3. ' +
      'When you turn on cross-region snapshot copy, Redshift sends the snapshots to a DR region. For a KMS-encrypted cluster, first create a snapshot copy grant for a key in the DR region. ' +
      'In a disaster, restore the snapshot into a new cluster.',
    nodes: [
      G('ra', 'region', 0, 0, 550, 330, 'Region A (primary)'),
      I('cluster', 40, 60, RS, 'Redshift cluster'),
      I('snap', 340, 60, 'Res_Amazon-Elastic-Block-Store_Snapshot', 'Snapshots', 'automated + manual', { w: 170 }),
      I('kmsa', 40, 210, 'Arch_AWS-Key-Management-Service', 'KMS key (A)', 'encrypts cluster'),
      G('rb', 'region', 690, 0, 510, 330, 'Region B (DR)'),
      I('copy', 730, 60, 'Res_Amazon-Elastic-Block-Store_Snapshot', 'Snapshot copy', 'kept for N days', { w: 170 }),
      I('kmsb', 730, 210, 'Arch_AWS-Key-Management-Service', 'KMS key (B)', 'snapshot copy grant', { w: 170 }),
      I('new', 1010, 60, RS, 'New cluster', 'restored'),
      N('grant', 690, 360, 510, 'Encrypted cluster: create the snapshot copy grant in Region B first, or the copy cannot be encrypted there.'),
    ],
    edges: [
      E('kmsa', 'cluster', undefined, { dashed: true, tone: 'muted', from: 't', to: 'b' }),
      E('cluster', 'snap', '1. snapshot'),
      E('snap', 'copy', '2. cross-region copy'),
      E('kmsb', 'copy', 're-encrypt', { dashed: true, from: 't', to: 'b' }),
      E('copy', 'new', '3. restore'),
    ],
  },

  // ---------------- QuickSight ----------------
  {
    id: 'quicksight-dashboards',
    serviceId: 'quicksight',
    title: 'QuickSight: from data sources to shared dashboards',
    caption:
      'QuickSight connects to Athena, Redshift, RDS, S3 files and SaaS apps. Data can be imported into SPICE, the fast in-memory engine, or queried live. ' +
      'You publish an analysis as a read-only dashboard, and share the dashboard with QuickSight users and groups. ' +
      'Row-level security shows each group only the rows for that group (Enterprise edition).',
    nodes: [
      I('athena', 0, 0, ATHENA, 'Athena'),
      I('rs', 0, 140, RS, 'Redshift'),
      I('rds', 0, 280, 'Arch_Amazon-RDS', 'RDS / Aurora'),
      I('files', 0, 420, S3, 'S3 files / SaaS', 'CSV, Excel; Salesforce, Jira', { w: 200 }),
      I('qs', 280, 210, QS, 'QuickSight', 'SPICE in-memory engine', { w: 170 }),
      I('dash', 560, 210, QS, 'Dashboard', 'read-only, published', { w: 170 }),
      I('sales', 840, 100, 'Res_Users', 'Sales group', 'RLS: own region only', { w: 170 }),
      I('mgr', 840, 300, 'Res_User', 'Manager', 'sees all rows', { w: 170 }),
      N('users', 560, 420, 320, 'Users and groups live in QuickSight, not IAM. Row/column security needs Enterprise edition.'),
    ],
    edges: [
      E('athena', 'qs', 'import or live query'),
      E('rs', 'qs'),
      E('rds', 'qs'),
      E('files', 'qs'),
      E('qs', 'dash', 'publish'),
      E('dash', 'sales', 'share'),
      E('dash', 'mgr'),
    ],
  },

  // ---------------- Built on (behind the scenes) ----------------
  {
    id: 'built-firehose-buffer',
    serviceId: 'firehose',
    title: 'Under Firehose: a buffer, then S3, then COPY into Redshift',
    caption:
      'Firehose holds incoming records in a buffer. When the buffer reaches its size limit (1-128 MiB) or time limit (0-900 seconds), Firehose writes one batch. ' +
      'An optional Lambda function can change records first. For Redshift, Firehose writes the batch to your S3 bucket, then runs a COPY command so Redshift loads the files. ' +
      'If COPY keeps failing after the retry time, Firehose lists the skipped files in an errors/ folder in the bucket. ' +
      'Exam hint: Firehose to Redshift always goes through S3.',
    nodes: [
      I('app', 0, 200, APP, 'Your app', 'sends records (Direct PUT)', { w: 180 }),
      I('kds', 0, 400, KDS, 'Kinesis data stream', 'optional source', { w: 180 }),
      I('lambda', 300, 0, LAMBDA, 'Lambda (optional)', 'changes records'),
      I('fh', 300, 200, FH, 'Firehose stream', 'buffer: size or time'),
      I('s3', 600, 200, BUCKET, 'Your S3 bucket', 'staging files'),
      I('rs', 900, 200, RS, 'Redshift', 'loads the files'),
      N('n', 600, 400, 450, 'Near real time, not real time: records wait in the buffer until it is full or the time is up.'),
    ],
    edges: [
      E('app', 'fh', '1. send records'),
      E('kds', 'fh', undefined, { dashed: true, from: 'r', to: 'b' }),
      E('fh', 'lambda', '2. transform', { dashed: true, heads: 'both', from: 't', to: 'b' }),
      E('fh', 's3', '3. write batch'),
      E('s3', 'rs', '4. COPY command', { tone: 'good' }),
    ],
  },
  {
    id: 'built-msk-brokers',
    serviceId: 'msk',
    title: 'Under MSK: real Kafka brokers in your subnets',
    caption:
      'MSK runs open-source Apache Kafka. You choose one subnet per AZ, and MSK puts the brokers in those subnets. Each broker keeps its data on an EBS volume. ' +
      'Topic partitions are copied to brokers in other AZs. KRaft controllers (or ZooKeeper nodes on older clusters) keep the cluster metadata. MSK runs the controllers for you at no extra cost. ' +
      'Exam hint: if you already use Kafka and want no change to your code, pick MSK.',
    nodes: [
      I('app', 0, 122, APP, 'Kafka clients', 'producers + consumers'),
      G('vpc', 'vpc', 300, 0, 970, 340, 'Your VPC (MSK cluster)'),
      G('az1', 'az', 330, 50, 210, 260, 'AZ a: subnet 1'),
      I('b1', 360, 140, MSK, 'Broker 1', 'data on EBS volume'),
      G('az2', 'az', 680, 50, 210, 260, 'AZ b: subnet 2'),
      I('b2', 710, 140, MSK, 'Broker 2', 'data on EBS volume'),
      G('az3', 'az', 1030, 50, 210, 260, 'AZ c: subnet 3'),
      I('b3', 1060, 140, MSK, 'Broker 3', 'data on EBS volume'),
      I('ctrl', 685, 450, MSK, 'KRaft controllers', 'or ZooKeeper; run by MSK', { w: 200 }),
      N('n', 0, 450, 400, 'MSK patches the brokers and replaces a broker that fails. You never log in to them.'),
    ],
    edges: [
      E('app', 'vpc', '1. read / write'),
      E('b1', 'b2', '2. copy data', { dashed: true }),
      E('b2', 'b3', undefined, { dashed: true }),
      E('ctrl', 'vpc', '3. track brokers + topics', { dashed: true, from: 't', to: 'b' }),
    ],
  },
  {
    id: 'built-athena-engine',
    serviceId: 'athena',
    title: 'Under Athena: a Trino-based engine that reads S3 in place',
    caption:
      'Athena SQL runs on an engine based on open-source Trino and Presto. AWS runs the engine, so there are no servers for you to manage. ' +
      'Athena gets the table schema from the Glue Data Catalog, reads the files straight from S3, and saves each result in an S3 bucket. ' +
      'Optionally, a Lambda function (a data source connector) lets Athena read other sources, like DynamoDB. Apache Spark notebooks are a separate option. ' +
      'Exam hint: if the question says SQL on S3 with no servers and pay per TB scanned, pick Athena.',
    nodes: [
      I('user', 0, 200, 'Res_User', 'Analyst', 'SQL in console or API'),
      I('cat', 280, 0, 'Res_AWS-Glue_Data-Catalog', 'Glue Data Catalog', 'table schema', { w: 170 }),
      I('athena', 280, 200, ATHENA, 'Athena engine', 'Trino based, serverless', { w: 170 }),
      I('res', 280, 400, BUCKET, 'S3 results bucket', 'one file per query', { w: 170 }),
      I('data', 600, 200, BUCKET, 'S3 data', 'CSV, JSON, Parquet'),
      I('conn', 600, 400, 'Res_Amazon-Athena_Data-Source-Connectors', 'Lambda connector', 'optional', { w: 170 }),
      I('ddb', 900, 400, 'Arch_Amazon-DynamoDB', 'Other source', 'e.g. DynamoDB'),
      N('n', 600, 10, 340, 'Athena stores no data. A table is only a schema in the catalog. You pay per TB scanned.'),
    ],
    edges: [
      E('user', 'athena', '1. SQL'),
      E('athena', 'cat', '2. get schema', { from: 't', to: 'b' }),
      E('athena', 'data', '3. read files', { tone: 'good' }),
      E('athena', 'res', '4. save result', { from: 'b', to: 't' }),
      E('athena', 'conn', undefined, { dashed: true }),
      E('conn', 'ddb', undefined, { dashed: true }),
    ],
  },
  {
    id: 'built-glue-spark-job',
    serviceId: 'glue',
    title: 'Under a Glue ETL job: a short-lived Spark cluster',
    caption:
      'A Glue ETL job is managed Apache Spark. On each run, Glue starts workers sized in DPUs (1 DPU means 4 vCPU + 16 GB memory). ' +
      'The Spark driver (the main process) loads your PySpark or Scala script from S3 and splits the work. Workers read the source through connectors and write to the target you choose. ' +
      'When the job ends, the workers go away. You pay per DPU-second (1 minute minimum). Logs go to CloudWatch. Job bookmarks remember which data was already processed. ' +
      'A Python shell job is different: one small machine, no Spark. Exam hint: if the question says serverless ETL with no cluster to manage, pick Glue.',
    nodes: [
      I('run', 0, 60, GLUE, 'Job run starts', 'schedule or trigger'),
      I('src', 0, 270, BUCKET, 'Source data', 'S3, JDBC, Kafka...'),
      G('spark', 'plain', 400, 0, 440, 440, 'Temporary Spark cluster', 'AWS runs it; you never see it'),
      I('drv', 545, 60, GLUE, 'Spark driver', 'runs your script'),
      G('wk', 'plain', 420, 225, 400, 186, 'Workers', 'each reads and writes its share'),
      I('w1', 440, 270, 'Res_Server', 'Worker', 'G.1X = 1 DPU'),
      I('w2', 650, 270, 'Res_Server', 'Worker', 'G.1X = 1 DPU'),
      I('script', 1085, 60, BUCKET, 'aws-glue-assets bucket', 'your PySpark script', { w: 190 }),
      I('out', 1085, 270, BUCKET, 'Target bucket', 'e.g. Parquet files', { w: 190 }),
      I('cw', 545, 520, 'Res_Amazon-CloudWatch_Logs', 'CloudWatch Logs', 'job logs'),
    ],
    edges: [
      E('run', 'drv', '1. start run'),
      E('script', 'drv', '2. load script'),
      E('drv', 'wk', '3. split work', { from: 'b', to: 't' }),
      E('src', 'wk', '4. read', { tone: 'good', to: 'l' }),
      E('wk', 'out', '5. write', { tone: 'good', from: 'r' }),
      E('spark', 'cw', 'logs', { dashed: true, from: 'b', to: 't' }),
    ],
  },
  {
    id: 'built-glue-data-catalog',
    serviceId: 'glue',
    title: 'Behind the Glue Data Catalog: one table list for many engines',
    caption:
      'A crawler reads files in S3. Classifiers in the crawler find the file format and columns. Then the crawler writes a table to the Data Catalog. ' +
      'The table is metadata only: names, columns, types and the S3 path. The files stay in S3. ' +
      'The Data Catalog works like an Apache Hive metastore, so Athena, Redshift Spectrum and EMR all use the same tables. ' +
      'Exam hint: if the question says one central schema for Athena, Spectrum and EMR, pick the Glue Data Catalog.',
    nodes: [
      I('crawler', 0, 0, 'Res_AWS-Glue_Crawler', 'Glue crawler', 'classifiers find format'),
      I('s3', 0, 320, BUCKET, 'Your S3 data', 'sales/*.csv'),
      I('cat', 300, 0, 'Res_AWS-Glue_Data-Catalog', 'Glue Data Catalog', 'tables = metadata only', { w: 180 }),
      G('eng', 'plain', 610, -40, 230, 480, 'Engines that share it'),
      I('athena', 650, 20, ATHENA, 'Athena'),
      I('spec', 650, 170, RS, 'Redshift Spectrum'),
      I('emr', 650, 320, 'Arch_Amazon-EMR', 'EMR', 'Spark, Hive'),
      N('n', 280, 160, 260, 'Hive metastore compatible. The catalog never holds your data, only where it is and its shape.'),
    ],
    edges: [
      E('crawler', 's3', '1. read files', { from: 'b', to: 't' }),
      E('crawler', 'cat', '2. write table'),
      E('cat', 'eng', '3. get schema', { to: 'l' }),
      E('emr', 's3', '4. read files in S3'),
    ],
  },
  {
    id: 'built-lake-formation-vending',
    serviceId: 'lake-formation',
    title: 'Behind Lake Formation: check grants, hand out short-lived S3 access',
    caption:
      'Lake Formation is a permission layer over the Glue Data Catalog. You register an S3 path with an IAM role, and grant tables, columns and rows to people. ' +
      'When a user runs a query, the engine (Athena, Redshift Spectrum, EMR) gets the table from the catalog, and Lake Formation checks the grants. ' +
      'Lake Formation then gives the engine temporary credentials for that S3 path. The engine returns only the allowed columns and rows. ' +
      'Exam hint: if the question says fine-grained access to a data lake in one place, pick Lake Formation.',
    nodes: [
      I('user', 0, 200, 'Res_User', 'Analyst', 'SELECT * FROM sales'),
      I('cat', 340, 0, 'Res_AWS-Glue_Data-Catalog', 'Glue Data Catalog', 'table: sales', { w: 170 }),
      I('athena', 340, 200, ATHENA, 'Athena', 'or Redshift, EMR', { w: 170 }),
      I('lf', 680, 0, 'Arch_AWS-Lake-Formation', 'Lake Formation', 'grants: table, column, row', { w: 190 }),
      I('s3', 340, 400, BUCKET, 'S3 data', 'registered location', { w: 170 }),
      I('role', 1020, 0, 'Res_AWS-Identity-Access-Management_Role', 'IAM role', 'registered for the S3 path', { w: 180 }),
      N('n', 680, 420, 340, 'Users need no S3 permissions. Lake Formation hands out short-lived access instead.', 'good'),
    ],
    edges: [
      E('user', 'athena', '1. SQL / 6. allowed rows', { heads: 'both' }),
      E('athena', 'cat', '2. get table', { from: 't', to: 'b' }),
      E('cat', 'lf', '3. check grants'),
      E('lf', 'athena', '4. temporary credentials', { tone: 'good', from: 'b', to: 'r' }),
      E('athena', 's3', '5. read files', { from: 'b', to: 't' }),
      E('lf', 'role', 'assumes', { dashed: true }),
    ],
  },
  {
    id: 'built-opensearch-domain',
    serviceId: 'opensearch',
    title: 'Under an OpenSearch domain: a cluster of nodes with EBS disks',
    caption:
      'A domain is an OpenSearch cluster. Each data node is an instance you choose (for example r6g.large.search), with EBS volumes for storage. ' +
      'Each index is split into shards spread over the data nodes. A replica shard (a copy) never sits on the same node as its primary shard. With zone awareness, the replica shard goes to another AZ. ' +
      'Optional dedicated master nodes (3 is the advice) keep the cluster state. ' +
      'Exam hint: to get more storage, use bigger EBS volumes or more data nodes.',
    nodes: [
      I('app', 0, 80, APP, 'Your app', 'HTTPS endpoint'),
      G('dom', 'plain', 360, 0, 990, 400, 'OpenSearch domain = cluster'),
      G('az1', 'az', 390, 40, 220, 330, 'AZ a'),
      I('n1', 425, 80, 'Res_Amazon-OpenSearch-Service_Data-Node', 'Data node', 'instance'),
      I('e1', 425, 240, 'Res_Amazon-Elastic-Block-Store_Volume', 'EBS volume', 'primary shards'),
      G('az2', 'az', 750, 40, 220, 330, 'AZ b'),
      I('n2', 785, 80, 'Res_Amazon-OpenSearch-Service_Data-Node', 'Data node', 'instance'),
      I('e2', 785, 240, 'Res_Amazon-Elastic-Block-Store_Volume', 'EBS volume', 'replica shards'),
      I('m', 1120, 80, 'Res_Amazon-OpenSearch-Service_Cluster-Administrator-Node', 'Dedicated master nodes', 'optional', { w: 200 }),
      N('n', 0, 440, 520, 'You see the domain endpoint, not the servers. AWS replaces failed nodes.'),
    ],
    edges: [
      E('app', 'n1', '1. index + search'),
      E('n1', 'e1', '2. store', { from: 'b', to: 't' }),
      E('n2', 'e2', undefined, { from: 'b', to: 't' }),
      E('n1', 'n2', '3. replica', { dashed: true }),
      E('m', 'n2', 'cluster state', { dashed: true }),
    ],
  },
  {
    id: 'built-redshift-nodes',
    serviceId: 'redshift',
    title: 'Under Redshift: leader node, compute nodes, managed storage on S3',
    caption:
      'The leader node takes your SQL, makes a plan and sends the plan to the compute nodes. Each compute node is split into slices that work in parallel. The leader node merges the results from the compute nodes. ' +
      'On RA3 nodes, all table data lives in Redshift Managed Storage on S3, and hot (often used) data is cached on local SSD. You pay for compute and storage separately. ' +
      'Redshift Spectrum is a separate AWS-run fleet that reads files in your S3 bucket through external tables, without loading the files. ' +
      'Exam hint: if the question says query S3 files from Redshift without loading the files, pick Spectrum.',
    nodes: [
      I('client', 0, 40, 'Res_Client', 'SQL client', 'JDBC / ODBC'),
      G('cluster', 'plain', 240, 0, 560, 380, 'Redshift cluster (RA3 nodes)'),
      I('leader', 445, 40, RS, 'Leader node', 'plans, merges results'),
      I('c1', 290, 240, 'Res_Amazon-Redshift_RA3', 'Compute node', 'slices + SSD cache'),
      I('c2', 600, 240, 'Res_Amazon-Redshift_RA3', 'Compute node', 'slices + SSD cache'),
      I('rms', 420, 480, S3, 'Managed storage', 'on S3, all table data', { w: 200 }),
      I('spec', 1000, 240, RS, 'Redshift Spectrum', 'separate fleet', { w: 170 }),
      I('lake', 1000, 480, BUCKET, 'Your S3 data lake', 'files, not loaded', { w: 170 }),
      N('n', 0, 480, 340, 'You never see the managed storage bucket or the Spectrum fleet.'),
    ],
    edges: [
      E('client', 'leader', '1. SQL', { heads: 'both' }),
      E('leader', 'c1', '2. plan', { from: 'b', to: 't' }),
      E('leader', 'c2', undefined, { from: 'b', to: 't' }),
      E('c1', 'rms', '3. read data', { from: 'b', to: 't', tone: 'good' }),
      E('c2', 'rms', undefined, { from: 'b', to: 't', tone: 'good' }),
      E('c2', 'spec', 'external tables', { dashed: true }),
      E('spec', 'lake', 'reads in place', { from: 'b', to: 't' }),
    ],
  },
  {
    id: 'built-quicksight-spice',
    serviceId: 'quicksight',
    title: 'Under QuickSight: SPICE, an in-memory copy of your data',
    caption:
      'When you import a dataset, QuickSight copies the data into SPICE, the QuickSight in-memory engine. ' +
      'Dashboards then read SPICE, not your database, so dashboards are fast and the source gets no extra load. ' +
      'SPICE is refreshed on a schedule or by hand. If a dataset does not use SPICE, the dataset uses direct query: every visual asks the source live. ' +
      'Exam hint: if the question says fast dashboards without hitting the database, import the data into SPICE.',
    nodes: [
      I('src', 0, 0, RS, 'Database', 'Redshift, Athena, RDS'),
      I('files', 0, 280, S3, 'Files', 'S3, CSV, Excel'),
      I('spice', 320, 140, QS, 'SPICE', 'in-memory copy', { w: 180 }),
      I('dash', 640, 140, QS, 'Dashboard', 'reads SPICE', { w: 180 }),
      I('users', 960, 140, 'Res_Users', 'Viewers'),
      N('n', 320, 360, 420, 'Between refreshes, dashboards show the last copy, not live data.'),
    ],
    edges: [
      E('src', 'spice', '1. import'),
      E('files', 'spice'),
      E('spice', 'dash', '2. fast reads', { tone: 'good' }),
      E('dash', 'users', '3. view'),
      E('dash', 'src', 'or: direct query', { dashed: true, from: 't', to: 't' }),
    ],
  },
];
