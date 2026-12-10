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
      { scope: 'onprem', why: 'The Kinesis Agent runs on your own servers. The Kinesis Agent can send logs and metrics into a stream.' },
    ],
    oneLine:
      'Kinesis Data Streams collects and stores streaming data in real time, such as clicks, IoT readings and logs. ' +
      'The data stays in the stream for days, so many apps can read the same data and replay it.',
    where:
      'Kinesis Data Streams is a regional service: you create a stream in one region. ' +
      'Stream capacity comes in shards (units of capacity). ' +
      'Records with the same partition key always go to the same shard, so records with the same key stay in order.',
    variants: [
      {
        title: 'Capacity modes',
        rows: [
          {
            name: 'Provisioned',
            pick: 'Traffic is known and steady, and you want to control cost',
            note: 'You pick the number of shards and scale by hand (split or merge shards). Each shard takes writes of 1 MB/s or 1,000 records/s, and reads of 2 MB/s. Billed per shard per hour',
          },
          {
            name: 'On-demand',
            pick: 'Traffic is unknown or spiky, and you want no capacity planning',
            note: 'No shards to manage. Capacity starts at 4 MB/s write and 8 MB/s read. Capacity scales based on the peak traffic of the past 30 days. Billed per stream per hour, plus data in and out',
          },
        ],
      },
      {
        title: 'Consumption modes (how consumers read)',
        rows: [
          {
            name: 'Shared (standard) fan-out',
            pick: 'Few consumer apps; cost matters more than speed',
            note: 'Consumers pull data. Each shard gives 2 MB/s, shared by all consumers',
          },
          {
            name: 'Enhanced fan-out',
            short: 'EFO',
            pick: 'Many consumer apps read one stream, and each app needs full speed',
            note: 'Kinesis pushes data to each consumer. Each consumer gets its own 2 MB/s per shard. Costs extra',
          },
        ],
      },
      {
        title: 'Producers and consumers',
        rows: [
          { name: 'AWS SDK', pick: 'Your app writes records directly' },
          { name: 'Kinesis Producer Library', short: 'KPL', pick: 'High-throughput producer app', note: 'Batches records and retries for you' },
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
        diff: 'Firehose only loads data into S3, Redshift, OpenSearch and others. Firehose is near real-time, with no storage, no replay and no code. KDS is real-time, stores data up to 365 days, allows replay, and you write your own consumers.',
      },
      {
        name: 'Amazon MSK',
        serviceId: 'msk',
        diff: 'Managed Apache Kafka. MSK uses topics and partitions instead of shards. Pick MSK when the question says Kafka.',
      },
      {
        name: 'Amazon SQS',
        serviceId: 'sqs',
        diff: 'A queue: a message goes to one consumer and is deleted once processed. KDS keeps data, so many consumers can read and replay the same data.',
      },
      {
        name: 'Kinesis Video Streams',
        serviceId: 'kinesis-video',
        diff: 'Same Kinesis family, but for video and audio from cameras, not data records.',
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
      'If the question says real-time + replay + custom consumers, pick Kinesis Data Streams.',
      'If records must stay in order per user or device, use that user or device ID as the partition key.',
      'If many apps read the same stream and get throttled, pick enhanced fan-out (because each consumer gets its own 2 MB/s per shard).',
      'If traffic is unknown or spiky and you want no shard planning, pick on-demand mode.',
      'Sizing: if you need 10 MB/s or 10,000 records/s of writes, you need 10 shards (because each shard takes 1 MB/s or 1,000 records/s).',
      'You cannot delete data from a stream. Records only expire.',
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
      'Firehose is serverless, scales by itself and needs no code.',
    where:
      'Firehose is a regional, fully managed service. You create a "delivery stream"; there are no shards or servers to manage. ' +
      'You pay only for the data that goes through the delivery stream.',
    builtOn: {
      text:
        'Firehose holds records in a buffer until the buffer hits a size or time limit. Then Firehose writes the records as one batch. ' +
        'To load Redshift, Firehose first writes the batch to your S3 bucket, then runs a Redshift COPY command. ' +
        'Firehose can also read from an existing Kinesis data stream.',
      parts: [{ name: 'Buffer (size or time)' }, { name: 'Lambda (optional transform)', serviceId: 'lambda' }, { name: 'S3 (staging for Redshift)', serviceId: 's3' }, { name: 'Redshift COPY', serviceId: 'redshift' }, { name: 'Kinesis Data Streams (optional source)', serviceId: 'kinesis-data-streams' }],
      diagrams: ['built-firehose-buffer'],
    },
    variants: [
      {
        title: 'Sources',
        rows: [
          { name: 'Direct PUT', pick: 'Your app (SDK) or the Kinesis Agent sends records straight in' },
          { name: 'Kinesis Data Streams', pick: 'You already collect data with KDS and want to land that data in S3 / Redshift' },
          { name: 'Amazon MSK', pick: 'Land Kafka topic data in a destination' },
          { name: 'AWS services', pick: 'CloudWatch Logs, EventBridge, AWS IoT, SNS send into Firehose' },
        ],
      },
      {
        title: 'Destinations',
        rows: [
          { name: 'Amazon S3', pick: 'Data lake, archive, query later with Athena', note: 'Most common. Learn S3, Redshift, OpenSearch for the exam' },
          { name: 'Amazon Redshift', pick: 'Load a data warehouse', note: 'Firehose writes to S3 first, then runs a COPY into Redshift' },
          { name: 'Amazon OpenSearch Service', pick: 'Search and log analytics' },
          { name: 'Partners: Splunk, Datadog, New Relic, MongoDB', pick: 'Send to a third-party tool' },
          { name: 'Custom HTTP endpoint', pick: 'Your own API' },
        ],
      },
      {
        title: 'Processing on the way',
        rows: [
          { name: 'Lambda transform', pick: 'Change records in flight: CSV to JSON, filter, decompress' },
          { name: 'Format conversion', pick: 'Store as Parquet or ORC for faster, cheaper Athena queries' },
          { name: 'Compression', pick: 'Smaller files in S3', note: 'gzip, Snappy, Zip, Hadoop-compatible Snappy' },
          { name: 'Backup to S3', pick: 'Keep all records, or only failed records, in a bucket' },
          { name: 'Buffer', pick: 'Batch records before writing', note: 'Firehose writes the buffer out when a size OR a time limit is hit. The buffer is why Firehose is "near real-time"' },
        ],
      },
    ],
    lookAlikes: [
      {
        name: 'Kinesis Data Streams',
        serviceId: 'kinesis-data-streams',
        diff: 'KDS is real-time collection, with shards or on-demand mode. KDS stores data up to 365 days, allows replay, and you write the consumers. Firehose is near real-time loading with auto scaling, but no storage and no replay.',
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
      'If the question says near real-time + load into S3 / Redshift / OpenSearch + no code, pick Firehose.',
      'If the question needs real-time (milliseconds) or replay, do not pick Firehose. Pick Kinesis Data Streams (because Firehose buffers records and has no storage or replay).',
      'If the question says convert to Parquet / ORC on the way into S3, pick Firehose format conversion.',
      'Firehose to Redshift goes through S3 first, then a COPY command.',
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
      'Managed Service for Apache Flink runs Apache Flink apps (Java, Scala, SQL) that process data streams in real time. ' +
      'AWS runs the cluster, the scaling and the checkpoints.',
    where:
      'A regional, managed service: you upload the app, and AWS provides the compute. ' +
      'The old name was "Kinesis Data Analytics for Apache Flink".',
    variants: [
      {
        title: 'Ways to build an app',
        rows: [
          { name: 'Streaming application', pick: 'Production stream processing', note: 'Pick a Flink runtime version, upload your app, and watch the app on the Flink dashboard' },
          { name: 'Studio notebooks', pick: 'Try queries on a stream interactively' },
          {
            name: 'SQL applications (legacy)',
            pick: 'Old Kinesis Data Analytics for SQL; do not choose SQL applications for new work',
            note: 'SQL applications were the only option that could read from Firehose. AWS has retired SQL applications',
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
        diff: 'Glue streaming ETL runs Spark Structured Streaming jobs for ETL from Kinesis or Kafka. Flink is for general stream processing apps.',
      },
      {
        name: 'Amazon Data Firehose',
        serviceId: 'firehose',
        diff: 'Firehose only loads data. Flink computes on the data (windows, aggregates). Flink cannot read from Firehose.',
      },
      {
        name: 'Amazon EMR',
        serviceId: 'emr',
        diff: 'EMR can also run Flink, but you manage the EMR cluster.',
      },
    ],
    tips: [
      'If the question says real-time analytics on a Kinesis stream or Kafka topic, pick Managed Service for Apache Flink.',
      'Trap: Flink reads Kinesis Data Streams and MSK, not Firehose.',
      'If a question uses the old name "Kinesis Data Analytics", the question means this service.',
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
      { scope: 'az', why: 'MSK spreads the Kafka brokers across up to 3 AZs for high availability.' },
    ],
    oneLine:
      'Fully managed Apache Kafka. AWS creates and fixes the Kafka brokers (the Kafka servers); you write the producers and consumers.',
    where:
      'The MSK cluster runs inside your VPC subnets, across up to 3 AZs. ' +
      'Data is kept on EBS volumes for as long as you pay for the storage.',
    builtOn: {
      text:
        'MSK runs real Apache Kafka. MSK puts brokers in the subnets you choose, one broker per AZ. Each broker keeps its data on EBS. ' +
        'Cluster metadata is kept by KRaft controllers (or Apache ZooKeeper nodes). MSK runs the controllers for you.',
      parts: [{ name: 'Apache Kafka brokers' }, { name: 'KRaft controllers / ZooKeeper nodes' }, { name: 'VPC subnets', serviceId: 'vpc' }, { name: 'EBS volumes (broker storage)', serviceId: 'ebs' }],
      diagrams: ['built-msk-brokers'],
    },
    variants: [
      {
        title: 'Cluster types',
        rows: [
          {
            name: 'MSK provisioned',
            pick: 'Full control of brokers and Kafka settings',
            note: 'MSK manages broker nodes and ZooKeeper or KRaft controllers (KRaft means Kafka without ZooKeeper; no extra cost)',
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
        diff: 'KDS: shards (you can split or merge shards), TLS only, retention up to 1 year. MSK: topics with partitions (you can add partitions, never remove them), PLAINTEXT or TLS, data kept as long as you like.',
      },
      {
        name: 'Amazon MQ',
        serviceId: 'mq',
        diff: 'Amazon MQ is a message broker for ActiveMQ / RabbitMQ (JMS, AMQP, MQTT). Amazon MQ is not for Kafka streams.',
      },
    ],
    numbers: [
      { label: 'AZs', value: 'up to 3' },
      { label: 'Message size', value: '1 MB default, configurable higher (e.g. 10 MB)' },
      { label: 'Retention', value: 'unlimited (you pay for EBS storage)' },
    ],
    tips: [
      'If the question says Apache Kafka, pick MSK.',
      'If messages are bigger than 10 MiB (the Kinesis record limit) or retention must be over 1 year, pick MSK over Kinesis.',
      'You can add partitions to a topic, but never remove partitions.',
      'Encryption: at rest with KMS; in flight with TLS (or PLAINTEXT if you allow PLAINTEXT).',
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
      { scope: 'onprem', why: 'Federated query can reach on-premises databases through a Lambda connector.' },
    ],
    oneLine:
      'Athena runs serverless SQL on files in S3, without loading the files anywhere. ' +
      'You pay per TB of data scanned.',
    where:
      'Athena is a regional service with nothing to run. Table definitions live in the Glue Data Catalog. ' +
      'Athena writes query results to an S3 location you set.',
    builtOn: {
      text:
        'The Athena SQL engine is based on open-source Trino and Presto; Apache Spark is an option. ' +
        'Federated query connectors (which let Athena read sources outside S3) often run as Lambda functions.',
      parts: [{ name: 'Trino / Presto SQL engine' }, { name: 'Apache Spark (option)' }, { name: 'Glue Data Catalog', serviceId: 'glue' }, { name: 'S3 (data + results)', serviceId: 's3' }, { name: 'Lambda connectors', serviceId: 'lambda' }],
      diagrams: ['built-athena-engine'],
    },
    variants: [
      {
        title: 'Performance and cost tips (scan less)',
        rows: [
          { name: 'Columnar format (Parquet / ORC)', pick: 'Biggest win: Athena reads only the needed columns', note: 'Convert CSV to Parquet with a Glue ETL job or Firehose' },
          { name: 'Compress data', pick: 'Smaller files, less to read' },
          { name: 'Partition data', pick: 'Queries filter by date / region etc.', note: 'S3 folders like /year=1991/month=1/day=1/. Athena scans only the matching folders' },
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
            note: 'Each source needs a data source connector, which is a Lambda function. A federated query can join across sources and save results to S3',
          },
        ],
      },
    ],
    lookAlikes: [
      {
        name: 'Amazon Redshift',
        serviceId: 'redshift',
        diff: 'A data warehouse: data is loaded into a cluster, and Redshift is faster for heavy joins and aggregations. Athena needs no cluster, and data stays in S3.',
      },
      {
        name: 'Redshift Spectrum',
        serviceId: 'redshift',
        diff: 'Spectrum also queries S3 in place, but Spectrum needs a running Redshift cluster.',
      },
      {
        name: 'Amazon EMR',
        serviceId: 'emr',
        diff: 'EMR gives Hadoop / Spark clusters you size and run. Athena is just SQL, with no cluster.',
      },
    ],
    numbers: [
      { label: 'Pricing', value: 'per TB of data scanned (about $5 per TB)' },
      { label: 'Good file size', value: '128 MB and over' },
    ],
    tips: [
      'If the question says analyze data in S3 with serverless SQL, pick Athena.',
      'If the question says analyze VPC Flow Logs, ELB logs or CloudTrail ad hoc, pick Athena.',
      'To make Athena faster or cheaper, use Parquet or ORC, compress, partition, and use bigger files (because Athena charges per TB scanned).',
      'If the question says SQL across S3 + DynamoDB + RDS + on-prem, pick Athena federated query (Lambda connectors).',
      'If the question says dashboards on Athena results, pick QuickSight.',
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
      { scope: 'onprem', why: 'Glue crawlers and Glue jobs can read on-premises databases over JDBC.' },
    ],
    oneLine:
      'Glue is serverless ETL (extract, transform, load) that prepares data for analytics. ' +
      'Glue also holds the Data Catalog, the table list that Athena, Redshift Spectrum and EMR use.',
    where:
      'Glue is a regional, serverless service. Glue jobs read from S3, RDS, DynamoDB or JDBC databases, and write to S3 or Redshift.',
    builtOn: {
      text:
        'Each ETL job run starts a short-lived Apache Spark cluster (or Ray). The cluster is sized in DPUs (data processing units). AWS runs the cluster and removes it after the job. ' +
        'The Data Catalog holds only table metadata. The Data Catalog works like an Apache Hive metastore, so Athena, Redshift Spectrum and EMR share the same catalog.',
      parts: [{ name: 'Apache Spark (or Ray)' }, { name: 'Workers (1 DPU = 4 vCPU + 16 GB)' }, { name: 'S3 (script, source, target)', serviceId: 's3' }, { name: 'CloudWatch Logs', serviceId: 'cloudwatch' }, { name: 'Data Catalog (Hive Metastore compatible)' }],
      diagrams: ['built-glue-spark-job', 'built-glue-data-catalog'],
    },
    variants: [
      {
        title: 'Parts of Glue',
        rows: [
          { name: 'ETL jobs', pick: 'Transform and move data, e.g. CSV in S3 to Parquet in S3, or S3 / RDS to Redshift' },
          { name: 'Data Catalog', pick: 'Central metadata: databases, tables, columns, types', note: 'Used by Glue jobs, Athena, Redshift Spectrum, EMR' },
          { name: 'Crawlers', pick: 'Scan S3, RDS, DynamoDB or JDBC sources and fill the Data Catalog' },
          { name: 'Job Bookmarks', pick: 'Remember processed data, so the next run does not reprocess old data' },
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
        diff: 'EMR gives Hadoop / Spark clusters you size and control. Glue is serverless ETL, with no cluster.',
      },
      {
        name: 'AWS Lake Formation',
        serviceId: 'lake-formation',
        diff: 'Lake Formation is built on Glue. Lake Formation adds data lake setup and central row / column permissions.',
      },
      {
        name: 'Amazon Data Firehose',
        serviceId: 'firehose',
        diff: 'Firehose loads streaming data as it arrives. Glue ETL jobs usually work on stored data.',
      },
    ],
    tips: [
      'If the question says convert CSV to Parquet so Athena is faster, pick a Glue ETL job.',
      'If the Glue job must start by itself on new files, use an S3 event that triggers Lambda, and Lambda starts the Glue job. EventBridge can start a Glue workflow, not a single Glue job directly.',
      'If the question says find the schema or build tables over S3 data, pick a Glue crawler + Data Catalog.',
      'If the question says avoid reprocessing old data, pick Job Bookmarks.',
      'If the question says serverless ETL into Redshift, pick Glue.',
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
      'Lake Formation builds a data lake in S3 in days, not months. ' +
      'Lake Formation gives one place for fine-grained permissions, down to rows and columns.',
    where:
      'Lake Formation is a regional layer on top of Glue (crawlers, ETL, Data Catalog). The data itself sits in S3.',
    builtOn: {
      text:
        'Engines like Athena ask Lake Formation first. ' +
        'Lake Formation checks the permissions, then gives the engine temporary access to the S3 data.',
      parts: [{ name: 'Glue Data Catalog', serviceId: 'glue' }, { name: 'S3', serviceId: 's3' }],
      diagrams: ['built-lake-formation-vending'],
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
        diff: 'Glue is the engine (catalog, crawlers, ETL). Lake Formation sits on top of Glue and adds lake setup and security.',
      },
      {
        name: 'S3 bucket policies / IAM',
        serviceId: 's3',
        diff: 'Bucket policies and IAM work on whole objects or prefixes. Bucket policies and IAM cannot hide rows or columns inside a table.',
      },
    ],
    tips: [
      'If the question says central data lake permissions with row / column security, pick Lake Formation.',
      'If the question says set up a data lake quickly from many sources, pick Lake Formation blueprints.',
      'If users of Athena, Redshift and EMR all need the same access rules, pick Lake Formation.',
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
      { scope: 'az', why: 'An EMR cluster is launched in one subnet, so the whole cluster sits in one AZ.' },
    ],
    oneLine:
      'EMR (Elastic MapReduce) runs Hadoop and Spark clusters on EC2 for big data. ' +
      'EMR comes with Spark, HBase, Presto and Flink already set up.',
    where:
      'An EMR cluster is a group of EC2 instances in your VPC subnet (there can be hundreds). ' +
      'EMR supports auto scaling and Spot instances.',
    variants: [
      {
        title: 'Node types',
        rows: [
          { name: 'Master (primary) node', pick: 'Manages the cluster, coordinates, checks health', note: 'Long running. Use On-Demand or Reserved' },
          { name: 'Core node', pick: 'Runs tasks and stores data (HDFS)', note: 'Long running. Use On-Demand or Reserved, because losing a core node loses data' },
          { name: 'Task node', pick: 'Extra compute only, no data', note: 'Optional. Good fit for Spot' },
        ],
      },
      {
        title: 'Purchasing options',
        rows: [
          { name: 'On-Demand', pick: 'Reliable, never taken back', note: 'Predictable, full price' },
          { name: 'Reserved', pick: 'Long-running clusters', note: 'Minimum 1 year, big savings. EMR uses your Reserved Instances automatically' },
          { name: 'Spot', pick: 'Task nodes, jobs that can retry', note: 'Cheapest. Spot instances can be terminated' },
        ],
      },
      {
        title: 'Cluster lifetime',
        rows: [
          { name: 'Long-running cluster', pick: 'Always-on workloads', note: 'Suits Reserved Instances' },
          { name: 'Transient cluster', pick: 'Run one job, then tear down the cluster', note: 'Pay only while the job runs' },
        ],
      },
    ],
    lookAlikes: [
      {
        name: 'AWS Glue',
        serviceId: 'glue',
        diff: 'Glue is serverless Spark ETL, with no cluster to size. EMR gives full control of the cluster and tools.',
      },
      {
        name: 'Amazon Athena',
        serviceId: 'athena',
        diff: 'Athena is just serverless SQL on S3, with no cluster.',
      },
      {
        name: 'Amazon Redshift',
        serviceId: 'redshift',
        diff: 'Redshift is a SQL data warehouse. EMR runs Hadoop / Spark frameworks.',
      },
    ],
    numbers: [
      { label: 'Reserved term', value: '1 year minimum' },
      { label: 'Cluster size', value: 'up to hundreds of EC2 instances' },
    ],
    tips: [
      'If the question says Hadoop, Spark, HBase or Presto on a cluster, pick EMR.',
      'To cut cost, use Spot for task nodes, and On-Demand / Reserved for master and core nodes.',
      'Core nodes store data, so do not put core nodes on Spot.',
      'If the question says run a job and then shut down, pick a transient cluster.',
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
      { scope: 'vpc', why: 'A domain (an OpenSearch cluster) can be placed in your VPC subnets, instead of using a public endpoint.' },
    ],
    oneLine:
      'OpenSearch searches any field, even partial matches, and runs log analytics. ' +
      'OpenSearch Service was called Amazon Elasticsearch Service.',
    where:
      'A regional managed service. OpenSearch is usually added next to another database, not instead of that database.',
    builtOn: {
      text:
        'A domain is an OpenSearch cluster. Each node is an EC2 instance, with EBS volumes for storage. ' +
        'Each index is split into shards (pieces) spread over the nodes. The engine is OpenSearch, or legacy Elasticsearch up to version 7.10.',
      parts: [{ name: 'EC2 instances (nodes)', serviceId: 'ec2' }, { name: 'EBS volumes', serviceId: 'ebs' }, { name: 'OpenSearch / Elasticsearch engine' }],
      diagrams: ['built-opensearch-domain'],
    },
    variants: [
      {
        title: 'Deployment modes',
        rows: [
          { name: 'Managed cluster', pick: 'You choose instances and see the instances' },
          { name: 'OpenSearch Serverless', pick: 'No cluster sizing; AWS scales the capacity' },
        ],
      },
      {
        title: 'Common ingest patterns',
        rows: [
          { name: 'DynamoDB Stream -> Lambda -> OpenSearch', pick: 'Search DynamoDB items', note: 'Search returns the item ID; then the app gets the full item from DynamoDB' },
          { name: 'CloudWatch Logs subscription filter -> Lambda -> OpenSearch', pick: 'Logs, real time' },
          { name: 'CloudWatch Logs subscription filter -> Firehose -> OpenSearch', pick: 'Logs, near real time' },
          { name: 'Kinesis Data Streams -> Firehose -> OpenSearch', pick: 'Stream, near real time', note: 'For real time, use KDS, then your own Lambda, then OpenSearch instead' },
        ],
      },
    ],
    lookAlikes: [
      {
        name: 'Amazon DynamoDB',
        serviceId: 'dynamodb',
        diff: 'DynamoDB queries only by key or index. OpenSearch searches any field. Use DynamoDB and OpenSearch together.',
      },
      {
        name: 'Amazon Athena',
        serviceId: 'athena',
        diff: 'Athena runs ad hoc SQL on S3 files. OpenSearch gives indexed search and dashboards.',
      },
    ],
    tips: [
      'If the question says search any field or partial text match, pick OpenSearch.',
      'To make DynamoDB searchable, use DynamoDB Streams, then Lambda, then OpenSearch.',
      'OpenSearch has its own query language. SQL works only through a plugin.',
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
      { scope: 'az', why: 'Most Redshift clusters live in one AZ. Multi-AZ exists only for some node types (RA3).' },
      { scope: 'region', why: 'Redshift snapshots can be copied to another region for disaster recovery.' },
    ],
    oneLine:
      'Redshift is a data warehouse for analytics (OLAP, big analytics queries) on up to petabytes of data. ' +
      'Redshift is based on PostgreSQL, with columnar storage and parallel queries.',
    where:
      'A Redshift cluster runs in your VPC subnets. Snapshots are kept in S3 (managed by AWS). ' +
      'Redshift is not for app transactions (OLTP): use RDS / Aurora for app transactions.',
    builtOn: {
      text:
        'A leader node plans queries, and compute nodes run the queries in parallel. ' +
        'Data sits in Redshift Managed Storage on S3, and is cached on local SSD. ' +
        'Redshift Spectrum reads S3 files without loading the files into Redshift.',
      parts: [{ name: 'Leader node' }, { name: 'Compute nodes (split into slices)' }, { name: 'Redshift Managed Storage on S3', serviceId: 's3' }, { name: 'PostgreSQL roots' }],
      diagrams: ['built-redshift-nodes'],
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
          { name: 'Compute nodes', pick: 'Do the work', note: 'Run the query in parallel and send results to the leader node' },
        ],
      },
      {
        title: 'Loading and querying data',
        rows: [
          { name: 'Firehose', pick: 'Streaming data', note: 'Data lands in S3, then an automatic COPY loads the data into Redshift' },
          { name: 'S3 COPY command', pick: 'Bulk load from S3', note: 'Uses an IAM role. COPY traffic goes over the internet path, unless Enhanced VPC Routing is on' },
          { name: 'Enhanced VPC Routing', pick: 'COPY / UNLOAD traffic must stay in your VPC' },
          { name: 'JDBC driver', pick: 'Apps (e.g. on EC2) insert data', note: 'Write in large batches, not row by row' },
          {
            name: 'Redshift Spectrum',
            pick: 'Query data in S3 without loading the data',
            note: 'Needs an existing cluster. The query fans out to thousands of Spectrum nodes, and results come back to the cluster',
          },
        ],
      },
      {
        title: 'Snapshots and DR',
        rows: [
          { name: 'Automated snapshot', pick: 'Default backup', note: 'About every 8 hours or every 5 GB per node of change. Default retention 1 day, settable' },
          { name: 'Manual snapshot', pick: 'Keep a backup until you delete the snapshot' },
          { name: 'Cross-region snapshot copy', pick: 'Disaster recovery in another region', note: 'Automated or manual snapshots are copied to the other region automatically' },
        ],
      },
    ],
    lookAlikes: [
      {
        name: 'Amazon Athena',
        serviceId: 'athena',
        diff: 'Athena is serverless SQL on S3, and you pay per scan. Redshift is faster for joins and aggregations, but Redshift needs a cluster (or Serverless).',
      },
      {
        name: 'Amazon RDS / Aurora',
        serviceId: 'rds',
        diff: 'RDS / Aurora is OLTP: many small app transactions. Redshift is OLAP: big analytics queries.',
      },
      {
        name: 'Amazon EMR',
        serviceId: 'emr',
        diff: 'EMR runs Hadoop / Spark clusters. Redshift is a SQL data warehouse.',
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
      'If the question says data warehouse, OLAP or BI on petabytes, pick Redshift.',
      'If the question says query S3 with Redshift power without loading the data, pick Redshift Spectrum.',
      'If the question says DR for Redshift in another region, pick automatic cross-region snapshot copy.',
      'Redshift snapshots restore into a new cluster.',
      'If COPY traffic must not leave the VPC, pick Enhanced VPC Routing.',
      'If the question says dashboards on Redshift, pick QuickSight.',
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
      { scope: 'vpc', why: 'A VPC connection lets QuickSight reach private RDS / Redshift.' },
    ],
    oneLine:
      'QuickSight is serverless business intelligence (BI): interactive dashboards and reports. ' +
      'QuickSight dashboards can be embedded in websites. You pay per session.',
    where:
      'A regional, serverless service. QuickSight users and groups live inside QuickSight, not in IAM. ' +
      'IAM is only for admin. QuickSight is now part of "Amazon Quick" (Quick Suite).',
    builtOn: {
      text:
        'Imported data goes into SPICE, the QuickSight in-memory engine. ' +
        'Dashboards then read SPICE, not your source. So dashboards are fast, and the source is not queried again until the next refresh.',
      parts: [{ name: 'SPICE (in-memory engine)' }],
      diagrams: ['built-quicksight-spice'],
    },
    variants: [
      {
        title: 'Data access',
        rows: [
          { name: 'SPICE', pick: 'Fast in-memory engine', note: 'Only for data imported into QuickSight, not for live connections' },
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
          { name: 'Dashboard', pick: 'Share with users / groups', note: 'A read-only snapshot of an analysis. The dashboard keeps filters, parameters, controls and sort' },
        ],
      },
    ],
    lookAlikes: [
      {
        name: 'OpenSearch Dashboards',
        serviceId: 'opensearch',
        diff: 'OpenSearch Dashboards shows visuals for data in OpenSearch (logs, search). QuickSight is business BI over many sources.',
      },
      {
        name: 'Amazon Managed Grafana',
        serviceId: 'grafana',
        diff: 'Grafana gives ops dashboards for metrics, logs and traces. QuickSight gives business reports.',
      },
    ],
    numbers: [
      { label: 'Pricing', value: 'per session' },
    ],
    tips: [
      'If the question says dashboards, BI or visualize data, pick QuickSight.',
      'The newer exam guide calls QuickSight "Amazon Quick". Both names mean the same QuickSight BI.',
      'Common exam pairs: QuickSight + Athena, QuickSight + Redshift.',
      'If the question says fast in-memory speed, pick SPICE (SPICE works only for imported data).',
      'If some users must not see some columns, pick column-level security (Enterprise edition).',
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
      'If the question says buy or subscribe to third-party data, pick AWS Data Exchange.',
      'If the question says data from providers delivered straight into S3, pick Data Exchange.',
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
    oneLine: 'An old service that moves and processes data between AWS storage and compute on a schedule.',
    where: 'A regional service in maintenance mode: Data Pipeline is closed to new customers. AWS points to Glue, Step Functions or Managed Workflows for Apache Airflow instead.',
    tips: [
      'Data Pipeline shows up in older questions as "schedule data movement between S3, RDS, DynamoDB, EMR".',
      'For new designs, prefer Glue (ETL) or Step Functions (orchestration) over Data Pipeline.',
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
      { scope: 'onprem', why: 'Cameras and devices on your side send video into the stream.' },
    ],
    oneLine: 'Kinesis Video Streams securely streams video and audio from devices (e.g. cameras) to AWS. The service stores the video and lets you analyze the video.',
    where: 'A regional service. Kinesis Video Streams stores video durably for the retention period you set, for playback and analytics.',
    tips: [
      'If the question says stream camera video into AWS for analysis, pick Kinesis Video Streams.',
      'If the question says face or object detection on live video, pick Kinesis Video Streams + Rekognition Video.',
      'Data records (clicks, logs) belong in Kinesis Data Streams, not Video Streams.',
    ],
    links: [
      { to: 'rekognition', kind: 'sends', label: 'video analysis' },
    ],
  },
];
