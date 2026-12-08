import type { Service } from '../../types';

export const analyticsServices: Service[] = [
  // ---------- Kinesis Data Streams ----------
  {
    id: 'kinesis-data-streams',
    name: 'Amazon Kinesis Data Streams',
    short: 'KDS',
    icon: 'Arch_Amazon-Kinesis-Data-Streams',
    job: 'analytics',
    home: 'region',
    status: 'full',
    notes: 'Kinesis & Firehose',
    aliases: ['Kinesis', 'shard', 'partition key', 'streaming'],
    touches: [
      { scope: 'onprem', why: 'The Kinesis Agent on your own servers can send logs and metrics into a stream' },
    ],
    oneLine:
      'Collect and store streaming data in real time: clicks, IoT readings, logs. ' +
      'Data stays for days, so many apps can read and replay it.',
    where:
      'A regional service: you create a stream in one region. Capacity comes in shards. ' +
      'Records with the same partition key go to the same shard, so they stay in order.',
    variants: [
      {
        title: 'Capacity modes',
        rows: [
          {
            name: 'Provisioned',
            pick: 'Traffic is known and steady; you want to control cost',
            note: 'You pick the number of shards and scale by hand (split / merge). Each shard: write 1 MB/s or 1,000 records/s, read 2 MB/s. Billed per shard per hour',
          },
          {
            name: 'On-demand',
            pick: 'Traffic is unknown or spiky; no capacity planning',
            note: 'No shards to manage. Starts at 4 MB/s write, 8 MB/s read. Scales on the peak of the past 30 days. Billed per stream per hour + data in/out',
          },
        ],
      },
      {
        title: 'Consumption modes (how consumers read)',
        rows: [
          {
            name: 'Shared (standard) fan-out',
            pick: 'Few consumer apps; cost matters more than speed',
            note: 'Consumers pull. 2 MB/s per shard shared by all consumers',
          },
          {
            name: 'Enhanced fan-out',
            short: 'EFO',
            pick: 'Many consumer apps on one stream, each needs full speed',
            note: 'Kinesis pushes data. 2 MB/s per shard per consumer. Costs extra',
          },
        ],
      },
      {
        title: 'Producers and consumers',
        rows: [
          { name: 'AWS SDK', pick: 'Your app writes records directly' },
          { name: 'Kinesis Producer Library', short: 'KPL', pick: 'High-throughput producer app', note: 'Batches and retries for you' },
          { name: 'Kinesis Agent', pick: 'Send log files and metrics from servers' },
          { name: 'Kinesis Client Library', short: 'KCL', pick: 'Your own consumer app', note: 'Handles shard reading and checkpoints for you' },
          { name: 'Lambda, Firehose, Managed Service for Apache Flink', pick: 'Managed consumers: process, load or analyze the stream' },
        ],
      },
    ],
    lookAlikes: [
      {
        name: 'Amazon Data Firehose',
        serviceId: 'firehose',
        diff: 'Firehose only loads data into S3, Redshift, OpenSearch and others. Near real-time, no storage, no replay, no code. KDS = real-time, stores up to 365 days, replay, your own consumers.',
      },
      {
        name: 'Amazon MSK',
        serviceId: 'msk',
        diff: 'Managed Apache Kafka. Topics and partitions instead of shards. Pick it when the question says Kafka.',
      },
      {
        name: 'Amazon SQS',
        serviceId: 'sqs',
        diff: 'A queue: a message is deleted once processed and goes to one consumer. KDS keeps data so many consumers can read and replay it.',
      },
      {
        name: 'Kinesis Video Streams',
        serviceId: 'kinesis-video',
        diff: 'Same family, but for video and audio from cameras, not data records.',
      },
    ],
    numbers: [
      { label: 'Retention', value: '24 hours default, up to 365 days' },
      { label: 'Max record size', value: '10 MiB (most records are small)' },
      { label: 'Shard write', value: '1 MB/s or 1,000 records/s' },
      { label: 'Shard read (shared)', value: '2 MB/s, shared by all consumers' },
      { label: 'Shard read (enhanced fan-out)', value: '2 MB/s per consumer' },
      { label: 'On-demand start', value: '4 MB/s write, 8 MB/s read' },
      { label: 'On-demand max write', value: '10 GB/s in us-east-1, us-west-2, eu-west-1; 200 MB/s elsewhere' },
    ],
    tips: [
      'Real-time + replay + custom consumers -> Kinesis Data Streams.',
      'Records must stay in order per user / device -> use that ID as the partition key.',
      'Many apps read the same stream and get throttled -> enhanced fan-out.',
      'Unknown or spiky traffic, no shard planning -> on-demand mode.',
      'Sizing: 10 MB/s or 10,000 records/s write -> 10 shards.',
      'Data cannot be deleted from a stream; it only expires.',
    ],
    diagrams: ['kinesis-data-streams-producers-consumers', 'kinesis-data-streams-partition-ordering'],
    links: [
      { to: 'firehose', kind: 'sends', label: 'load to S3' },
      { to: 'lambda', kind: 'sends', label: 'consumer' },
      { to: 'msk', kind: 'alternative', label: 'Kafka option' },
    ],
  },

  // ---------- Firehose ----------
  {
    id: 'firehose',
    name: 'Amazon Data Firehose',
    icon: 'Arch_Amazon-Data-Firehose',
    job: 'analytics',
    home: 'region',
    status: 'full',
    notes: 'Kinesis & Firehose',
    aliases: ['Kinesis Data Firehose', 'Kinesis Firehose', 'KDF', 'delivery stream'],
    oneLine:
      'Amazon Data Firehose (was Kinesis Data Firehose) loads streaming data into S3, Redshift, OpenSearch and others. ' +
      'Serverless, scales by itself, no code.',
    where:
      'A regional, fully managed service. You create a "delivery stream"; there are no shards or servers to manage. ' +
      'You pay only for the data that goes through.',
    builtOn: {
      text:
        'To load Redshift, Firehose first writes the data to your S3 bucket. Then it runs a Redshift COPY command. ' +
        'It can also read from an existing Kinesis data stream.',
      parts: [{ name: 'S3 (staging for Redshift)', serviceId: 's3' }, { name: 'Redshift COPY', serviceId: 'redshift' }, { name: 'Kinesis Data Streams (optional source)', serviceId: 'kinesis-data-streams' }],
      diagrams: ['redshift-load-spectrum'],
    },
    variants: [
      {
        title: 'Sources',
        rows: [
          { name: 'Direct PUT', pick: 'Your app (SDK) or the Kinesis Agent sends records straight in' },
          { name: 'Kinesis Data Streams', pick: 'You already collect with KDS and want to land it in S3 / Redshift' },
          { name: 'Amazon MSK', pick: 'Land Kafka topic data in a destination' },
          { name: 'AWS services', pick: 'CloudWatch Logs, EventBridge, AWS IoT, SNS send into Firehose' },
        ],
      },
      {
        title: 'Destinations',
        rows: [
          { name: 'Amazon S3', pick: 'Data lake, archive, later query with Athena', note: 'Most common. Learn S3, Redshift, OpenSearch for the exam' },
          { name: 'Amazon Redshift', pick: 'Load a data warehouse', note: 'Firehose writes to S3 first, then runs a COPY into Redshift' },
          { name: 'Amazon OpenSearch Service', pick: 'Search and log analytics' },
          { name: 'Partners: Splunk, Datadog, New Relic, MongoDB', pick: 'Send to a third-party tool' },
          { name: 'Custom HTTP endpoint', pick: 'Your own API' },
        ],
      },
      {
        title: 'Processing on the way',
        rows: [
          { name: 'Lambda transform', pick: 'Change records in flight: CSV -> JSON, filter, decompress' },
          { name: 'Format conversion', pick: 'Store as Parquet or ORC for faster, cheaper Athena queries' },
          { name: 'Compression', pick: 'Smaller files in S3', note: 'gzip, Snappy, Zip, Hadoop-compatible Snappy' },
          { name: 'Backup to S3', pick: 'Keep all records, or only failed ones, in a bucket' },
          { name: 'Buffer', pick: 'Batch records before writing', note: 'Flushes when a size OR a time limit is hit. This is why it is "near real-time"' },
        ],
      },
    ],
    lookAlikes: [
      {
        name: 'Kinesis Data Streams',
        serviceId: 'kinesis-data-streams',
        diff: 'KDS = real-time collection, shards or on-demand, stores up to 365 days, replay, you write consumers. Firehose = near real-time loading, auto scaling, no storage, no replay.',
      },
      {
        name: 'AWS Glue',
        serviceId: 'glue',
        diff: 'Glue runs ETL jobs on data already stored. Firehose moves streaming data as it arrives.',
      },
    ],
    numbers: [
      { label: 'Latency', value: 'near real-time (buffered by size or time)' },
      { label: 'Max record size', value: '1,000 KiB' },
      { label: 'Storage / replay', value: 'none' },
    ],
    tips: [
      'Near real-time + load into S3 / Redshift / OpenSearch + no code -> Firehose.',
      'Real-time (milliseconds) or replay needed -> not Firehose; use Kinesis Data Streams.',
      'Convert to Parquet / ORC on the way into S3 -> Firehose format conversion.',
      'Firehose to Redshift goes through S3, then COPY.',
      'Firehose only delivers data sent after the delivery stream is active.',
    ],
    diagrams: ['firehose-delivery', 'firehose-big-data-pipeline'],
    links: [
      { to: 's3', kind: 'stores', label: 'delivers to' },
      { to: 'redshift', kind: 'sends', label: 'S3 then COPY' },
      { to: 'opensearch', kind: 'sends', label: 'delivers to' },
      { to: 'lambda', kind: 'uses', label: 'transform' },
    ],
  },

  // ---------- Managed Service for Apache Flink ----------
  {
    id: 'flink',
    name: 'Amazon Managed Service for Apache Flink',
    icon: 'Arch_Amazon-Managed-Service-for-Apache-Flink',
    job: 'analytics',
    home: 'region',
    status: 'full',
    notes: 'Streaming Analytics - Flink & MSK',
    aliases: ['Kinesis Data Analytics', 'KDA', 'Apache Flink', 'Managed Flink'],
    oneLine:
      'Runs Apache Flink apps (Java, Scala, SQL) that process data streams in real time. ' +
      'AWS runs the cluster, scaling and checkpoints.',
    where:
      'A regional, managed service: you upload the app, AWS provides compute. ' +
      'Was "Kinesis Data Analytics for Apache Flink".',
    variants: [
      {
        title: 'Ways to build an app',
        rows: [
          { name: 'Streaming application', pick: 'Production stream processing', note: 'Pick a Flink runtime version, upload your app, watch it on the Flink dashboard' },
          { name: 'Studio notebooks', pick: 'Try queries on a stream interactively' },
          {
            name: 'SQL applications (legacy)',
            pick: 'Old Kinesis Data Analytics for SQL; do not choose for new work',
            note: 'The only option that could read from Firehose. AWS has retired it',
          },
        ],
      },
      {
        title: 'Sources',
        rows: [
          { name: 'Kinesis Data Streams', pick: 'Analyze a Kinesis stream' },
          { name: 'Amazon MSK', pick: 'Analyze Kafka topics' },
        ],
      },
    ],
    lookAlikes: [
      {
        name: 'AWS Glue streaming ETL',
        serviceId: 'glue',
        diff: 'Spark Structured Streaming jobs for ETL from Kinesis or Kafka. Flink = general stream processing apps.',
      },
      {
        name: 'Amazon Data Firehose',
        serviceId: 'firehose',
        diff: 'Firehose only loads data. Flink computes on it (windows, aggregates). Flink cannot read from Firehose.',
      },
      {
        name: 'Amazon EMR',
        serviceId: 'emr',
        diff: 'EMR can also run Flink, but you manage the cluster.',
      },
    ],
    tips: [
      'Real-time analytics on a Kinesis stream or Kafka topic -> Managed Service for Apache Flink.',
      'Trap: Flink reads Kinesis Data Streams and MSK, not Firehose.',
      'Old name "Kinesis Data Analytics" in a question = this service.',
    ],
    diagrams: ['flink-real-time'],
    links: [
      { to: 'kinesis-data-streams', kind: 'uses', label: 'reads stream' },
      { to: 'msk', kind: 'uses', label: 'reads topics' },
    ],
  },

  // ---------- MSK ----------
  {
    id: 'msk',
    name: 'Amazon Managed Streaming for Apache Kafka',
    short: 'MSK',
    icon: 'Arch_Amazon-Managed-Streaming-for-Apache-Kafka',
    job: 'analytics',
    home: 'subnet-private',
    status: 'full',
    notes: 'Streaming Analytics - Flink & MSK',
    aliases: ['Kafka', 'Apache Kafka', 'broker', 'ZooKeeper', 'KRaft'],
    touches: [
      { scope: 'az', why: 'Brokers spread across up to 3 AZs for high availability' },
    ],
    oneLine:
      'Fully managed Apache Kafka. AWS creates and fixes the Kafka brokers; you write producers and consumers.',
    where:
      'The cluster runs inside your VPC subnets, across up to 3 AZs. ' +
      'Data is kept on EBS volumes for as long as you pay for it.',
    builtOn: {
      text: 'Each AZ uses its own subnet for its brokers. Cluster metadata is kept by KRaft controllers (or Apache ZooKeeper nodes).',
      parts: [{ name: 'Apache Kafka brokers' }, { name: 'KRaft controllers / ZooKeeper nodes' }, { name: 'VPC subnets', serviceId: 'vpc' }],
      diagrams: ['msk-cluster'],
    },
    variants: [
      {
        title: 'Cluster types',
        rows: [
          {
            name: 'MSK provisioned',
            pick: 'Full control of brokers and Kafka settings',
            note: 'MSK manages broker nodes and ZooKeeper or KRaft controllers (KRaft = Kafka without ZooKeeper, no extra cost)',
          },
          { name: 'MSK Serverless', pick: 'Kafka without sizing brokers', note: 'Compute and storage scale automatically' },
        ],
      },
      {
        title: 'Consumers',
        rows: [
          { name: 'Managed Service for Apache Flink', pick: 'Real-time analytics on topics' },
          { name: 'Glue streaming ETL', pick: 'Spark streaming ETL from topics' },
          { name: 'Lambda (MSK event source)', pick: 'Small serverless processing per batch of records' },
          { name: 'Your Kafka consumer on EC2 / ECS / EKS', pick: 'Custom logic' },
        ],
      },
    ],
    lookAlikes: [
      {
        name: 'Kinesis Data Streams',
        serviceId: 'kinesis-data-streams',
        diff: 'KDS: shards (split / merge), TLS only, retention up to 1 year. MSK: topics with partitions (add only, never remove), PLAINTEXT or TLS, keep data as long as you like.',
      },
      {
        name: 'Amazon MQ',
        serviceId: 'mq',
        diff: 'A message broker for ActiveMQ / RabbitMQ (JMS, AMQP, MQTT). Not for Kafka streams.',
      },
    ],
    numbers: [
      { label: 'AZs', value: 'up to 3' },
      { label: 'Message size', value: '1 MB default, configurable higher (e.g. 10 MB)' },
      { label: 'Retention', value: 'unlimited (you pay for EBS storage)' },
    ],
    tips: [
      'Question says Apache Kafka -> MSK.',
      'Messages bigger than 1 MB or retention over 1 year -> MSK over Kinesis.',
      'Partitions can only be added, never removed.',
      'Encryption at rest with KMS; in flight TLS (or PLAINTEXT if you allow it).',
    ],
    diagrams: ['msk-cluster'],
    links: [
      { to: 'lambda', kind: 'sends', label: 'event source' },
      { to: 'ebs', kind: 'stores', label: 'broker storage' },
    ],
  },

  // ---------- Athena ----------
  {
    id: 'athena',
    name: 'Amazon Athena',
    icon: 'Arch_Amazon-Athena',
    job: 'analytics',
    home: 'region',
    status: 'full',
    notes: 'Athena, Glue & Lake Formation',
    aliases: ['Presto', 'serverless SQL'],
    touches: [
      { scope: 'onprem', why: 'Federated query can reach on-premises databases through a Lambda connector' },
    ],
    oneLine:
      'Serverless SQL on files in S3, without loading them anywhere. ' +
      'You pay per TB of data scanned.',
    where:
      'A regional service, nothing to run. Table definitions live in the Glue Data Catalog. ' +
      'Query results are written to an S3 location you set.',
    builtOn: {
      text: 'The SQL engine is based on open-source Trino and Presto; Apache Spark is an option. Federated query connectors often run as Lambda functions.',
      parts: [{ name: 'Trino / Presto SQL engine' }, { name: 'Apache Spark (option)' }, { name: 'Glue Data Catalog', serviceId: 'glue' }, { name: 'S3 (data + results)', serviceId: 's3' }, { name: 'Lambda connectors', serviceId: 'lambda' }],
      diagrams: ['athena-federated'],
    },
    variants: [
      {
        title: 'Performance and cost tips (scan less)',
        rows: [
          { name: 'Columnar format (Parquet / ORC)', pick: 'Biggest win: only the needed columns are read', note: 'Convert CSV -> Parquet with a Glue ETL job or Firehose' },
          { name: 'Compress data', pick: 'Smaller files, less to read' },
          { name: 'Partition data', pick: 'Queries filter by date / region etc.', note: 'S3 folders like /year=1991/month=1/day=1/. Only matching folders are scanned' },
          { name: 'Bigger files', pick: 'Many tiny files slow queries', note: 'Aim for 128 MB and over per file' },
        ],
      },
      {
        title: 'What it can query',
        rows: [
          { name: 'S3 data', pick: 'CSV, JSON, ORC, Avro, Parquet and more', note: 'Logs too: VPC Flow Logs, ELB logs, CloudTrail, S3 access logs' },
          {
            name: 'Federated query',
            pick: 'Data outside S3: DynamoDB, RDS, Aurora, Redshift, CloudWatch Logs, ElastiCache, DocumentDB, on-prem DBs',
            note: 'Each source needs a data source connector = a Lambda function. Can join across sources and save results to S3',
          },
        ],
      },
    ],
    lookAlikes: [
      {
        name: 'Amazon Redshift',
        serviceId: 'redshift',
        diff: 'A data warehouse: data loaded into a cluster, faster for heavy joins and aggregations. Athena = no cluster, data stays in S3.',
      },
      {
        name: 'Redshift Spectrum',
        serviceId: 'redshift',
        diff: 'Also queries S3 in place, but needs a running Redshift cluster.',
      },
      {
        name: 'Amazon EMR',
        serviceId: 'emr',
        diff: 'Hadoop / Spark clusters you size and run. Athena is just SQL, no cluster.',
      },
    ],
    numbers: [
      { label: 'Pricing', value: 'per TB of data scanned (about $5 per TB)' },
      { label: 'Good file size', value: '128 MB and over' },
    ],
    tips: [
      'Analyze data in S3 with serverless SQL -> Athena.',
      'Analyze VPC Flow Logs, ELB logs or CloudTrail ad hoc -> Athena.',
      'Make Athena faster / cheaper -> Parquet or ORC, compress, partition, bigger files.',
      'SQL across S3 + DynamoDB + RDS + on-prem -> Athena federated query (Lambda connectors).',
      'Dashboards on Athena results -> QuickSight.',
    ],
    diagrams: ['athena-s3-logs', 'athena-federated'],
    links: [
      { to: 's3', kind: 'uses', label: 'queries data' },
      { to: 'glue', kind: 'uses', label: 'Data Catalog' },
      { to: 'lambda', kind: 'uses', label: 'federated connector' },
    ],
  },

  // ---------- Glue ----------
  {
    id: 'glue',
    name: 'AWS Glue',
    icon: 'Arch_AWS-Glue',
    job: 'analytics',
    home: 'region',
    status: 'full',
    notes: 'Athena, Glue & Lake Formation',
    aliases: ['ETL', 'Glue Data Catalog', 'Glue crawler'],
    touches: [
      { scope: 'onprem', why: 'Crawlers and jobs can read on-premises databases over JDBC' },
    ],
    oneLine:
      'Serverless ETL (extract, transform, load): prepare data for analytics. ' +
      'Also holds the Data Catalog, the table list Athena, Redshift Spectrum and EMR use.',
    where:
      'A regional, serverless service. Jobs read from S3, RDS, DynamoDB or JDBC databases and write to S3 or Redshift.',
    builtOn: {
      text:
        'ETL jobs run on serverless Apache Spark (or Ray), on resources AWS runs in its own account. ' +
        'The Data Catalog is a drop-in replacement for the Apache Hive Metastore.',
      parts: [{ name: 'Apache Spark (or Ray)' }, { name: 'Data Catalog (Hive Metastore compatible)' }],
    },
    variants: [
      {
        title: 'Parts of Glue',
        rows: [
          { name: 'ETL jobs', pick: 'Transform and move data, e.g. CSV in S3 -> Parquet in S3, or S3 / RDS -> Redshift' },
          { name: 'Data Catalog', pick: 'Central metadata: databases, tables, columns, types', note: 'Used by Glue jobs, Athena, Redshift Spectrum, EMR' },
          { name: 'Crawlers', pick: 'Scan S3, RDS, DynamoDB or JDBC sources and fill the Data Catalog' },
          { name: 'Job Bookmarks', pick: 'Do not reprocess old data on the next run' },
          { name: 'Glue DataBrew', pick: 'Clean and normalize data with ready-made transforms, no code' },
          { name: 'Glue Studio', pick: 'Build, run and watch ETL jobs in a visual editor' },
          { name: 'Streaming ETL', pick: 'ETL on Kinesis Data Streams, Kafka or MSK as data arrives', note: 'Built on Apache Spark Structured Streaming' },
        ],
      },
    ],
    lookAlikes: [
      {
        name: 'Amazon EMR',
        serviceId: 'emr',
        diff: 'EMR = Hadoop / Spark clusters you size and control. Glue = serverless ETL, no cluster.',
      },
      {
        name: 'AWS Lake Formation',
        serviceId: 'lake-formation',
        diff: 'Built on Glue. Adds data lake setup and central row / column permissions.',
      },
      {
        name: 'Amazon Data Firehose',
        serviceId: 'firehose',
        diff: 'Firehose loads streaming data as it arrives. Glue ETL jobs usually work on stored data.',
      },
    ],
    tips: [
      'Convert CSV to Parquet so Athena is faster -> Glue ETL job.',
      'Auto-start the job on new files -> S3 event -> Lambda (or EventBridge) -> Glue job.',
      'Find schema / build tables over S3 data -> Glue crawler + Data Catalog.',
      'Avoid reprocessing old data -> Job Bookmarks.',
      'Serverless ETL into Redshift -> Glue.',
    ],
    diagrams: ['glue-etl-parquet'],
    links: [
      { to: 's3', kind: 'uses', label: 'reads / writes' },
      { to: 'redshift', kind: 'sends', label: 'loads' },
      { to: 'rds', kind: 'uses', label: 'crawls / extracts' },
    ],
  },

  // ---------- Lake Formation ----------
  {
    id: 'lake-formation',
    name: 'AWS Lake Formation',
    icon: 'Arch_AWS-Lake-Formation',
    job: 'analytics',
    home: 'region',
    status: 'full',
    notes: 'Athena, Glue & Lake Formation',
    aliases: ['data lake'],
    oneLine:
      'Builds a data lake in S3 in days, not months. ' +
      'Gives one place for fine-grained permissions, down to rows and columns.',
    where:
      'A regional layer on top of Glue (crawlers, ETL, Data Catalog). The data itself sits in S3.',
    builtOn: {
      text: 'Engines like Athena ask Lake Formation first. It checks the permissions, then gives them temporary access to the S3 data.',
      parts: [{ name: 'Glue Data Catalog', serviceId: 'glue' }, { name: 'S3', serviceId: 's3' }],
      diagrams: ['lake-formation-lake'],
    },
    variants: [
      {
        title: 'What it gives you',
        rows: [
          { name: 'Blueprints', pick: 'Move data from S3, RDS, on-prem relational or NoSQL databases into the lake' },
          { name: 'Central permissions', pick: 'One place for row-level and column-level access for Athena, Redshift, EMR, QuickSight', note: 'Instead of S3 bucket policies + database users + tool settings' },
          { name: 'ML transforms', pick: 'Find and remove duplicate records' },
        ],
      },
    ],
    lookAlikes: [
      {
        name: 'AWS Glue',
        serviceId: 'glue',
        diff: 'Glue is the engine (catalog, crawlers, ETL). Lake Formation sits on top and adds lake setup and security.',
      },
      {
        name: 'S3 bucket policies / IAM',
        serviceId: 's3',
        diff: 'Work on whole objects or prefixes. Cannot hide rows or columns inside a table.',
      },
    ],
    tips: [
      'Central data lake permissions with row / column security -> Lake Formation.',
      'Set up a data lake quickly from many sources -> Lake Formation blueprints.',
      'Users of Athena, Redshift, EMR all need the same access rules -> Lake Formation.',
    ],
    diagrams: ['lake-formation-lake'],
    links: [
      { to: 'glue', kind: 'uses', label: 'built on' },
      { to: 's3', kind: 'stores', label: 'lake data' },
      { to: 'athena', kind: 'protects', label: 'row / column access' },
    ],
  },

  // ---------- EMR ----------
  {
    id: 'emr',
    name: 'Amazon EMR',
    icon: 'Arch_Amazon-EMR',
    job: 'analytics',
    home: 'subnet-private',
    status: 'full',
    notes: 'Redshift, EMR, OpenSearch & QuickSight',
    aliases: ['Elastic MapReduce', 'Hadoop', 'Spark', 'HBase', 'big data'],
    touches: [
      { scope: 'az', why: 'A cluster is launched in one subnet, so in one AZ' },
    ],
    oneLine:
      'EMR (Elastic MapReduce) runs Hadoop and Spark clusters on EC2 for big data. ' +
      'Comes with Spark, HBase, Presto, Flink set up.',
    where:
      'The cluster is EC2 instances in your VPC subnet (can be hundreds). ' +
      'Supports auto scaling and Spot instances.',
    variants: [
      {
        title: 'Node types',
        rows: [
          { name: 'Master (primary) node', pick: 'Manages the cluster, coordinates, checks health', note: 'Long running. Use On-Demand or Reserved' },
          { name: 'Core node', pick: 'Runs tasks and stores data (HDFS)', note: 'Long running. Use On-Demand or Reserved: losing it loses data' },
          { name: 'Task node', pick: 'Extra compute only, no data', note: 'Optional. Good fit for Spot' },
        ],
      },
      {
        title: 'Purchasing options',
        rows: [
          { name: 'On-Demand', pick: 'Reliable, never taken back', note: 'Predictable, full price' },
          { name: 'Reserved', pick: 'Long-running clusters', note: 'Minimum 1 year, big savings. EMR uses them automatically' },
          { name: 'Spot', pick: 'Task nodes, jobs that can retry', note: 'Cheapest. Can be terminated' },
        ],
      },
      {
        title: 'Cluster lifetime',
        rows: [
          { name: 'Long-running cluster', pick: 'Always-on workloads', note: 'Suits Reserved Instances' },
          { name: 'Transient cluster', pick: 'Run one job, then tear down', note: 'Pay only while the job runs' },
        ],
      },
    ],
    lookAlikes: [
      {
        name: 'AWS Glue',
        serviceId: 'glue',
        diff: 'Serverless Spark ETL, no cluster to size. EMR gives full control of the cluster and tools.',
      },
      {
        name: 'Amazon Athena',
        serviceId: 'athena',
        diff: 'Just serverless SQL on S3. No cluster.',
      },
      {
        name: 'Amazon Redshift',
        serviceId: 'redshift',
        diff: 'A SQL data warehouse. EMR runs Hadoop / Spark frameworks.',
      },
    ],
    numbers: [
      { label: 'Reserved term', value: '1 year minimum' },
      { label: 'Cluster size', value: 'up to hundreds of EC2 instances' },
    ],
    tips: [
      'Hadoop, Spark, HBase, Presto on a cluster -> EMR.',
      'Cut cost -> Spot for task nodes; On-Demand / Reserved for master and core.',
      'Core nodes store data: do not put them on Spot.',
      'Run a job and shut down -> transient cluster.',
    ],
    diagrams: ['emr-cluster'],
    links: [
      { to: 'ec2', kind: 'uses', label: 'cluster nodes' },
      { to: 's3', kind: 'stores', label: 'input / output' },
      { to: 'glue', kind: 'uses', label: 'Data Catalog' },
    ],
  },

  // ---------- OpenSearch ----------
  {
    id: 'opensearch',
    name: 'Amazon OpenSearch Service',
    icon: 'Arch_Amazon-OpenSearch-Service',
    job: 'analytics',
    home: 'region',
    status: 'full',
    notes: 'Redshift, EMR, OpenSearch & QuickSight',
    aliases: ['Elasticsearch', 'Amazon Elasticsearch Service', 'OpenSearch Dashboards', 'Kibana', 'full-text search'],
    touches: [
      { scope: 'vpc', why: 'A domain can be placed in your VPC subnets instead of a public endpoint' },
    ],
    oneLine:
      'Search any field, even partial matches, and run log analytics. ' +
      'Was Amazon Elasticsearch Service.',
    where:
      'A regional managed service. Usually added next to another database, not instead of it.',
    builtOn: {
      text:
        'A domain is an OpenSearch cluster. Each node is an EC2 instance, with EBS volumes for storage. ' +
        'Engine: OpenSearch, or legacy Elasticsearch up to 7.10.',
      parts: [{ name: 'EC2 instances (nodes)', serviceId: 'ec2' }, { name: 'EBS volumes', serviceId: 'ebs' }, { name: 'OpenSearch / Elasticsearch engine' }],
    },
    variants: [
      {
        title: 'Deployment modes',
        rows: [
          { name: 'Managed cluster', pick: 'You choose instances and see them' },
          { name: 'OpenSearch Serverless', pick: 'No cluster sizing; AWS scales it' },
        ],
      },
      {
        title: 'Common ingest patterns',
        rows: [
          { name: 'DynamoDB Stream -> Lambda -> OpenSearch', pick: 'Search DynamoDB items', note: 'Search returns the item ID; then get the full item from DynamoDB' },
          { name: 'CloudWatch Logs subscription filter -> Lambda -> OpenSearch', pick: 'Logs, real time' },
          { name: 'CloudWatch Logs subscription filter -> Firehose -> OpenSearch', pick: 'Logs, near real time' },
          { name: 'Kinesis Data Streams -> Firehose -> OpenSearch', pick: 'Stream, near real time', note: 'Or KDS -> your Lambda -> OpenSearch for real time' },
        ],
      },
    ],
    lookAlikes: [
      {
        name: 'Amazon DynamoDB',
        serviceId: 'dynamodb',
        diff: 'DynamoDB queries only by key or index. OpenSearch searches any field. Use both together.',
      },
      {
        name: 'Amazon Athena',
        serviceId: 'athena',
        diff: 'Ad hoc SQL on S3 files. OpenSearch = indexed search and dashboards.',
      },
    ],
    tips: [
      'Search any field / partial text match -> OpenSearch.',
      'Make DynamoDB searchable -> DynamoDB Streams + Lambda -> OpenSearch.',
      'Own query language; SQL only through a plugin.',
      'Security: Cognito, IAM, encryption at rest and in flight. Visuals: OpenSearch Dashboards.',
    ],
    diagrams: ['opensearch-ddb-search', 'opensearch-logs'],
    links: [
      { to: 'dynamodb', kind: 'uses', label: 'search add-on' },
      { to: 'cognito', kind: 'uses', label: 'Dashboards login' },
    ],
  },

  // ---------- Redshift ----------
  {
    id: 'redshift',
    name: 'Amazon Redshift',
    icon: 'Arch_Amazon-Redshift',
    job: 'analytics',
    home: 'subnet-private',
    status: 'full',
    notes: 'Redshift, EMR, OpenSearch & QuickSight',
    aliases: ['data warehouse', 'OLAP', 'Redshift Serverless'],
    touches: [
      { scope: 'az', why: 'Most clusters live in one AZ; Multi-AZ exists only for some node types (RA3)' },
      { scope: 'region', why: 'Snapshots can be copied to another region for disaster recovery' },
    ],
    oneLine:
      'Data warehouse for analytics (OLAP) on up to petabytes. ' +
      'Based on PostgreSQL, columnar storage, parallel queries.',
    where:
      'A cluster in your VPC subnets. Snapshots are kept in S3 (managed by AWS). ' +
      'Not for app transactions (OLTP): use RDS / Aurora for that.',
    builtOn: {
      text: 'A leader node plans queries; compute nodes run them in parallel. Data sits in Redshift Managed Storage on S3, cached on local SSD. Spectrum reads S3 files without loading them.',
      parts: [{ name: 'Leader node' }, { name: 'Compute nodes (split into slices)' }, { name: 'Redshift Managed Storage on S3', serviceId: 's3' }, { name: 'PostgreSQL roots' }],
      diagrams: ['redshift-load-spectrum'],
    },
    variants: [
      {
        title: 'Deployment',
        rows: [
          { name: 'Provisioned cluster', pick: 'Steady load; you choose node types', note: 'Reserved nodes give a discount' },
          { name: 'Redshift Serverless', pick: 'Spiky or unknown load; no nodes to manage' },
        ],
      },
      {
        title: 'Nodes in a cluster',
        rows: [
          { name: 'Leader node', pick: 'Clients connect here', note: 'Plans the query, sends work out, merges results' },
          { name: 'Compute nodes', pick: 'Do the work', note: 'Run the query in parallel and send results to the leader' },
        ],
      },
      {
        title: 'Loading and querying data',
        rows: [
          { name: 'Firehose', pick: 'Streaming data', note: 'Lands in S3, then an automatic COPY into Redshift' },
          { name: 'S3 COPY command', pick: 'Bulk load from S3', note: 'Uses an IAM role. Goes over the internet path unless Enhanced VPC Routing is on' },
          { name: 'Enhanced VPC Routing', pick: 'COPY / UNLOAD traffic must stay in your VPC' },
          { name: 'JDBC driver', pick: 'Apps (e.g. on EC2) insert data', note: 'Write in large batches, not row by row' },
          {
            name: 'Redshift Spectrum',
            pick: 'Query data in S3 without loading it',
            note: 'Needs an existing cluster. Query fans out to thousands of Spectrum nodes, results come back to the cluster',
          },
        ],
      },
      {
        title: 'Snapshots and DR',
        rows: [
          { name: 'Automated snapshot', pick: 'Default backup', note: 'About every 8 hours or every 5 GB per node of change. Default retention 1 day, settable' },
          { name: 'Manual snapshot', pick: 'Keep a backup until you delete it' },
          { name: 'Cross-region snapshot copy', pick: 'Disaster recovery in another region', note: 'Automated or manual snapshots copied automatically' },
        ],
      },
    ],
    lookAlikes: [
      {
        name: 'Amazon Athena',
        serviceId: 'athena',
        diff: 'Serverless SQL on S3, pay per scan. Redshift is faster for joins and aggregations but needs a cluster (or Serverless).',
      },
      {
        name: 'Amazon RDS / Aurora',
        serviceId: 'rds',
        diff: 'OLTP: many small app transactions. Redshift = OLAP: big analytics queries.',
      },
      {
        name: 'Amazon EMR',
        serviceId: 'emr',
        diff: 'Hadoop / Spark clusters. Redshift is a SQL data warehouse.',
      },
    ],
    numbers: [
      { label: 'Scale', value: 'petabytes' },
      { label: 'Automated snapshot', value: 'about every 8 h or 5 GB per node of change' },
      { label: 'Default snapshot retention', value: '1 day' },
      { label: 'RA3 snapshot retention', value: '1 to 35 days' },
      { label: 'Spectrum', value: 'thousands of nodes read S3' },
    ],
    tips: [
      'Data warehouse / OLAP / BI on petabytes -> Redshift.',
      'Query S3 with Redshift power, without loading -> Redshift Spectrum.',
      'DR for Redshift in another region -> automatic cross-region snapshot copy.',
      'Snapshots restore into a new cluster.',
      'COPY traffic must not leave the VPC -> Enhanced VPC Routing.',
      'Dashboards on Redshift -> QuickSight.',
    ],
    diagrams: ['redshift-load-spectrum', 'redshift-dr-snapshot'],
    links: [
      { to: 's3', kind: 'uses', label: 'COPY, Spectrum' },
      { to: 'glue', kind: 'uses', label: 'Spectrum catalog' },
      { to: 'athena', kind: 'alternative', label: 'SQL on S3' },
    ],
  },

  // ---------- QuickSight ----------
  {
    id: 'quicksight',
    name: 'Amazon QuickSight',
    icon: 'Arch_Amazon-Quick',
    job: 'analytics',
    home: 'region',
    status: 'full',
    notes: 'Redshift, EMR, OpenSearch & QuickSight',
    aliases: ['Amazon Quick', 'Amazon Quick Suite', 'Quick Sight', 'BI', 'dashboards', 'SPICE'],
    touches: [
      { scope: 'vpc', why: 'A VPC connection lets it reach private RDS / Redshift' },
    ],
    oneLine:
      'Serverless business intelligence (BI): interactive dashboards and reports. ' +
      'Can be embedded in websites. Pay per session.',
    where:
      'A regional, serverless service. Its users and groups live inside QuickSight, not in IAM. ' +
      'IAM is only for admin. Now part of "Amazon Quick" (Quick Suite).',
    builtOn: {
      text:
        'Imported data goes into SPICE, its own in-memory engine. ' +
        'Dashboards then read SPICE, not your source, so they are fast and the source is not queried again until refresh.',
      parts: [{ name: 'SPICE (in-memory engine)' }],
    },
    variants: [
      {
        title: 'Data access',
        rows: [
          { name: 'SPICE', pick: 'Fast in-memory engine', note: 'Only for data imported into QuickSight, not live connections' },
          { name: 'Direct query', pick: 'Live data from the source', note: 'RDS, Aurora, Redshift, Athena, S3, OpenSearch, Timestream, Salesforce, Jira, JDBC' },
        ],
      },
      {
        title: 'Editions (as in the course)',
        rows: [
          { name: 'Standard', pick: 'Basic dashboards', note: 'Users only' },
          { name: 'Enterprise', pick: 'Groups and column-level security (CLS)', note: 'The edition split may have changed with the Amazon Quick rename' },
        ],
      },
      {
        title: 'Analysis vs dashboard',
        rows: [
          { name: 'Analysis', pick: 'Where you build and explore' },
          { name: 'Dashboard', pick: 'Share with users / groups', note: 'Read-only snapshot of an analysis. Keeps filters, parameters, controls, sort' },
        ],
      },
    ],
    lookAlikes: [
      {
        name: 'OpenSearch Dashboards',
        serviceId: 'opensearch',
        diff: 'Visuals for data in OpenSearch (logs, search). QuickSight = business BI over many sources.',
      },
      {
        name: 'Amazon Managed Grafana',
        serviceId: 'grafana',
        diff: 'Ops dashboards for metrics, logs and traces. QuickSight = business reports.',
      },
    ],
    numbers: [
      { label: 'Pricing', value: 'per session' },
    ],
    tips: [
      'Dashboards / BI / visualize data -> QuickSight.',
      'The newer exam guide calls it "Amazon Quick". Same thing: QuickSight BI.',
      'Exam pairs: QuickSight + Athena, QuickSight + Redshift.',
      'Fast in-memory speed -> SPICE (only for imported data).',
      'Hide some columns from some users -> column-level security (Enterprise).',
      'QuickSight users and groups are not IAM users.',
    ],
    diagrams: ['quicksight-dashboards'],
    links: [
      { to: 'athena', kind: 'uses', label: 'data source' },
      { to: 'redshift', kind: 'uses', label: 'data source' },
      { to: 'rds', kind: 'uses', label: 'data source' },
    ],
  },

  // ---------- Grey: Data Exchange ----------
  {
    id: 'data-exchange',
    name: 'AWS Data Exchange',
    icon: 'Arch_AWS-Data-Exchange',
    job: 'analytics',
    home: 'region',
    status: 'grey',
    oneLine: 'Find, subscribe to and use third-party data sets in AWS (finance, weather, health and more).',
    where: 'A regional service. Subscribed data lands in your S3 bucket, or comes through APIs or Redshift data shares.',
    tips: [
      'Buy or subscribe to third-party data -> AWS Data Exchange.',
      'Data from providers delivered straight into S3 -> Data Exchange.',
    ],
    links: [
      { to: 's3', kind: 'sends', label: 'delivers data' },
    ],
  },

  // ---------- Grey: Data Pipeline ----------
  {
    id: 'data-pipeline',
    name: 'AWS Data Pipeline',
    icon: 'Arch_AWS-Glue',
    job: 'analytics',
    home: 'region',
    status: 'grey',
    oneLine: 'Old service to move and process data between AWS storage and compute on a schedule.',
    where: 'A regional service in maintenance mode: closed to new customers. AWS points to Glue, Step Functions or Managed Workflows for Apache Airflow instead.',
    tips: [
      'Seen in older questions as "schedule data movement between S3, RDS, DynamoDB, EMR".',
      'For new designs prefer Glue (ETL) or Step Functions (orchestration).',
    ],
    links: [
      { to: 'glue', kind: 'alternative', label: 'use instead' },
      { to: 'step-functions', kind: 'alternative', label: 'use instead' },
    ],
  },

  // ---------- Grey: Kinesis Video Streams ----------
  {
    id: 'kinesis-video',
    name: 'Amazon Kinesis Video Streams',
    icon: 'Arch_Amazon-Kinesis-Video-Streams',
    job: 'analytics',
    home: 'region',
    status: 'grey',
    aliases: ['KVS', 'video stream'],
    touches: [
      { scope: 'onprem', why: 'Cameras and devices on your side send video into the stream' },
    ],
    oneLine: 'Securely stream video and audio from devices (e.g. cameras) to AWS, store it, and analyze it.',
    where: 'A regional service. Stores video durably for the retention you set, for playback and analytics.',
    tips: [
      'Stream camera video into AWS for analysis -> Kinesis Video Streams.',
      'Face / object detection on live video -> Kinesis Video Streams + Rekognition Video.',
      'Data records (clicks, logs) are Kinesis Data Streams, not Video Streams.',
    ],
    links: [
      { to: 'rekognition', kind: 'sends', label: 'video analysis' },
    ],
  },
];
