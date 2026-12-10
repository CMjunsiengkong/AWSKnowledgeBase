import type { Service } from '../../types';

const ML_WHERE =
  'A regional, managed API. You call the API in one region. The service does not sit in your VPC, and you run no servers.';

export const mlServices: Service[] = [
  {
    id: 'sagemaker',
    name: 'Amazon SageMaker AI',
    icon: 'Arch_Amazon-SageMaker-AI',
    job: 'ml',
    home: 'region',
    status: 'full',
    notes: 'Machine Learning Services',
    touches: [
      { scope: 'vpc', why: 'Notebooks, training jobs and endpoints can attach to your VPC subnets' },
    ],
    oneLine:
      'Build, train and deploy your OWN machine learning (ML) models. For developers and data scientists.',
    where:
      'Regional. SageMaker runs the ML servers for you, but you still pick instance types. ' +
      'Training data and model files usually sit in S3.',
    variants: [
      {
        title: 'The ML steps it covers',
        rows: [
          { name: 'Label data', pick: 'Add the known answer to each record', note: 'E.g. past students\' scores as the label' },
          { name: 'Build', pick: 'Write or choose the model' },
          { name: 'Train and tune', pick: 'Teach the model on labelled data, adjust settings' },
          { name: 'Deploy', pick: 'Put the model behind an endpoint to predict on new data', note: 'E.g. predict a new student\'s score' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon Bedrock', serviceId: 'bedrock', diff: 'Bedrock: call ready-made foundation models by API. SageMaker AI: build and train your own model.' },
      { name: 'Single-purpose AI services', serviceId: 'rekognition', diff: 'Rekognition, Comprehend, Textract etc. are ready to use, no ML skills. SageMaker AI needs a data scientist.' },
    ],
    tips: [
      'If the question says custom model, data scientists, or build/train/deploy, pick SageMaker AI.',
      'If the question says a ready job like faces, speech, text or translation, pick the single-purpose service, not SageMaker.',
      'If the question says use generative AI models without training, pick Bedrock, not SageMaker.',
    ],
    diagrams: ['sagemaker-lifecycle'],
    links: [
      { to: 's3', kind: 'stores', label: 'data + models' },
      { to: 'ecr', kind: 'uses', label: 'container images' },
    ],
    aliases: ['Amazon SageMaker', 'SageMaker', 'machine learning', 'ML', 'train model', 'data scientist'],
  },
  {
    id: 'rekognition',
    name: 'Amazon Rekognition',
    icon: 'Arch_Amazon-Rekognition',
    job: 'ml',
    home: 'region',
    status: 'full',
    notes: 'Machine Learning Services',
    oneLine: 'Finds objects, people, faces, text and scenes in images and videos.',
    where: ML_WHERE,
    variants: [
      {
        title: 'Features',
        rows: [
          { name: 'Labels', pick: 'What is in the picture: objects, scenes' },
          { name: 'Content moderation', pick: 'Flag unsafe or offensive images before posting', note: 'Set a minimum confidence threshold. A lower threshold means more flags. Send flagged items to human reviewers with Amazon Augmented AI (A2I)' },
          { name: 'Face detection and analysis', pick: 'Find faces; guess age range, gender, emotion' },
          { name: 'Face search and verification', pick: 'Match a face against your own collection of known faces' },
          { name: 'Celebrity recognition', pick: 'Name famous people in media' },
          { name: 'Text detection', pick: 'Short text in a photo or video, e.g. a street sign', note: 'For scanned forms and documents, use Textract' },
          { name: 'Pathing', pick: 'Track people moving in a video, e.g. players in sport' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon Textract', serviceId: 'textract', diff: 'Textract reads documents: forms, tables, handwriting. Rekognition looks at photos and video.' },
      { name: 'Amazon SageMaker AI', serviceId: 'sagemaker', diff: 'In SageMaker AI, you build your own vision model. Rekognition is ready to use.' },
    ],
    tips: [
      'If the question says images or video, faces, celebrities or labels, pick Rekognition.',
      'If the question says moderate user uploads, pick Rekognition content moderation with a confidence threshold.',
      'If the question says human review of low-confidence results, pick Amazon Augmented AI (A2I).',
    ],
    diagrams: ['rekognition-moderation'],
    links: [
      { to: 's3', kind: 'uses', label: 'reads images' },
      { to: 'kinesis-video', kind: 'uses', label: 'live video' },
    ],
    aliases: ['image recognition', 'face detection', 'content moderation', 'A2I', 'Augmented AI', 'computer vision'],
  },
  {
    id: 'transcribe',
    name: 'Amazon Transcribe',
    icon: 'Arch_Amazon-Transcribe',
    job: 'ml',
    home: 'region',
    status: 'full',
    notes: 'Machine Learning Services',
    oneLine: 'Turns speech into text: audio becomes a written transcript.',
    where: ML_WHERE,
    variants: [
      {
        title: 'Features',
        rows: [
          { name: 'Automatic speech recognition', short: 'ASR', pick: 'The core: audio to text with deep learning' },
          { name: 'PII redaction', pick: 'Hide personal data (name, age, social security number) in the transcript', note: 'PII means personally identifiable information' },
          { name: 'Automatic language identification', pick: 'Audio with several or unknown languages' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon Polly', serviceId: 'polly', diff: 'Polly does the opposite: text to speech.' },
      { name: 'Amazon Lex', serviceId: 'lex', diff: 'Lex also hears speech, but then understands the intent and replies as a bot. Transcribe only writes down what was said.' },
      { name: 'Amazon Translate', serviceId: 'translate', diff: 'Translate changes text language. Transcribe does not translate.' },
    ],
    tips: [
      'If the question says subtitles, closed captions or call transcripts, pick Transcribe.',
      'If the question says remove personal data from call recordings, pick Transcribe PII redaction.',
      'If the question says analyse voice notes, pick Transcribe first, then Comprehend (Medical) to analyse the text.',
    ],
    diagrams: ['transcribe-call-analytics'],
    links: [
      { to: 's3', kind: 'uses', label: 'audio in / text out' },
      { to: 'comprehend', kind: 'sends', label: 'text to analyse' },
      { to: 'translate', kind: 'sends', label: 'text to translate' },
    ],
    aliases: ['speech to text', 'ASR', 'subtitles', 'captions'],
  },
  {
    id: 'polly',
    name: 'Amazon Polly',
    icon: 'Arch_Amazon-Polly',
    job: 'ml',
    home: 'region',
    status: 'full',
    notes: 'Machine Learning Services',
    oneLine: 'Turns text into speech. Polly reads text aloud in a lifelike voice.',
    where: ML_WHERE,
    variants: [
      {
        title: 'Control how it speaks',
        rows: [
          { name: 'Pronunciation lexicon', pick: 'Fix how a word or acronym is said, e.g. say "AWS" as "Amazon Web Services"', note: 'Upload the lexicon, then use the lexicon in the SynthesizeSpeech call' },
          { name: 'SSML', pick: 'More control: emphasis, phonetic sounds, pauses, breathing, whispering, newscaster style', note: 'Speech Synthesis Markup Language: tags inside your text' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon Transcribe', serviceId: 'transcribe', diff: 'Transcribe does the opposite: speech to text.' },
      { name: 'Amazon Lex', serviceId: 'lex', diff: 'Lex is a whole chatbot (understands and replies). Polly only gives the bot a voice.' },
    ],
    tips: [
      'If the question says read text aloud, pick Polly.',
      'If the question says acronyms or stylized words are said wrong, pick a pronunciation lexicon.',
      'If the question says whisper, pause, emphasis or phonetic control, pick SSML.',
    ],
    links: [
      { to: 's3', kind: 'stores', label: 'audio files' },
    ],
    aliases: ['text to speech', 'TTS', 'SSML', 'lexicon', 'voice'],
  },
  {
    id: 'translate',
    name: 'Amazon Translate',
    icon: 'Arch_Amazon-Translate',
    job: 'ml',
    home: 'region',
    status: 'full',
    notes: 'Machine Learning Services',
    oneLine: 'Translates text from one language to another, at large volume.',
    where: ML_WHERE,
    lookAlikes: [
      { name: 'Amazon Transcribe', serviceId: 'transcribe', diff: 'Transcribe: speech to text in the same language. Translate: text to text in another language.' },
      { name: 'Amazon Comprehend', serviceId: 'comprehend', diff: 'Comprehend detects the language and meaning. It does not translate.' },
    ],
    tips: [
      'If the question says localize a website or app for other countries, pick Translate.',
      'If the question says spoken audio in another language, pick Transcribe, then Translate (then Polly to speak the result).',
    ],
    links: [
      { to: 's3', kind: 'uses', label: 'batch documents' },
      { to: 'polly', kind: 'sends', label: 'speak result' },
    ],
    aliases: ['translation', 'localization', 'language'],
  },
  {
    id: 'lex',
    name: 'Amazon Lex',
    icon: 'Arch_Amazon-Lex',
    job: 'ml',
    home: 'region',
    status: 'full',
    notes: 'Machine Learning Services',
    oneLine:
      'Build chatbots and voice bots. Lex uses the same tech as Alexa: Lex hears speech and understands what the user wants (the intent).',
    where: ML_WHERE,
    variants: [
      {
        title: 'What is inside',
        rows: [
          { name: 'Automatic speech recognition', short: 'ASR', pick: 'Turns the caller\'s speech into text' },
          { name: 'Natural language understanding', short: 'NLU', pick: 'Finds the intent, e.g. "book a meeting"' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon Connect', serviceId: 'connect', diff: 'Connect is the phone contact center. Lex is the bot that talks inside it.' },
      { name: 'Amazon Transcribe', serviceId: 'transcribe', diff: 'Transcribe only writes speech as text. Lex understands the speech and acts.' },
      { name: 'Amazon Comprehend', serviceId: 'comprehend', diff: 'Comprehend analyses existing text (sentiment, topics). Lex holds a conversation.' },
    ],
    tips: [
      'If the question says chatbot, conversational bot, call center bot or "like Alexa", pick Lex.',
      'If the bot must do the work (update a CRM, book), Lex calls a Lambda function.',
    ],
    links: [
      { to: 'lambda', kind: 'uses', label: 'fulfil intent' },
    ],
    aliases: ['chatbot', 'Alexa', 'conversational bot', 'NLU', 'intent'],
  },
  {
    id: 'connect',
    name: 'Amazon Connect',
    icon: 'Arch_Amazon-Connect',
    job: 'ml',
    home: 'region',
    status: 'full',
    notes: 'Machine Learning Services',
    oneLine:
      'A cloud contact center. Connect takes phone calls, routes the calls with contact flows, and links to your CRM and AWS services.',
    where: 'Regional. You create a Connect instance in one region and claim phone numbers for it.',
    lookAlikes: [
      { name: 'Amazon Lex', serviceId: 'lex', diff: 'Lex is the bot. Connect is the call center that the bot works in.' },
    ],
    numbers: [
      { label: 'Upfront payment', value: 'none, pay as you go' },
    ],
    tips: [
      'If the question says contact center, call center or receive calls, pick Connect.',
      'Typical flow: a caller dials the Connect number, Lex gets the intent, then Lambda updates the CRM.',
      'The "80% cheaper" claim in the course is the instructor\'s; no AWS source found.',
    ],
    diagrams: ['connect-contact-center'],
    links: [
      { to: 'lex', kind: 'uses', label: 'call bot' },
      { to: 'lambda', kind: 'uses', label: 'run actions' },
    ],
    aliases: ['contact center', 'call center', 'IVR', 'phone'],
  },
  {
    id: 'comprehend',
    name: 'Amazon Comprehend',
    icon: 'Arch_Amazon-Comprehend',
    job: 'ml',
    home: 'region',
    status: 'full',
    notes: 'Machine Learning Services',
    oneLine:
      'Natural language processing (NLP): Comprehend finds meaning in text. Comprehend detects sentiment, key phrases, people, places, topics and language.',
    where: ML_WHERE + ' Fully serverless.',
    variants: [
      {
        title: 'Versions',
        rows: [
          { name: 'Comprehend', pick: 'Any text: emails, reviews, articles', note: 'Language, key phrases, entities, sentiment, parts of speech, group documents by topic' },
          { name: 'Comprehend Medical', pick: 'Clinical text: doctor notes, discharge summaries, test results', note: 'Finds protected health information (PHI) with the DetectPHI API' },
          { name: 'Custom entity recognition', pick: 'Find your own kinds of things in text, e.g. ingredients or part numbers', note: 'Train Comprehend with your own examples. No ML skills needed' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon Textract', serviceId: 'textract', diff: 'Textract pulls text out of scanned files. Comprehend understands text you already have.' },
      { name: 'Amazon Kendra', serviceId: 'kendra', diff: 'Kendra is a search engine over documents. Comprehend analyses text and has no search box.' },
      { name: 'Amazon Translate', serviceId: 'translate', diff: 'Translate changes the language. Comprehend only detects it.' },
    ],
    tips: [
      'If the question says NLP, sentiment, or "positive or negative" emails, pick Comprehend.',
      'If the question says health records or PHI in clinical text, pick Comprehend Medical.',
      'If the question says patient voice notes, pick Transcribe first, then Comprehend Medical.',
      'If the question says spot your own domain terms (ingredients, product codes) in text with no ML skills, pick Comprehend custom entity recognition.',
      'Comprehend input: files in S3, or real-time text via Amazon Data Firehose (was Kinesis Data Firehose).',
    ],
    links: [
      { to: 's3', kind: 'uses', label: 'documents in' },
      { to: 'firehose', kind: 'uses', label: 'real-time text' },
    ],
    aliases: ['NLP', 'natural language processing', 'sentiment analysis', 'Comprehend Medical', 'PHI', 'DetectPHI'],
  },
  {
    id: 'kendra',
    name: 'Amazon Kendra',
    icon: 'Arch_Amazon-Kendra',
    job: 'ml',
    home: 'region',
    status: 'full',
    notes: 'Machine Learning Services',
    oneLine:
      'ML document search. Indexes your documents and answers natural-language questions from inside them.',
    where: ML_WHERE,
    variants: [
      {
        title: 'Features',
        rows: [
          { name: 'Knowledge index', pick: 'One index over many sources', note: 'Text, PDF, HTML, PowerPoint, Word, FAQs' },
          { name: 'Natural language search', pick: 'Ask "Where is the IT support desk?" and get "1st floor"' },
          { name: 'Incremental learning', pick: 'Results improve from user feedback', note: 'Tune by importance, freshness, custom filters' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon OpenSearch Service', serviceId: 'opensearch', diff: 'OpenSearch is a search and log-analytics cluster you size. Kendra is ready-made ML document search that returns answers.' },
      { name: 'Amazon Comprehend', serviceId: 'comprehend', diff: 'Comprehend analyses text. Kendra lets people search the text.' },
      { name: 'Amazon Textract', serviceId: 'textract', diff: 'Textract extracts text from scans. Kendra searches documents.' },
    ],
    tips: [
      'If the question says a document search service, or answers from inside documents, pick Kendra.',
    ],
    diagrams: ['kendra-doc-search'],
    links: [
      { to: 's3', kind: 'uses', label: 'document source' },
    ],
    aliases: ['document search', 'enterprise search', 'knowledge index'],
  },
  {
    id: 'personalize',
    name: 'Amazon Personalize',
    icon: 'Arch_Amazon-Personalize',
    job: 'ml',
    home: 'region',
    status: 'full',
    notes: 'Machine Learning Services',
    oneLine:
      'Real-time personalized recommendations, using the same tech as Amazon.com. Use Personalize for product recommendations, re-ranking and targeted marketing.',
    where: ML_WHERE + ' Data comes from S3 and/or the Personalize real-time API.',
    lookAlikes: [
      { name: 'Amazon SageMaker AI', serviceId: 'sagemaker', diff: 'You could build a recommender yourself in SageMaker AI, but that takes months. Personalize is ready in days, with no ML skills.' },
    ],
    tips: [
      'If the question says personalized recommendations or "customers who bought...", pick Personalize.',
      'Personalize takes days, not months, because you do not need to build, train and deploy your own model.',
    ],
    links: [
      { to: 's3', kind: 'uses', label: 'training data' },
    ],
    aliases: ['recommendations', 'recommender', 'personalization'],
  },
  {
    id: 'textract',
    name: 'Amazon Textract',
    icon: 'Arch_Amazon-Textract',
    job: 'ml',
    home: 'region',
    status: 'full',
    notes: 'Machine Learning Services',
    oneLine: 'Pulls text, handwriting and data (forms, tables) out of scanned documents, PDFs and images.',
    where: ML_WHERE,
    lookAlikes: [
      { name: 'Amazon Rekognition', serviceId: 'rekognition', diff: 'Rekognition finds faces and objects in photos. Textract reads documents.' },
      { name: 'Amazon Comprehend', serviceId: 'comprehend', diff: 'Comprehend understands text. Textract only gets the text out of a scan.' },
      { name: 'Amazon Transcribe', serviceId: 'transcribe', diff: 'Transcribe gets text from audio. Textract gets text from documents.' },
    ],
    tips: [
      'If the question says invoices, tax forms, IDs, passports, insurance claims or "extract fields from scans", pick Textract.',
      'If the question says read a driver licence (date of birth, ID number), pick Textract.',
    ],
    diagrams: ['textract-forms'],
    links: [
      { to: 's3', kind: 'uses', label: 'reads documents' },
      { to: 'comprehend', kind: 'sends', label: 'text to analyse' },
    ],
    aliases: ['OCR', 'document extraction', 'forms', 'handwriting'],
  },
  {
    id: 'bedrock',
    name: 'Amazon Bedrock',
    icon: 'Arch_Amazon-Bedrock',
    job: 'ml',
    home: 'region',
    status: 'grey',
    oneLine:
      'Use ready-made generative AI foundation models (from Amazon and other companies) through one API. No servers, no training needed.',
    where:
      'Regional, serverless. Which models you can use depends on the region. ' +
      'You can reach Bedrock privately from a VPC with an interface VPC endpoint (PrivateLink).',
    variants: [
      {
        title: 'Main parts',
        rows: [
          { name: 'Model inference', pick: 'Send a prompt, get text or an image back' },
          { name: 'Knowledge Bases', pick: 'Answer from your own documents (retrieval-augmented generation, RAG)', note: 'The documents often sit in S3' },
          { name: 'Agents', pick: 'The model plans steps and calls your APIs to finish a task' },
          { name: 'Guardrails', pick: 'Block unwanted topics and harmful content, filter personal data' },
          { name: 'Model customization', pick: 'Fine-tune a model with your own data' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon SageMaker AI', serviceId: 'sagemaker', diff: 'SageMaker AI: build, train and host your own model on instances you pick. Bedrock: call existing foundation models by API, serverless.' },
      { name: 'Single-purpose AI services', serviceId: 'comprehend', diff: 'Comprehend, Translate, Textract etc. do one fixed job. Bedrock models are general and driven by your prompt.' },
    ],
    tips: [
      'If the question says generative AI, foundation models, or a large language model (LLM) by API with no infrastructure, pick Bedrock.',
      'If the question says chat over company documents with generative AI, pick Bedrock Knowledge Bases.',
      'Bedrock does not use your data to train the shared base models.',
    ],
    diagrams: ['bedrock-rag'],
    links: [
      { to: 'sagemaker', kind: 'alternative', label: 'build own model' },
      { to: 's3', kind: 'uses', label: 'knowledge base data' },
    ],
    aliases: ['generative AI', 'GenAI', 'foundation model', 'FM', 'LLM', 'RAG', 'Claude', 'Titan', 'Nova'],
  },
];
