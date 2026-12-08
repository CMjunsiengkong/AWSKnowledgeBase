import type { Diagram } from '../../types';
import { E, G, I, N } from './h';

const EC2 = 'Res_Amazon-EC2_Instance';
const S3 = 'Arch_Amazon-Simple-Storage-Service';
const BUCKET = 'Res_Amazon-Simple-Storage-Service_Bucket';
const ROLE = 'Res_AWS-Identity-Access-Management_Role';
const STS = 'Res_AWS-Identity-Access-Management_AWS-STS';
const TMP = 'Res_AWS-Identity-Access-Management_Temporary-Security-Credential';
const KEYS = 'Res_AWS-Identity-Access-Management_Long-Term-Security-Credential';
const PERM = 'Res_AWS-Identity-Access-Management_Permissions';
const DATAKEY = 'Res_AWS-Identity-Access-Management_Data-Encryption-Key';
const ENCDATA = 'Res_AWS-Identity-Access-Management_Encrypted-Data';
const KMS = 'Arch_AWS-Key-Management-Service';
const ACCOUNT = 'Res_AWS-Organizations_Account';
const MGMT = 'Res_AWS-Organizations_Management-Account';
const OU = 'Res_AWS-Organizations_Organizational-Unit';
const COGNITO = 'Arch_Amazon-Cognito';
const EB = 'Arch_Amazon-EventBridge';
const SNS = 'Arch_Amazon-Simple-Notification-Service';
const LAMBDA = 'Arch_AWS-Lambda';
const HUB = 'Arch_AWS-Security-Hub';
const FINDING = 'Res_AWS-Security-Hub_Finding';
const APP = 'Res_Generic-Application';

export const securityDiagrams: Diagram[] = [
  // ---------------- IAM ----------------
  {
    id: 'iam-ec2-role',
    serviceId: 'iam',
    title: 'EC2 instance role: temporary credentials, no access keys',
    caption:
      'Attach an IAM role to the instance through an instance profile. STS gives the instance temporary credentials, and the SDK reads them from instance metadata and refreshes them on its own. ' +
      'Nothing secret sits on the disk or in the code. Hard-coded access keys are long-term and leak easily. ' +
      'Exam hint: "an app on EC2 needs to reach S3 or DynamoDB" -> IAM role, never access keys.',
    nodes: [
      I('sts', 0, 280, STS, 'AWS STS', 'issues temp credentials'),
      I('role', 0, 60, ROLE, 'IAM role', 'trust EC2 + S3 read policy', { w: 180 }),
      G('inst', 'plain', 310, 230, 570, 190, 'EC2 instance', 'instance profile = the role'),
      I('meta', 350, 280, TMP, 'Instance metadata', 'temp keys, auto-refreshed', { w: 170 }),
      I('app', 670, 280, APP, 'Your app (SDK)', 'no keys in code or disk', { w: 170 }),
      I('s3', 1070, 280, S3, 'Amazon S3', 'reports-bucket'),
      I('keys', 665, 500, KEYS, 'Hard-coded access keys', 'in code or ~/.aws', { w: 180, tone: 'bad' }),
      N('n', 1070, 500, 200, 'A role has no secret to leak. Its credentials expire and rotate by themselves.'),
    ],
    edges: [
      E('role', 'sts', 'assumed for EC2', { dashed: true }),
      E('sts', 'meta', '1. temp credentials'),
      E('meta', 'app', '2. SDK reads them'),
      E('app', 's3', '3. signed API call'),
      E('keys', 'app', 'bad: long-term keys', { dashed: true, tone: 'bad', from: 't', to: 'b' }),
    ],
  },
  {
    id: 'iam-cross-account',
    serviceId: 'iam',
    title: 'Cross-account access: assume a role in another account',
    caption:
      'A user in account A calls STS AssumeRole with the ARN of a role in account B. The role\'s trust policy says who may assume it; its permission policy says what it may do. ' +
      'STS returns temporary credentials, and the user then works in account B as that role. ' +
      'Assuming a role means giving up your own permissions for that session. A resource policy (such as an S3 bucket policy) lets you keep them.',
    nodes: [
      G('a', 'plain', 0, 0, 280, 180, 'Account A (1111...)'),
      I('user', 50, 50, 'Res_User', 'Developer', 'allowed: sts:AssumeRole', { w: 180 }),
      I('sts', 380, 280, STS, 'AWS STS', 'checks, then issues creds', { w: 170 }),
      G('b', 'plain', 710, 0, 490, 500, 'Account B (2222...)'),
      I('s3', 740, 50, BUCKET, 'S3 bucket', 'reports-bucket', { w: 170 }),
      I('role', 740, 280, ROLE, 'IAM role', 'CrossAccountS3Read', { w: 170 }),
      I('trust', 980, 200, PERM, 'Trust policy', 'who: account A', { w: 180 }),
      I('perm', 980, 360, PERM, 'Permission policy', 'what: s3:GetObject', { w: 180 }),
      N('n', 0, 430, 520, 'Role switch = you lose your own permissions for the session. Bucket policy = you keep them.'),
    ],
    edges: [
      E('user', 'sts', '1. AssumeRole', { from: 'r', to: 't' }),
      E('sts', 'role', '2. trust policy OK?'),
      E('sts', 'user', '3. temp credentials', { dashed: true, from: 'l', to: 'b' }),
      E('user', 's3', '4. GetObject as the role'),
      E('trust', 'role', undefined, { dashed: true, tone: 'muted' }),
      E('perm', 'role', undefined, { dashed: true, tone: 'muted' }),
    ],
  },
  {
    id: 'iam-policy-evaluation',
    serviceId: 'iam',
    title: 'Policy evaluation: how AWS decides allow or deny',
    caption:
      'Every request starts as deny. An explicit Deny in any policy ends it at once. Then an SCP must allow it, a resource policy may allow it, the identity policy must allow it, and a permission boundary and session policy (if present) must allow it too. ' +
      'If any needed allow is missing, the answer is an implicit deny. ' +
      'Exam hint: explicit Deny always wins; boundaries and SCPs only limit, they never grant.',
    nodes: [
      I('req', 0, 0, 'Res_User', 'Request', 'e.g. sqs:DeleteQueue'),
      I('s1', 240, 0, PERM, 'Explicit Deny?', 'in any policy', { w: 170 }),
      I('s2', 480, 0, 'Arch_AWS-Organizations', 'SCP allows?', 'every level, root to account', { w: 170 }),
      I('s3', 720, 0, BUCKET, 'Resource policy?', 'may allow on its own', { w: 170 }),
      I('s4', 960, 190, PERM, 'Identity policy allows?', 'user / role policy', { w: 190 }),
      I('s5', 720, 380, PERM, 'Boundary allows?', 'only if one is set', { w: 170 }),
      I('s6', 470, 380, TMP, 'Session policy allows?', 'only if one is set', { w: 190 }),
      I('allow', 240, 380, 'Res_Authenticated-User', 'ALLOW', undefined, { tone: 'good' }),
      I('deny', 360, 190, 'Res_Firewall', 'DENY', 'explicit or implicit', { w: 170, tone: 'bad' }),
      N('n', 0, 530, 560, 'Explicit Deny always wins. No allow anywhere = implicit deny.'),
    ],
    edges: [
      E('req', 's1'),
      E('s1', 's2', 'no'),
      E('s2', 's3', 'yes'),
      E('s3', 's4', 'no / not enough'),
      E('s4', 's5', 'yes', { from: 'b', to: 'r' }),
      E('s5', 's6', 'yes'),
      E('s6', 'allow', 'yes'),
      E('s1', 'deny', 'yes', { tone: 'bad', from: 'b', to: 't' }),
      E('s2', 'deny', 'no', { tone: 'bad', from: 'b', to: 't' }),
      E('s4', 'deny', 'no', { tone: 'bad' }),
      E('s5', 'deny', 'no', { tone: 'bad', from: 't', to: 'b' }),
      E('s6', 'deny', 'no', { tone: 'bad', from: 't', to: 'b' }),
    ],
  },

  // ---------------- IAM Identity Center ----------------
  {
    id: 'identity-center-sso',
    serviceId: 'identity-center',
    title: 'IAM Identity Center: one login for all accounts and apps',
    caption:
      'Users come from an identity source: Active Directory or an external IdP over SAML 2.0 (or the built-in store). Staff sign in once to the Identity Center portal. ' +
      'Permission sets decide what they get in each account; Identity Center creates a matching IAM role in every chosen account. The same login also opens SAML business apps. ' +
      'Exam hint: "one login for many AWS accounts" -> IAM Identity Center.',
    nodes: [
      I('ad', 0, 0, 'Res_AWS-Directory-Service_AWS-Managed-Microsoft-AD', 'Active Directory', 'Managed AD or on-prem AD', { w: 190 }),
      I('idp', 0, 180, 'Res_SAML-token', 'External IdP', 'Okta / Entra ID, SAML 2.0', { w: 190 }),
      I('users', 0, 360, 'Res_Users', 'Employees', 'one username, one MFA', { w: 190 }),
      I('ic', 320, 180, 'Arch_AWS-IAM-Identity-Center', 'IAM Identity Center', 'in the management account', { w: 180 }),
      I('ps1', 580, 60, PERM, 'Permission set', 'AdminAccess for Dev', { w: 170 }),
      I('ps2', 580, 250, PERM, 'Permission set', 'ReadOnly for Prod', { w: 170 }),
      I('apps', 580, 440, APP, 'Business apps', 'Salesforce, Microsoft 365', { w: 170 }),
      G('org', 'cloud', 910, 0, 240, 390, 'AWS Organization'),
      I('dev', 940, 60, ACCOUNT, 'Dev account', 'role: AdminAccess', { w: 170 }),
      I('prod', 940, 250, ACCOUNT, 'Prod account', 'role: ReadOnly', { w: 170 }),
    ],
    edges: [
      E('ad', 'ic', 'users + groups'),
      E('idp', 'ic', 'SAML 2.0'),
      E('users', 'ic', '1. sign in once'),
      E('ic', 'ps1'),
      E('ic', 'ps2'),
      E('ps1', 'dev', '2. role in account'),
      E('ps2', 'prod', '2. role in account'),
      E('ic', 'apps', 'SAML apps', { dashed: true }),
    ],
  },

  // ---------------- Organizations ----------------
  {
    id: 'org-ou-scp',
    serviceId: 'organizations',
    title: 'OUs and an SCP that blocks other regions',
    caption:
      'The management account owns the organization. Accounts sit in OUs (here Prod and Dev). An SCP on the Dev OU denies every region except ap-southeast-1, so even admins in those accounts cannot launch in us-east-1. ' +
      'SCPs never grant anything and never apply to the management account. An allow must exist at every level, and a deny at any level wins.',
    nodes: [
      G('org', 'cloud', 0, 0, 980, 580, 'AWS Organization'),
      I('mgmt', 60, 60, MGMT, 'Management account', 'SCPs never apply here', { w: 190 }),
      I('root', 440, 60, OU, 'Root', 'SCP: FullAWSAccess', { w: 170 }),
      G('prod', 'plain', 40, 220, 440, 196, 'Prod OU', 'FullAWSAccess only'),
      I('p1', 80, 280, ACCOUNT, 'Prod account 1'),
      I('p2', 270, 280, ACCOUNT, 'Prod account 2'),
      G('dev', 'plain', 520, 220, 420, 320, 'Dev OU'),
      I('scp', 560, 270, 'Arch_AWS-Organizations', 'SCP: DenyOtherRegions', 'deny if region != ap-southeast-1', { w: 340 }),
      I('d1', 560, 420, ACCOUNT, 'Dev account 1'),
      I('d2', 750, 420, ACCOUNT, 'Dev account 2'),
      I('use1', 1150, 420, EC2, 'EC2 in us-east-1', 'RunInstances', { tone: 'bad' }),
      N('n', 0, 620, 520, 'SCPs only limit. They never grant, and never touch the management account.'),
    ],
    edges: [
      E('mgmt', 'root', 'manages', { dashed: true }),
      E('root', 'prod', undefined, { from: 'b', to: 't' }),
      E('root', 'dev', undefined, { from: 'b', to: 't' }),
      E('scp', 'd1', 'applies', { dashed: true, tone: 'muted', from: 'b', to: 't' }),
      E('scp', 'd2', 'applies', { dashed: true, tone: 'muted', from: 'b', to: 't' }),
      E('d2', 'use1', 'denied by SCP', { tone: 'bad' }),
    ],
  },
  {
    id: 'org-central-logging',
    serviceId: 'organizations',
    title: 'Central logging: org trail + Config into a log archive account',
    caption:
      'An organization trail, made in the management account, records API calls in every member account. AWS Config records resource changes in each account. ' +
      'Both deliver to one S3 bucket in a separate log archive account, so nobody in a member account can edit or delete the logs. ' +
      'Exam hint: "audit all accounts in one place" -> organization trail to a central bucket.',
    nodes: [
      G('org', 'cloud', 0, 0, 1220, 480, 'AWS Organization'),
      G('mem', 'plain', 40, 60, 240, 380, 'Member accounts'),
      I('a1', 85, 120, ACCOUNT, 'Prod account'),
      I('a2', 85, 300, ACCOUNT, 'Dev account'),
      G('mgmt', 'plain', 510, 60, 250, 380, 'Management account'),
      I('trail', 550, 120, 'Arch_AWS-CloudTrail', 'Organization trail', 'all accounts, all regions', { w: 170 }),
      I('config', 550, 300, 'Arch_AWS-Config', 'AWS Config', 'recorder in each account', { w: 170 }),
      G('log', 'plain', 920, 60, 260, 380, 'Log archive account'),
      I('bucket', 965, 210, BUCKET, 'Central log bucket', 'locked-down bucket policy', { w: 170 }),
      N('n', 0, 520, 500, 'Members cannot turn off or change the organization trail.'),
    ],
    edges: [
      E('a1', 'mgmt', '1. API calls + resource changes'),
      E('a2', 'mgmt', '1. API calls + resource changes'),
      E('trail', 'bucket', '2. log files'),
      E('config', 'bucket', '2. config history'),
    ],
  },

  // ---------------- Control Tower ----------------
  {
    id: 'control-tower-landing-zone',
    serviceId: 'control-tower',
    title: 'Control Tower landing zone: accounts, OUs and controls',
    caption:
      'Control Tower builds a landing zone on top of AWS Organizations. It makes a Security OU with a Log Archive account (all logs) and an Audit account (security team). ' +
      'Account Factory creates new, pre-configured accounts. Preventive controls are SCPs that block actions; detective controls are AWS Config rules that flag drift. ' +
      'Exam hint: "set up and govern many accounts with best practices" -> Control Tower.',
    nodes: [
      G('org', 'cloud', 0, 0, 1150, 660, 'Landing zone (AWS Organization)'),
      G('mg', 'plain', 20, 50, 220, 426, 'Management account'),
      I('ct', 50, 110, 'Arch_AWS-Control-Tower', 'Control Tower', 'dashboard'),
      I('af', 50, 340, 'Arch_AWS-Service-Catalog', 'Account Factory', 'new accounts, template'),
      G('sec', 'plain', 380, 50, 440, 220, 'Security OU'),
      I('logarch', 410, 120, ACCOUNT, 'Log Archive account', 'CloudTrail + Config logs', { w: 180 }),
      I('audit', 620, 120, ACCOUNT, 'Audit account', 'security team access', { w: 180 }),
      G('wl', 'plain', 380, 310, 440, 196, 'Workloads OU'),
      I('w1', 420, 370, ACCOUNT, 'Prod account'),
      I('w2', 640, 370, ACCOUNT, 'Dev account'),
      I('prev', 920, 200, 'Arch_AWS-Organizations', 'Preventive control', 'SCP: deny other regions', { w: 190 }),
      I('det', 920, 520, 'Arch_AWS-Config', 'Detective control', 'Config rule: untagged -> SNS', { w: 190 }),
    ],
    edges: [
      E('ct', 'sec', 'sets up'),
      E('af', 'wl', 'vends accounts'),
      E('prev', 'wl', 'blocks', { tone: 'bad', from: 'l', to: 'r' }),
      E('det', 'wl', 'detects', { dashed: true, from: 'l', to: 'b' }),
    ],
  },

  // ---------------- Directory Service ----------------
  {
    id: 'ds-ad-options',
    serviceId: 'directory-service',
    title: 'AD Connector vs AWS Managed Microsoft AD',
    caption:
      'AD Connector is only a proxy: logins go back to the on-prem AD, and no users are stored in AWS. ' +
      'AWS Managed Microsoft AD is a real AD in your VPC. It can have a trust with the on-prem AD, and EC2 Windows, RDS SQL Server and FSx for Windows join its domain. ' +
      'Exam hint: proxy only -> AD Connector; users in the cloud or a trust -> Managed Microsoft AD; no on-prem AD and simple needs -> Simple AD.',
    nodes: [
      G('dc', 'onprem', 0, 50, 230, 186, 'Corporate data center'),
      I('onad', 40, 100, 'Res_Servers', 'On-prem AD', 'corp.example.com'),
      G('region', 'region', 360, 0, 570, 616, 'AWS Region'),
      G('vpc', 'vpc', 380, 40, 530, 556, 'VPC'),
      I('adc', 430, 100, 'Res_AWS-Directory-Service_AD-Connector', 'AD Connector', 'proxy, stores no users', { w: 190 }),
      I('mad', 430, 320, 'Res_AWS-Directory-Service_AWS-Managed-Microsoft-AD', 'Managed Microsoft AD', 'real AD, DCs in 2 AZs', { w: 190 }),
      I('ec2', 720, 180, EC2, 'EC2 Windows', 'domain joined'),
      I('rds', 720, 320, 'Arch_Amazon-RDS', 'RDS SQL Server', 'Windows auth'),
      I('fsx', 720, 460, 'Arch_Amazon-FSx-for-WFS', 'FSx for Windows', 'file shares'),
      N('n', 0, 460, 320, 'Simple AD: standalone, cannot trust or join an on-prem AD.'),
    ],
    edges: [
      E('adc', 'onad', 'proxies logins'),
      E('mad', 'onad', 'two-way trust', { dashed: true, from: 'l', to: 'b' }),
      E('ec2', 'mad', 'join'),
      E('rds', 'mad', 'join'),
      E('fsx', 'mad', 'join'),
    ],
  },

  // ---------------- Cognito ----------------
  {
    id: 'cognito-user-pool-api',
    serviceId: 'cognito',
    title: 'Cognito user pool: sign in, then call the API with a JWT',
    caption:
      'App users sign in to a Cognito user pool (password, MFA, or Google / SAML federation) and get JWT tokens. ' +
      'The app sends the token with each call. API Gateway checks it with a Cognito authorizer; an ALB can run the Cognito login itself with an authenticate rule. ' +
      'Exam hint: user pool = who you are (sign-in). It gives no AWS credentials.',
    nodes: [
      I('idp', 0, 0, 'Res_SAML-token', 'Google / SAML IdP', 'federated sign-in', { w: 170 }),
      I('users', 0, 260, 'Res_Mobile-client', 'App users', 'web / mobile'),
      I('up', 300, 100, COGNITO, 'Cognito user pool', 'sign-in, MFA, JWT', { w: 170 }),
      I('apigw', 620, 180, 'Arch_Amazon-API-Gateway', 'API Gateway', 'Cognito authorizer', { w: 170 }),
      I('alb', 620, 400, 'Res_Elastic-Load-Balancing_Application-Load-Balancer', 'ALB', 'authenticate-cognito rule', { w: 170 }),
      I('lambda', 920, 180, LAMBDA, 'Lambda backend'),
      I('ecs', 920, 400, EC2, 'EC2 / ECS backend'),
      N('n', 300, 540, 400, 'User pool = login only. No AWS credentials here.'),
    ],
    edges: [
      E('idp', 'up', 'federate', { dashed: true, from: 'r', to: 't' }),
      E('users', 'up', '1. sign in -> JWT'),
      E('users', 'apigw', '2. request + JWT'),
      E('users', 'alb', '2. HTTPS (ALB does login)'),
      E('apigw', 'up', 'verify token', { dashed: true, tone: 'muted', from: 't', to: 'r' }),
      E('apigw', 'lambda', '3. allowed'),
      E('alb', 'ecs', '3. allowed'),
    ],
  },
  {
    id: 'cognito-identity-pool-s3',
    serviceId: 'cognito',
    title: 'Cognito identity pool: temporary AWS credentials per user',
    caption:
      'The app logs in to the user pool and gets a token. It trades that token at the identity pool for temporary IAM credentials (through STS). ' +
      'The IAM role uses the user\'s identity ID in its policy, so alice can only reach her own S3 prefix and her own DynamoDB items. ' +
      'Exam hint: app users need direct access to S3 or DynamoDB -> identity pool. Never ship AWS keys in an app.',
    nodes: [
      I('app', 0, 220, 'Res_Mobile-client', 'Mobile app', 'signed in as alice'),
      I('up', 300, 40, COGNITO, 'Cognito user pool', 'returns a token', { w: 180 }),
      I('ip', 300, 400, COGNITO, 'Cognito identity pool', 'returns temp IAM creds', { w: 180 }),
      I('role', 640, 400, ROLE, 'IAM role', 'policy uses identity ID', { w: 180 }),
      I('s3', 680, 100, S3, 'Amazon S3', 'only prefix alice/*', { w: 170 }),
      I('ddb', 960, 220, 'Arch_Amazon-DynamoDB', 'DynamoDB', 'LeadingKeys = identity ID', { w: 180 }),
      N('n', 0, 560, 420, 'Never put AWS access keys in a mobile app.'),
    ],
    edges: [
      E('app', 'up', '1. log in'),
      E('app', 'ip', '2. token -> AWS creds'),
      E('ip', 'role', 'assumes via STS', { dashed: true }),
      E('app', 's3', '3. PUT alice/photo.jpg'),
      E('app', 'ddb', '3. own items only'),
    ],
  },

  // ---------------- KMS ----------------
  {
    id: 'kms-envelope',
    serviceId: 'kms',
    title: 'Envelope encryption with a KMS data key',
    caption:
      'The app calls GenerateDataKey. KMS returns a plaintext data key and the same key encrypted under the KMS key. ' +
      'The app encrypts the data locally with the plaintext key, then throws that key away and stores the encrypted key next to the data. ' +
      'To read it, the app sends the encrypted key to KMS Decrypt. The KMS key itself never leaves KMS. Exam hint: data over 4 KB -> envelope encryption.',
    nodes: [
      I('app', 0, 160, APP, 'Your app', 'AWS Encryption SDK'),
      I('kms', 280, 0, KMS, 'KMS key', 'never leaves KMS', { w: 170 }),
      I('dk', 280, 300, DATAKEY, 'Plaintext data key', 'in memory, then deleted', { w: 170 }),
      G('store', 'plain', 680, 110, 270, 356, 'Stored together (S3 / disk)'),
      I('edk', 725, 160, DATAKEY, 'Encrypted data key', 'safe to store', { w: 170 }),
      I('enc', 725, 330, ENCDATA, 'Encrypted data', 'report.pdf', { w: 170 }),
    ],
    edges: [
      E('app', 'kms', '1. GenerateDataKey'),
      E('kms', 'dk', '2. plaintext key', { from: 'b', to: 't' }),
      E('kms', 'edk', '2. encrypted copy', { dashed: true }),
      E('dk', 'enc', '3. encrypt locally'),
    ],
  },
  {
    id: 'kms-cross-region-snapshot',
    serviceId: 'kms',
    title: 'Move an encrypted snapshot to another region or account',
    caption:
      'KMS keys belong to one region. To move an encrypted EBS volume, snapshot it, then copy the snapshot to region B and re-encrypt it with a KMS key in region B. Restore a new volume there. ' +
      'To share with another account, the snapshot must use a customer managed key whose key policy lets that account use it; the other account then copies it with its own key. RDS snapshots work the same way.',
    nodes: [
      G('ra', 'region', 0, 0, 460, 420, 'Region A (ap-southeast-1)'),
      I('vol', 270, 70, 'Res_Amazon-Elastic-Block-Store_Volume', 'EBS volume', 'encrypted, key A'),
      I('snapA', 270, 280, 'Res_Amazon-Elastic-Block-Store_Snapshot', 'Snapshot', 'still key A'),
      I('keyA', 40, 280, KMS, 'KMS key A', 'lives in region A only'),
      G('rb', 'region', 600, 0, 460, 420, 'Region B (ap-southeast-2)'),
      I('volB', 640, 70, 'Res_Amazon-Elastic-Block-Store_Volume', 'New EBS volume', 'key B'),
      I('snapB', 640, 280, 'Res_Amazon-Elastic-Block-Store_Snapshot', 'Snapshot copy', 're-encrypted, key B'),
      I('keyB', 870, 280, KMS, 'KMS key B', 'lives in region B only'),
      G('other', 'plain', 110, 470, 360, 186, 'Other account', 'same region'),
      I('snapC', 260, 520, 'Res_Amazon-Elastic-Block-Store_Snapshot', 'Shared snapshot', 'copy with own key', { w: 170 }),
      N('n', 600, 470, 460, 'Cross-account needs a customer managed key with a key policy for the other account.'),
    ],
    edges: [
      E('vol', 'snapA', '1. snapshot', { from: 'b', to: 't' }),
      E('snapA', 'snapB', '2. copy + re-encrypt'),
      E('snapB', 'volB', '3. restore', { from: 't', to: 'b' }),
      E('keyA', 'snapA', undefined, { dashed: true, tone: 'muted' }),
      E('keyB', 'snapB', undefined, { dashed: true, tone: 'muted' }),
      E('snapA', 'snapC', 'or share + key policy', { dashed: true, from: 'b', to: 't' }),
    ],
  },

  // ---------------- CloudHSM ----------------
  {
    id: 'cloudhsm-cluster',
    serviceId: 'cloudhsm',
    title: 'CloudHSM cluster across 2 AZs, used by KMS and your app',
    caption:
      'CloudHSM gives you dedicated, single-tenant HSMs in your VPC. Put at least two in different AZs; they sync keys, and the client can use any of them. ' +
      'Your app talks to them with the CloudHSM client. A KMS custom key store can keep KMS keys in your cluster, so S3, EBS and RDS can use them. ' +
      'You manage the keys and HSM users; AWS cannot see the keys. IAM only controls the cluster itself.',
    nodes: [
      G('region', 'region', 0, 0, 1030, 526, 'Region'),
      G('vpc', 'vpc', 20, 40, 600, 446, 'Your VPC'),
      I('app', 215, 90, APP, 'Your app', 'CloudHSM client', { w: 190 }),
      G('aza', 'az', 40, 270, 230, 186, 'AZ a'),
      I('hsm1', 80, 320, 'Arch_AWS-CloudHSM', 'HSM 1', 'cluster member'),
      G('azb', 'az', 370, 270, 230, 186, 'AZ b'),
      I('hsm2', 410, 320, 'Arch_AWS-CloudHSM', 'HSM 2', 'cluster member'),
      I('svc', 790, 110, S3, 'S3 / EBS / RDS', 'encrypt with that key', { w: 200 }),
      I('kms', 790, 320, KMS, 'KMS custom key store', 'keys live in your HSMs', { w: 200 }),
      N('n', 0, 560, 600, 'You own the keys. AWS cannot see them. IAM only manages the cluster.'),
    ],
    edges: [
      E('app', 'hsm1', 'crypto calls', { from: 'b', to: 't' }),
      E('app', 'hsm2', 'or any HSM', { dashed: true, from: 'b', to: 't' }),
      E('hsm1', 'hsm2', 'keys synced', { dashed: true }),
      E('svc', 'kms', 'KMS API', { from: 'b', to: 't' }),
      E('kms', 'hsm2', 'key operations'),
    ],
  },

  // ---------------- ACM ----------------
  {
    id: 'acm-tls-termination',
    serviceId: 'acm',
    title: 'ACM certificates on CloudFront and an ALB',
    caption:
      'Users connect over HTTPS. The ALB uses an ACM certificate from its own region; CloudFront can only use one from us-east-1. ' +
      'Public ACM certificates are free and renew themselves (easiest with DNS validation). Imported certificates do not renew. ' +
      'You cannot install an ACM public certificate on an EC2 instance; let the load balancer end TLS.',
    nodes: [
      I('users', 0, 320, 'Res_Users', 'Users', 'browsers'),
      I('cf', 350, 60, 'Arch_Amazon-CloudFront', 'CloudFront', 'HTTPS at the edge'),
      G('ue', 'region', 630, 0, 260, 196, 'us-east-1'),
      I('acm1', 680, 60, 'Arch_AWS-Certificate-Manager', 'ACM certificate', 'for CloudFront', { w: 170 }),
      G('rg', 'region', 200, 260, 640, 356, 'ap-southeast-1'),
      I('alb', 350, 320, 'Res_Elastic-Load-Balancing_Application-Load-Balancer', 'ALB', 'HTTPS listener'),
      I('ec2', 650, 320, EC2, 'EC2 targets', 'plain HTTP inside VPC'),
      I('acm2', 350, 480, 'Arch_AWS-Certificate-Manager', 'ACM certificate', 'same region as ALB'),
      N('n', 900, 480, 300, 'Public ACM certs are free and auto-renew. Imported certs do not.'),
    ],
    edges: [
      E('users', 'cf', '1. HTTPS', { from: 't', to: 'l' }),
      E('users', 'alb', 'or HTTPS direct', { dashed: true }),
      E('cf', 'alb', '2. to origin', { from: 'b', to: 't' }),
      E('alb', 'ec2', '3. HTTP'),
      E('acm1', 'cf', 'attached', { dashed: true, tone: 'muted' }),
      E('acm2', 'alb', 'attached', { dashed: true, tone: 'muted', from: 't', to: 'b' }),
      E('acm2', 'ec2', 'cannot install on EC2', { dashed: true, tone: 'bad', from: 'r', to: 'b' }),
    ],
  },

  // ---------------- Secrets Manager ----------------
  {
    id: 'secrets-rotation',
    serviceId: 'secrets-manager',
    title: 'Secrets Manager: DB password with automatic rotation',
    caption:
      'The app reads the database password from Secrets Manager at run time, so nothing sits in code. ' +
      'On a schedule, a rotation Lambda makes a new password, sets it in RDS and saves it as the new secret version. KMS encrypts the secret. ' +
      'A replica in another region helps disaster recovery. Exam hint: rotation or RDS integration -> Secrets Manager, not Parameter Store.',
    nodes: [
      G('ra', 'region', 0, 0, 800, 520, 'Region A'),
      I('app', 40, 180, EC2, 'App', 'no password in code'),
      I('sm', 320, 180, 'Arch_AWS-Secrets-Manager', 'Secret: prod/db', 'username + password', { w: 170 }),
      I('kms', 620, 50, KMS, 'KMS key', 'encrypts the secret'),
      I('rot', 320, 380, LAMBDA, 'Rotation Lambda', 'every 30 days', { w: 170 }),
      I('rds', 40, 380, 'Arch_Amazon-RDS', 'RDS MySQL', 'password changed'),
      G('rb', 'region', 860, 130, 300, 186, 'Region B'),
      I('rep', 925, 180, 'Arch_AWS-Secrets-Manager', 'Replica secret', 'own KMS key, kept in sync', { w: 170 }),
    ],
    edges: [
      E('app', 'sm', '1. GetSecretValue'),
      E('app', 'rds', '2. connect', { from: 'b', to: 't' }),
      E('sm', 'rot', 'schedule triggers', { from: 'b', to: 't' }),
      E('rot', 'rds', 'set new password'),
      E('kms', 'sm', 'encrypts', { dashed: true, tone: 'muted', from: 'l', to: 't' }),
      E('sm', 'rep', 'replicate', { dashed: true }),
    ],
  },

  // ---------------- GuardDuty ----------------
  {
    id: 'guardduty-response',
    serviceId: 'guardduty',
    title: 'GuardDuty finding -> EventBridge -> auto response',
    caption:
      'GuardDuty reads CloudTrail events, VPC Flow Logs and DNS logs by itself, with no agent. Machine learning and threat lists turn odd activity into a finding, such as crypto mining. ' +
      'Each finding is an EventBridge event. A rule can run Lambda to isolate the instance and notify the team through SNS.',
    nodes: [
      I('ct', 0, 0, 'Arch_AWS-CloudTrail', 'CloudTrail events', 'API calls, S3 data events', { w: 170 }),
      I('fl', 0, 170, 'Res_Amazon-VPC_Flow-Logs', 'VPC Flow Logs', 'odd traffic, bad IPs', { w: 170 }),
      I('dns', 0, 340, 'Res_Amazon-Route-53_Resolver-Query-Logging', 'DNS logs', 'data hidden in DNS', { w: 170 }),
      I('gd', 290, 170, 'Arch_Amazon-GuardDuty', 'GuardDuty', 'ML + threat intel', { w: 170 }),
      I('find', 560, 170, FINDING, 'Finding', 'e.g. crypto mining on EC2', { w: 180 }),
      I('eb', 840, 170, 'Res_Amazon-EventBridge_Rule', 'EventBridge rule', 'match finding type', { w: 170 }),
      I('lambda', 1110, 170, LAMBDA, 'Lambda', 'isolate the instance'),
      I('sns', 840, 360, SNS, 'SNS topic', 'email security team'),
      I('ec2', 1110, 360, EC2, 'EC2 instance', 'quarantine SG', { tone: 'bad' }),
      N('n', 0, 490, 420, 'No agent, no log setup: GuardDuty reads these sources itself.'),
    ],
    edges: [
      E('ct', 'gd'),
      E('fl', 'gd'),
      E('dns', 'gd'),
      E('gd', 'find', '1. detects'),
      E('find', 'eb', '2. event'),
      E('eb', 'lambda', '3a. invoke'),
      E('eb', 'sns', '3b. alert'),
      E('lambda', 'ec2', 'swap SG'),
    ],
  },

  // ---------------- Inspector ----------------
  {
    id: 'inspector-scan',
    serviceId: 'inspector',
    title: 'Inspector: continuous scans of EC2, ECR images and Lambda',
    caption:
      'Inspector scans EC2 instances (through the SSM agent), container images in ECR (on push) and Lambda functions. ' +
      'It finds known CVEs in packages and, for EC2, unintended network reachability. Scans re-run when the CVE database changes, and each finding gets a risk score. ' +
      'Findings go to Security Hub and EventBridge. Exam hint: Inspector covers only these three, not S3 or RDS.',
    nodes: [
      I('ec2', 0, 0, EC2, 'EC2 instances', 'via SSM agent'),
      I('ecr', 0, 170, 'Res_Amazon-Elastic-Container-Registry_Image', 'ECR images', 'scanned on push'),
      I('lam', 0, 340, LAMBDA, 'Lambda functions', 'code + dependencies'),
      I('insp', 290, 170, 'Arch_Amazon-Inspector', 'Inspector', 'continuous, risk score', { w: 170 }),
      I('find', 570, 170, FINDING, 'Findings', 'CVEs, network reachability', { w: 180 }),
      I('hub', 870, 40, HUB, 'Security Hub', 'one security view', { w: 170 }),
      I('eb', 870, 300, EB, 'EventBridge', 'rule -> Lambda / SNS', { w: 170 }),
      N('n', 0, 490, 420, 'Inspector scans only EC2, ECR images and Lambda.'),
    ],
    edges: [
      E('ec2', 'insp', 'SSM agent'),
      E('ecr', 'insp', 'image push'),
      E('lam', 'insp', 'deploy'),
      E('insp', 'find', '1. findings'),
      E('find', 'hub', '2. report'),
      E('find', 'eb', '2. event'),
    ],
  },

  // ---------------- Macie ----------------
  {
    id: 'macie-pii',
    serviceId: 'macie',
    title: 'Macie: find PII in S3 buckets and alert',
    caption:
      'Macie scans the S3 buckets you choose, using machine learning and pattern matching. When it finds sensitive data such as credit card numbers or passport IDs, it creates a finding. ' +
      'Findings go to EventBridge, where a rule can alert the data owner through SNS or start a Lambda fix. They can also go to Security Hub. ' +
      'Exam hint: "find PII in S3" -> Macie.',
    nodes: [
      I('b1', 0, 40, BUCKET, 'customer-uploads', 'S3 bucket'),
      I('b2', 0, 220, BUCKET, 'app-exports', 'S3 bucket'),
      I('macie', 300, 130, 'Arch_Amazon-Macie', 'Macie', 'ML + pattern matching', { w: 170 }),
      I('find', 580, 130, FINDING, 'Finding: PII', 'e.g. credit card numbers', { w: 180 }),
      I('eb', 880, 130, EB, 'EventBridge', 'rule on finding', { w: 170 }),
      I('sns', 1160, 130, SNS, 'SNS topic', 'alert data owner'),
      I('hub', 580, 340, HUB, 'Security Hub', 'all findings in one place', { w: 180 }),
      N('n', 0, 400, 340, 'Sensitive data in S3 -> Macie. It looks at S3 only.'),
    ],
    edges: [
      E('b1', 'macie', 'scan'),
      E('b2', 'macie', 'scan'),
      E('macie', 'find', '1. finds PII'),
      E('find', 'eb', '2. event'),
      E('eb', 'sns', '3. notify'),
      E('find', 'hub', 'also sent', { dashed: true, from: 'b', to: 't' }),
    ],
  },
  // ---------------- Built on (behind the scenes) ----------------
  {
    id: 'built-sts-hub',
    serviceId: 'iam',
    title: 'Behind roles and federation: AWS STS hands out temporary keys',
    caption:
      'Many features give out AWS keys, but they all get them from the same place: AWS STS (Security Token Service). ' +
      'An EC2 role, a role switch into another account, an Identity Center sign-in, a Cognito identity pool and SAML / OIDC federation all end with STS returning temporary keys. ' +
      'The keys expire by themselves, so nothing long-term is stored. Exam hint: "no long-term access keys" -> use a role, which means STS temporary credentials.',
    nodes: [
      I('ec2', 0, 0, EC2, 'EC2 instance role', 'via instance profile', { w: 180 }),
      I('xacct', 0, 150, 'Res_User', 'Cross-account user', 'calls AssumeRole', { w: 180 }),
      I('idc', 0, 300, 'Arch_AWS-IAM-Identity-Center', 'Identity Center user', 'permission set = a role', { w: 180 }),
      I('cog', 0, 450, COGNITO, 'Cognito identity pool', 'app login token', { w: 180 }),
      I('saml', 0, 600, 'Res_SAML-token', 'SAML / OIDC login', 'corporate or web IdP', { w: 180 }),
      I('sts', 400, 300, STS, 'AWS STS', 'checks the role trust policy', { w: 180 }),
      I('tmp', 720, 300, TMP, 'Temporary credentials', 'key + secret + token, expire', { w: 190 }),
      I('api', 1050, 300, S3, 'AWS APIs', 'S3, DynamoDB, ...'),
      N('n', 400, 470, 340, 'No STS card on the map: it works behind IAM roles. Every role gives temporary keys.'),
    ],
    edges: [
      E('ec2', 'sts', undefined, { from: 'r', to: 'l' }),
      E('xacct', 'sts', undefined, { from: 'r', to: 'l' }),
      E('idc', 'sts', 'assume a role', { from: 'r', to: 'l' }),
      E('cog', 'sts', undefined, { from: 'r', to: 'l' }),
      E('saml', 'sts', undefined, { from: 'r', to: 'l' }),
      E('sts', 'tmp', 'issues'),
      E('tmp', 'api', 'signed calls'),
    ],
  },
  {
    id: 'built-kms-hub',
    serviceId: 'kms',
    title: 'Behind AWS encryption: services ask KMS, KMS keys sit in HSMs',
    caption:
      'S3, EBS, RDS and Secrets Manager do not encrypt with the KMS key directly. They ask KMS for a data key, encrypt your data with it, and keep only the encrypted copy of that data key (envelope encryption). ' +
      'Parameter Store SecureString also uses KMS (standard parameters directly, advanced ones with a data key). The KMS key itself lives in AWS-run HSMs and never leaves KMS unencrypted. ' +
      'Exam hint: encryption at rest for S3, EBS, RDS or secrets -> a KMS key, with envelope encryption under the hood.',
    nodes: [
      I('s3', 0, 0, S3, 'S3 (SSE-KMS)', 'data key per object', { w: 180 }),
      I('ebs', 0, 140, 'Arch_Amazon-Elastic-Block-Store', 'EBS volume', 'data key per volume', { w: 180 }),
      I('rds', 0, 280, 'Arch_Amazon-RDS', 'RDS database', 'envelope encryption', { w: 180 }),
      I('sm', 0, 420, 'Arch_AWS-Secrets-Manager', 'Secrets Manager', 'data key per secret value', { w: 180 }),
      I('ps', 0, 560, 'Arch_AWS-Systems-Manager', 'Parameter Store', 'SecureString parameter', { w: 180 }),
      I('kms', 400, 280, KMS, 'KMS key', 'never leaves KMS unencrypted', { w: 190 }),
      I('hsm', 730, 280, 'Arch_AWS-CloudHSM', 'KMS hardware (HSMs)', 'FIPS 140-3 Level 3, run by AWS', { w: 200 }),
      N('n', 400, 450, 330, 'The data key encrypts your data. The KMS key only encrypts data keys.'),
    ],
    edges: [
      E('s3', 'kms', 'data key', { from: 'r', to: 'l' }),
      E('ebs', 'kms', undefined, { from: 'r', to: 'l' }),
      E('rds', 'kms', undefined, { from: 'r', to: 'l' }),
      E('sm', 'kms', undefined, { from: 'r', to: 'l' }),
      E('ps', 'kms', 'Encrypt / data key', { from: 'r', to: 'l' }),
      E('kms', 'hsm', 'protected by'),
    ],
  },
];
