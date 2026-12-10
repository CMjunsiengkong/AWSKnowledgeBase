import type { Diagram } from '../../types';
import { E, I, N } from './h';

const BUCKET = 'Res_Amazon-Simple-Storage-Service_Bucket';
const BUCKET_OBJ = 'Res_Amazon-Simple-Storage-Service_Bucket-With-Objects';
const LAMBDA = 'Arch_AWS-Lambda';
const DDB = 'Arch_Amazon-DynamoDB';
const APIGW = 'Arch_Amazon-API-Gateway';

export const mlDiagrams: Diagram[] = [
  {
    id: 'sagemaker-lifecycle',
    serviceId: 'sagemaker',
    title: 'SageMaker AI: label, train, deploy, then predict',
    caption:
      'Training data sits in S3. Ground Truth adds labels, a training job builds the model, and the model file is saved back to S3. ' +
      'For real-time answers, deploy the model to an endpoint. The app calls API Gateway, and Lambda calls the endpoint. ' +
      'For a whole dataset at once, run batch transform instead, because batch transform needs no always-on endpoint. ' +
      'Exam hint: "build and train your own model" means SageMaker AI.',
    nodes: [
      I('data', 0, 0, BUCKET_OBJ, 'Training data', 'S3 bucket'),
      I('gt', 270, 0, 'Arch_Amazon-SageMaker-Ground-Truth', 'Ground Truth', 'people add labels'),
      I('train', 540, 0, 'Res_Amazon-SageMaker-AI_Train', 'Training job', 'runs on ML instances'),
      I('model', 810, 0, 'Res_Amazon-SageMaker-AI_Model', 'Model artifact', 'model.tar.gz in S3'),
      I('batch', 1080, 0, 'Arch_Amazon-SageMaker-AI', 'Batch transform', 'predict a whole dataset'),
      I('users', 0, 220, 'Res_Users', 'App users'),
      I('apigw', 270, 220, APIGW, 'API Gateway', 'REST API'),
      I('lambda', 540, 220, LAMBDA, 'Lambda', 'calls InvokeEndpoint'),
      I('ep', 800, 220, 'Arch_Amazon-SageMaker-AI', 'SageMaker endpoint', 'real-time, always on', { w: 170 }),
      I('out', 1080, 220, BUCKET, 'Predictions', 'S3 bucket'),
      N('rule', 0, 380, 560, 'Endpoint = one answer now, server always running. Batch transform = many records, job ends when done.'),
    ],
    edges: [
      E('data', 'gt', '1. label'),
      E('gt', 'train', '2. train'),
      E('train', 'model', '3. save model'),
      E('model', 'ep', '4. deploy', { from: 'b', to: 't' }),
      E('model', 'batch', 'or: batch', { dashed: true }),
      E('batch', 'out', 'writes', { dashed: true, from: 'b', to: 't' }),
      E('users', 'apigw', '5. request'),
      E('apigw', 'lambda'),
      E('lambda', 'ep', '6. predict'),
    ],
  },
  {
    id: 'rekognition-moderation',
    serviceId: 'rekognition',
    title: 'Image moderation: Rekognition, then humans for unsure cases',
    caption:
      'A user uploads a photo to S3. The upload event starts a Lambda function, which asks Rekognition for labels, unsafe content and faces. ' +
      'Results go to DynamoDB. When the confidence is low, Amazon Augmented AI (A2I) sends the image to human reviewers. ' +
      'Exam hint: "content moderation with a confidence threshold, plus human review" means Rekognition + A2I.',
    nodes: [
      I('user', 0, 100, 'Res_User', 'User', 'uploads photo.jpg'),
      I('s3', 250, 100, BUCKET, 'Uploads bucket', 'S3'),
      I('lambda', 500, 100, LAMBDA, 'Lambda', 'runs on each upload'),
      I('rek', 780, 100, 'Arch_Amazon-Rekognition', 'Rekognition', 'labels, moderation, faces'),
      I('a2i', 1060, 100, 'Arch_Amazon-Augmented-AI-A2I', 'Augmented AI (A2I)', 'human review loop', { w: 170 }),
      I('ddb', 500, 300, DDB, 'DynamoDB', 'labels + verdict per image'),
      I('rev', 1070, 300, 'Res_Users', 'Human reviewers', 'approve or reject'),
      N('rule', 0, 300, 420, 'You set the minimum confidence. Lower threshold = more images flagged.'),
    ],
    edges: [
      E('user', 's3', '1. upload'),
      E('s3', 'lambda', '2. event'),
      E('lambda', 'rek', '3. detect'),
      E('lambda', 'ddb', '4. save results', { from: 'b', to: 't' }),
      E('rek', 'a2i', '5. low confidence', { dashed: true }),
      E('a2i', 'rev', '6. review', { dashed: true, from: 'b', to: 't' }),
    ],
  },
  {
    id: 'transcribe-call-analytics',
    serviceId: 'transcribe',
    title: 'Call analytics: speech to text, then sentiment',
    caption:
      'Call recordings land in S3. Transcribe turns speech into text and can redact personal data (PII) like names and card numbers. ' +
      'Comprehend reads the text for sentiment and key phrases, and results go back to S3. ' +
      'Athena queries the results with SQL, and QuickSight shows a dashboard. Translate is optional, for calls in other languages.',
    nodes: [
      I('calls', 0, 180, 'Res_Users', 'Customer calls', 'recorded audio'),
      I('rec', 270, 180, BUCKET, 'Recordings', 'S3 bucket'),
      I('tr', 520, 180, 'Arch_Amazon-Transcribe', 'Transcribe', 'speech to text, PII redacted', { w: 200 }),
      I('xl', 675, 0, 'Arch_Amazon-Translate', 'Translate', 'optional: to English'),
      I('comp', 840, 180, 'Arch_Amazon-Comprehend', 'Comprehend', 'sentiment, key phrases'),
      I('res', 1100, 180, BUCKET, 'Results', 'S3 bucket (JSON)'),
      I('athena', 1100, 380, 'Arch_Amazon-Athena', 'Athena', 'SQL on S3'),
      I('qs', 840, 380, 'Arch_Amazon-Quick', 'QuickSight', 'dashboard'),
      N('rule', 0, 380, 420, 'Transcribe can redact PII (names, SSN, card numbers) from the text.'),
    ],
    edges: [
      E('calls', 'rec', '1. save audio'),
      E('rec', 'tr', '2. job'),
      E('tr', 'comp', '3. text'),
      E('tr', 'xl', 'optional', { dashed: true, from: 't', to: 'l' }),
      E('xl', 'comp', undefined, { dashed: true, from: 'r', to: 't' }),
      E('comp', 'res', '4. results'),
      E('res', 'athena', '5. query', { from: 'b', to: 't' }),
      E('athena', 'qs', '6. visualize'),
    ],
  },
  {
    id: 'connect-contact-center',
    serviceId: 'connect',
    title: 'Contact center: Connect + Lex bot + Lambda',
    caption:
      'A customer calls the Amazon Connect phone number, and the contact flow passes the call to a Lex bot. ' +
      'Lex turns speech into text and finds the intent, e.g. "book an appointment". Lambda does the work, reading or updating the CRM data in DynamoDB. ' +
      'Polly speaks the replies. If the bot cannot help, Connect hands the call to a human agent. ' +
      'Exam hint: Connect is the contact center, and Lex is the chatbot.',
    nodes: [
      I('caller', 0, 180, 'Res_User', 'Customer', 'phones the support line'),
      I('polly', 250, 0, 'Arch_Amazon-Polly', 'Polly', 'text to speech'),
      I('connect', 250, 180, 'Arch_Amazon-Connect', 'Amazon Connect', 'contact flow'),
      I('lex', 500, 180, 'Arch_Amazon-Lex', 'Lex bot', 'speech to text + intent'),
      I('lambda', 750, 180, LAMBDA, 'Lambda', 'fulfils the intent'),
      I('crm', 1000, 180, DDB, 'CRM data', 'DynamoDB table'),
      I('agent', 250, 380, 'Res_User', 'Human agent', 'takes over if needed'),
      N('rule', 500, 380, 420, 'Lex understands the words. Lambda does the work. Connect runs the call.'),
    ],
    edges: [
      E('caller', 'connect', '1. call'),
      E('connect', 'lex', '2. speech'),
      E('lex', 'lambda', '3. intent'),
      E('lambda', 'crm', '4. look up'),
      E('polly', 'connect', 'voice replies', { dashed: true, from: 'b', to: 't' }),
      E('connect', 'agent', 'transfer', { dashed: true, from: 'b', to: 't' }),
    ],
  },
  {
    id: 'kendra-doc-search',
    serviceId: 'kendra',
    title: 'Kendra: ask questions over company documents',
    caption:
      'Connectors pull documents from S3, SharePoint and databases into one Kendra index. ' +
      'Staff ask a question in plain words in an internal app, e.g. "where is the IT desk?". Kendra returns the answer ("1st floor") with a link to the source. ' +
      'Feedback (thumbs up or down) teaches the index which results to rank higher. Exam hint: "document search" means Kendra.',
    nodes: [
      I('s3', 0, 0, BUCKET_OBJ, 'S3 bucket', 'PDF, Word, HTML'),
      I('sp', 0, 160, 'Res_Documents', 'SharePoint', 'team sites'),
      I('db', 0, 320, 'Res_Database', 'Database', 'e.g. RDS'),
      I('kendra', 330, 160, 'Arch_Amazon-Kendra', 'Kendra index', 'ML search'),
      I('app', 660, 220, 'Res_Generic-Application', 'Internal app', 'search box'),
      I('staff', 960, 220, 'Res_Users', 'Employees'),
    ],
    edges: [
      E('s3', 'kendra', 'connector'),
      E('sp', 'kendra', '1. connectors sync'),
      E('db', 'kendra', 'connector'),
      E('staff', 'app', '2. ask a question'),
      E('app', 'kendra', '3. query, answer + source'),
      E('app', 'kendra', '4. feedback', { dashed: true, from: 'b', to: 'b' }),
    ],
  },
  {
    id: 'textract-forms',
    serviceId: 'textract',
    title: 'Read forms and invoices: S3 upload, Lambda, Textract',
    caption:
      'Staff upload a scanned form or invoice to S3. The upload event starts Lambda, which calls Textract. ' +
      'Textract returns the text, the tables and the form fields as key-value pairs (e.g. "Date of birth: 1990-01-01"). Lambda saves the results in DynamoDB. ' +
      'Optional: Comprehend finds names, places and dates in the text. Exam hint: "extract data from scanned documents" means Textract.',
    nodes: [
      I('staff', 0, 100, 'Res_User', 'Staff', 'scans a form'),
      I('s3', 250, 100, BUCKET, 'Documents bucket', 'invoice.pdf', { w: 160 }),
      I('lambda', 510, 100, LAMBDA, 'Lambda', 'runs on each upload'),
      I('tx', 850, 100, 'Arch_Amazon-Textract', 'Textract', 'text, tables, key-value'),
      I('ddb', 510, 320, DDB, 'DynamoDB', 'one item per document'),
      I('comp', 850, 320, 'Arch_Amazon-Comprehend', 'Comprehend', 'optional: entities'),
      N('rule', 0, 480, 560, 'Many pages? Use the async API (StartDocumentAnalysis); SNS says when the job is done.'),
    ],
    edges: [
      E('staff', 's3', '1. upload'),
      E('s3', 'lambda', '2. event'),
      E('lambda', 'tx', '3. AnalyzeDocument'),
      E('lambda', 'ddb', '4. save fields', { from: 'b', to: 't' }),
      E('lambda', 'comp', 'optional', { dashed: true, from: 'b', to: 't' }),
    ],
  },
  {
    id: 'bedrock-rag',
    serviceId: 'bedrock',
    title: 'Bedrock RAG: answer questions from your own documents',
    caption:
      'A Bedrock Knowledge Base reads documents from S3, cuts the documents into chunks, turns the chunks into embeddings (lists of numbers that capture meaning) and stores the embeddings in a vector store such as OpenSearch Serverless. ' +
      'A user question comes through API Gateway to Lambda. Lambda fetches the most relevant chunks, then sends the question plus chunks to a foundation model, which writes the answer. ' +
      'Guardrails block unwanted topics and personal data. No model training needed.',
    nodes: [
      I('docs', 0, 0, BUCKET_OBJ, 'Company documents', 'S3 bucket', { w: 170 }),
      I('kb', 375, 0, 'Arch_Amazon-Bedrock', 'Knowledge Base', 'chunks + embeddings'),
      I('vec', 750, 0, 'Arch_Amazon-OpenSearch-Service', 'Vector store', 'OpenSearch Serverless'),
      I('users', 0, 220, 'Res_Users', 'Users', 'chat app'),
      I('apigw', 250, 220, APIGW, 'API Gateway'),
      I('lambda', 500, 220, LAMBDA, 'Lambda', 'builds the prompt'),
      I('fm', 750, 220, 'Arch_Amazon-Bedrock', 'Foundation model', 'in Bedrock, writes answer', { w: 170 }),
      I('guard', 750, 400, 'Res_Shield', 'Guardrails', 'block topics, hide PII', { w: 170 }),
    ],
    edges: [
      E('docs', 'kb', '1. sync'),
      E('kb', 'vec', '2. store vectors'),
      E('users', 'apigw', '3. question'),
      E('apigw', 'lambda'),
      E('lambda', 'kb', '4. retrieve chunks', { from: 't', to: 'b' }),
      E('lambda', 'fm', '5. prompt'),
      E('guard', 'fm', 'filters', { dashed: true, from: 't', to: 'b' }),
    ],
  },
];
