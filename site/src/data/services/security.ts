import type { Service } from '../../types';

export const securityServices: Service[] = [
  // ---------- Identity ----------
  {
    id: 'iam',
    name: 'AWS Identity and Access Management',
    short: 'IAM',
    icon: 'Arch_AWS-Identity-and-Access-Management',
    job: 'security',
    home: 'global',
    status: 'full',
    notes: 'IAM',
    aliases: ['users', 'groups', 'roles', 'policies', 'permission boundary', 'policy evaluation', 'MFA', 'credentials report', 'access advisor'],
    oneLine: 'Who can do what in your AWS account. You create users, groups and roles, and give them permissions with JSON policies.',
    where:
      'A global service: no Region to pick. A user, group or role you create works in every Region. ' +
      'It covers one account. To control many accounts, add AWS Organizations on top.',
    builtOn: {
      text: 'Roles and federation run on AWS STS (Security Token Service), which hands out temporary keys that expire by themselves. EC2 roles, cross-account role switches, SAML / web login, Identity Center and Cognito identity pools all get keys this way.',
      parts: [{ name: 'AWS STS' }, { name: 'IAM role' }, { name: 'EC2 instance profile', serviceId: 'ec2' }, { name: 'IAM Identity Center', serviceId: 'identity-center' }, { name: 'Cognito identity pool', serviceId: 'cognito' }],
      diagrams: ['built-sts-hub'],
    },
    variants: [
      {
        title: 'Identities',
        rows: [
          { name: 'Root user', pick: 'Only to set up the account and a few root-only tasks', note: 'Made with the account. Full power. Protect with MFA, then stop using it' },
          { name: 'IAM user', pick: 'One real person who needs long-term sign-in', note: 'One user = one person. Never share users or access keys' },
          { name: 'IAM group', pick: 'Give the same permissions to many users at once', note: 'Holds users only, never other groups. A user can be in many groups, or none' },
          { name: 'IAM role', pick: 'An AWS service (EC2, Lambda, CloudFormation) or another account acts for you', note: 'Has permission policies + a trust policy (who may assume it). Gives temporary credentials, no access keys' },
          { name: 'Instance profile', pick: 'How an EC2 instance carries a role', note: 'Holds exactly one role (cannot raise). Console makes it for you, same name as the role' },
        ],
      },
      {
        title: 'Policy types',
        rows: [
          { name: 'Identity-based policy (managed)', pick: 'Reusable permissions attached to users, groups or roles', note: 'AWS managed (e.g. AdministratorAccess) or customer managed' },
          { name: 'Inline policy', pick: 'Permissions for one single user, group or role only', note: 'Lives inside that identity. Deleted with it' },
          { name: 'Resource-based policy', pick: 'Let another account or service reach a resource, e.g. S3 bucket policy', note: 'Has a "Principal". Exists on S3, SNS, SQS, Lambda, KMS and more' },
          { name: 'Permission boundary', pick: 'Cap the maximum permissions of one user or role; lets admins safely delegate creating users and roles', note: 'Users and roles only, not groups. Grants nothing by itself. Result = identity policy AND boundary' },
          { name: 'Service control policy', short: 'SCP', pick: 'Cap permissions for whole accounts in an organization', note: 'Set in AWS Organizations. Grants nothing by itself' },
          { name: 'Session policy', pick: 'Limit one assumed-role session further', note: 'Passed when you assume a role. Last step in evaluation' },
        ],
      },
      {
        title: 'Cross-account access',
        rows: [
          { name: 'Resource-based policy', pick: 'Caller must keep its own permissions, e.g. read DynamoDB in account A and write S3 in account B', note: 'No role switch. Caller keeps its own rights' },
          { name: 'Assume an IAM role', pick: 'Caller works fully inside the other account', note: 'You give up your original permissions while in the role' },
        ],
      },
      {
        title: 'Useful condition keys',
        rows: [
          { name: 'aws:SourceIp', pick: 'Allow calls only from your company IP range' },
          { name: 'aws:RequestedRegion', pick: 'Block API calls to other Regions', note: 'Often put in an SCP for the whole organization' },
          { name: 'ec2:ResourceTag / aws:PrincipalTag', pick: 'Match tags on the resource or on the caller (tag-based access)' },
          { name: 'aws:MultiFactorAuthPresent', pick: 'Force MFA, e.g. deny stop/terminate without MFA' },
          { name: 'aws:PrincipalOrgID', pick: 'In a resource policy, allow only accounts in your organization' },
          { name: 'aws:SecureTransport', pick: 'Deny plain HTTP, e.g. force HTTPS on an S3 bucket' },
        ],
      },
      {
        title: 'MFA devices',
        rows: [
          { name: 'Virtual MFA app', pick: 'Phone app, e.g. Google Authenticator or Authy', note: 'One app can hold codes for many users' },
          { name: 'U2F / FIDO security key', pick: 'Physical key, e.g. YubiKey (third party)', note: 'One key can serve many root and IAM users' },
          { name: 'Hardware key fob', pick: 'Code device, e.g. Gemalto (third party)' },
          { name: 'GovCloud key fob', pick: 'AWS GovCloud (US) only', note: 'From SurePassID (third party)' },
        ],
      },
      {
        title: 'Security tools',
        rows: [
          { name: 'IAM Credentials Report', pick: 'Audit all users of the account at once', note: 'Account level. CSV: passwords, MFA, access key age and last use' },
          { name: 'IAM Access Advisor', pick: 'Trim permissions one user does not use', note: 'User level. Shows each service the user may use and when last used' },
          { name: 'IAM Access Analyzer', pick: 'Find resources reachable from outside your account or organization', note: 'Automated reasoning on resource policies (S3, KMS keys, SNS, roles). Also validates policies. Audits only, cannot react to uploads' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'IAM Identity Center', serviceId: 'identity-center', diff: 'One login for people across many accounts. IAM users live in one account.' },
      { name: 'Amazon Cognito', serviceId: 'cognito', diff: 'Logins for your app\'s customers (outside AWS). IAM is for your own staff and services.' },
      { name: 'Service control policy', serviceId: 'organizations', diff: 'Same JSON style, but set in Organizations for whole accounts. It never grants, only limits.' },
      { name: 'Access Analyzer vs Access Advisor', diff: 'Analyzer = who outside can reach my resources, and checks policies. Advisor = which services one user really used, and when.' },
    ],
    numbers: [
      { label: 'Policy language version', value: '2012-10-17' },
      { label: 'MFA devices per user', value: 'up to 8' },
      { label: 'Group nesting', value: 'none: groups hold users only' },
      { label: 'Evaluation order', value: 'explicit Deny -> SCP -> resource policy -> identity policy -> boundary -> session policy' },
      { label: 'No matching Allow', value: 'implicit deny' },
      { label: 'Roles per instance profile', value: '1 (cannot raise)' },
    ],
    tips: [
      'Explicit Deny always wins. No Allow at all = denied.',
      'Give EC2 or Lambda access to AWS with an IAM role, never access keys.',
      'Permission boundary works on users and roles, not groups. Both boundary and policy must allow. Delegate user/role creation safely = boundary.',
      'Account-wide CSV of all users = Credentials Report. One user\'s unused services = Access Advisor. Resources shared outside the account = Access Analyzer.',
      'Cross-account and caller must keep its own rights = resource-based policy, not a role.',
      'Cross-account: identity policy AND resource policy must both allow. Same account: identity policy alone is enough.',
      'EC2 role = service role (trust policy names EC2), passed in an instance profile holding exactly one role.',
      'S3 policy: s3:ListBucket uses the bucket ARN, object actions need "bucket/*".',
      'Least privilege: give only what is needed.',
    ],
    diagrams: ['iam-ec2-role', 'iam-cross-account', 'iam-policy-evaluation'],
    links: [
      { to: 'identity-center', kind: 'alternative', label: 'staff login' },
      { to: 'cognito', kind: 'alternative', label: 'app user login' },
    ],
  },
  {
    id: 'identity-center',
    name: 'AWS IAM Identity Center',
    icon: 'Arch_AWS-IAM-Identity-Center',
    job: 'security',
    home: 'global',
    status: 'full',
    notes: 'Organizations & Identity Federation',
    aliases: ['AWS SSO', 'AWS Single Sign-On', 'SSO', 'permission sets'],
    touches: [
      { scope: 'onprem', why: 'Can use your own Active Directory or an outside IdP (Okta, OneLogin) as the user source' },
    ],
    oneLine: 'One login for people into all accounts of your organization, plus SAML 2.0 business apps and EC2 Windows instances.',
    where:
      'Set up in the management account of AWS Organizations. You turn it on in one Region, ' +
      'but users reach every account and Region they are given. Was called AWS Single Sign-On (AWS SSO).',
    builtOn: {
      text: 'Each permission set becomes an IAM role in every account you assign it to. Signing in to an account means assuming that role, so users get temporary keys only.',
      parts: [{ name: 'IAM role', serviceId: 'iam' }, { name: 'AWS STS', serviceId: 'iam' }],
      diagrams: ['built-sts-hub'],
    },
    variants: [
      {
        title: 'Where users come from (identity source)',
        rows: [
          { name: 'Identity Center directory', pick: 'No existing directory: create users and groups right here' },
          { name: 'Active Directory', pick: 'Users already live in Microsoft AD', note: 'AWS Managed Microsoft AD works out of the box. On-prem AD: two-way trust with Managed AD, or AD Connector (a bit more latency)' },
          { name: 'External identity provider', pick: 'Users live in Okta, OneLogin, Microsoft Entra ID, etc.', note: 'Connected with SAML 2.0' },
        ],
      },
      {
        title: 'What a user can reach',
        rows: [
          { name: 'Permission set', pick: 'Give a group a set of policies in chosen accounts', note: 'Identity Center makes a matching IAM role in each account. E.g. devs: admin on dev accounts, read-only on prod' },
          { name: 'Application assignment', pick: 'Single sign-on to SAML 2.0 apps (Salesforce, Box, Microsoft 365)' },
          { name: 'Attribute-based access control', short: 'ABAC', pick: 'Access by user attributes (cost center, title, locale)', note: 'Define permission sets once, change access by changing attributes' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS IAM', serviceId: 'iam', diff: 'IAM users belong to one account. Identity Center gives one login across many accounts.' },
      { name: 'Amazon Cognito', serviceId: 'cognito', diff: 'For customers of your web/mobile app, not for your staff.' },
      { name: 'AWS Directory Service', serviceId: 'directory-service', diff: 'Runs or connects Active Directory. Identity Center can use it as its user source.' },
    ],
    tips: [
      '"One login to many AWS accounts" -> IAM Identity Center.',
      'Old name AWS SSO still shows up in questions.',
      'Permission sets turn into IAM roles in each target account.',
      'Users in on-prem AD: Managed Microsoft AD with two-way trust, or AD Connector.',
    ],
    diagrams: ['identity-center-sso'],
    links: [
      { to: 'organizations', kind: 'uses', label: 'all accounts' },
      { to: 'directory-service', kind: 'uses', label: 'AD users' },
      { to: 'iam', kind: 'uses', label: 'roles per account' },
    ],
  },
  {
    id: 'organizations',
    name: 'AWS Organizations',
    icon: 'Arch_AWS-Organizations',
    job: 'security',
    home: 'global',
    status: 'full',
    notes: 'Organizations & Identity Federation',
    aliases: ['SCP', 'service control policy', 'OU', 'organizational unit', 'consolidated billing', 'tag policies', 'management account', 'master account'],
    oneLine: 'Group many AWS accounts under one management account. One bill, shared discounts, and guardrails (SCPs) on every account.',
    where:
      'A global service. One management account plus member accounts. ' +
      'An account can be in only one organization. Accounts are grouped in organizational units (OUs) under a root.',
    variants: [
      {
        title: 'Parts of an organization',
        rows: [
          { name: 'Management account', pick: 'Pays the bill and runs the organization', note: 'Was "master account". SCPs never limit it' },
          { name: 'Member account', pick: 'Each workload, team or environment', note: 'Better isolation than many VPCs in one account' },
          { name: 'Organizational unit', short: 'OU', pick: 'Group accounts by business unit, environment (prod/test/dev) or project', note: 'OUs can be nested. Policies set on an OU apply to all accounts below' },
        ],
      },
      {
        title: 'Policy types',
        rows: [
          { name: 'Service control policy', short: 'SCP', pick: 'Limit what users and roles in member accounts can do (even their root user)', note: 'Never grants rights. Needs an Allow at every level (root, each OU, account). A Deny at any level wins' },
          { name: 'SCP deny list', pick: 'Allow all (FullAWSAccess), then deny a few services' },
          { name: 'SCP allow list', pick: 'Allow only named services, e.g. only EC2 and CloudWatch' },
          { name: 'Tag policy', pick: 'Same tag keys and allowed values in every account', note: 'Audit and report on tags. Can block non-compliant tagging. No effect on untagged resources' },
        ],
      },
      {
        title: 'Billing benefits',
        rows: [
          { name: 'Consolidated billing', pick: 'One payment method for all accounts', note: 'Paid by the management account' },
          { name: 'Aggregated usage pricing', pick: 'Volume discounts (EC2, S3) from total use of all accounts' },
          { name: 'Shared RI and Savings Plans', pick: 'A discount bought in one account helps the others' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Control Tower', serviceId: 'control-tower', diff: 'Builds a best-practice multi-account setup on top of Organizations, with ready-made controls.' },
      { name: 'IAM permission boundary', serviceId: 'iam', diff: 'Caps one user or role. An SCP caps a whole account or OU.' },
      { name: 'AWS Resource Access Manager', serviceId: 'ram', diff: 'Shares resources (subnets, Transit Gateway) between accounts. Organizations governs the accounts.' },
    ],
    numbers: [
      { label: 'Organizations per account', value: '1' },
      { label: 'SCP effect on management account', value: 'none' },
    ],
    tips: [
      'SCP never applies to the management account, and never grants permissions.',
      'Effective permission = SCP AND identity policy (AND boundary if set). Deny anywhere wins.',
      'Restrict Regions for all accounts = SCP with aws:RequestedRegion.',
      '"Keep tags consistent across accounts" -> tag policies.',
      'Central logging: organization CloudTrail trail to one S3 bucket in a logging account.',
      'Resource policy "only my organization" -> condition aws:PrincipalOrgID.',
    ],
    diagrams: ['org-ou-scp', 'org-central-logging'],
    links: [
      { to: 'iam', kind: 'protects', label: 'SCP limits' },
      { to: 'cloudtrail', kind: 'uses', label: 'org-wide trail' },
    ],
  },
  {
    id: 'control-tower',
    name: 'AWS Control Tower',
    icon: 'Arch_AWS-Control-Tower',
    job: 'security',
    home: 'global',
    status: 'full',
    notes: 'Organizations & Identity Federation',
    aliases: ['guardrails', 'landing zone', 'Account Factory', 'controls'],
    oneLine: 'Sets up and runs a secure, best-practice multi-account setup for you, with rules (guardrails) and a compliance dashboard.',
    where:
      'Works across the whole organization from the management account. ' +
      'It uses AWS Organizations to create accounts. You pick which Regions it governs.',
    builtOn: {
      text: 'Control Tower drives other services for you. Organizations holds the accounts, SCPs block, AWS Config rules detect, and CloudFormation StackSets set up each account.',
      parts: [{ name: 'AWS Organizations + SCPs', serviceId: 'organizations' }, { name: 'AWS Config rules', serviceId: 'config' }, { name: 'CloudFormation StackSets', serviceId: 'cloudformation' }, { name: 'Service Catalog (Account Factory)', serviceId: 'service-catalog' }, { name: 'IAM Identity Center', serviceId: 'identity-center' }, { name: 'CloudTrail', serviceId: 'cloudtrail' }],
      diagrams: ['control-tower-landing-zone'],
    },
    variants: [
      {
        title: 'Guardrails (now called controls)',
        rows: [
          { name: 'Preventive', pick: 'Stop a bad action before it happens, e.g. allow only us-east-1 and eu-west-2', note: 'Built with SCPs in Organizations' },
          { name: 'Detective', pick: 'Find rule breaks after the fact, e.g. untagged resources', note: 'Built with AWS Config rules. Non-compliance -> SNS -> admin or Lambda fix' },
          { name: 'Proactive', pick: 'Check resources before CloudFormation creates them', note: 'Built with CloudFormation hooks. Not in the lecture' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Organizations', serviceId: 'organizations', diff: 'The base layer: accounts, OUs, SCPs. Control Tower automates it with best practices.' },
      { name: 'AWS Config', serviceId: 'config', diff: 'Rules in one account/Region. Control Tower deploys Config rules as detective controls everywhere.' },
    ],
    tips: [
      '"Set up a secure multi-account environment quickly, best practices" -> Control Tower.',
      'Preventive guardrail = SCP. Detective guardrail = AWS Config.',
      'Control Tower = Organizations + guardrails + dashboard.',
    ],
    diagrams: ['control-tower-landing-zone'],
    links: [
      { to: 'organizations', kind: 'uses', label: 'creates accounts' },
      { to: 'config', kind: 'uses', label: 'detective rules' },
      { to: 'identity-center', kind: 'uses', label: 'user access' },
    ],
  },
  {
    id: 'directory-service',
    name: 'AWS Directory Service',
    icon: 'Arch_AWS-Directory-Service',
    job: 'security',
    home: 'subnet-private',
    status: 'full',
    notes: 'Organizations & Identity Federation',
    aliases: ['Active Directory', 'AD', 'Managed Microsoft AD', 'AD Connector', 'Simple AD'],
    touches: [
      { scope: 'onprem', why: 'Trusts or proxies to your on-premises Active Directory over VPN or Direct Connect' },
      { scope: 'az', why: 'Directory servers run in two subnets in different AZs' },
    ],
    oneLine: 'Microsoft Active Directory (AD) in AWS: a real managed AD, a proxy to your own AD, or a small AD-compatible directory.',
    where:
      'Runs inside your VPC, in private subnets in two AZs. ' +
      'Active Directory = a database of users, computers and groups; domain controllers check logins.',
    builtOn: {
      text: 'AWS Managed Microsoft AD is real Microsoft Active Directory, running on Windows Server domain controllers.',
      parts: [{ name: 'Windows Server domain controllers' }, { name: 'Your VPC', serviceId: 'vpc' }],
    },
    variants: [
      {
        title: 'Directory types',
        rows: [
          { name: 'AWS Managed Microsoft AD', pick: 'Manage users in AWS, need MFA, or a two-way trust with on-prem AD', note: 'Real Microsoft AD. Standard up to ~30,000 objects, Enterprise up to ~500,000' },
          { name: 'AD Connector', pick: 'Users stay only in on-prem AD; AWS just forwards logins', note: 'A proxy. Small up to 500 users, Large up to 5,000. MFA via your existing RADIUS' },
          { name: 'Simple AD', pick: 'No on-prem AD, basic needs, low cost', note: 'AD-compatible (Samba 4), not Microsoft AD. No trust with on-prem AD, no MFA' },
          { name: 'Managed Microsoft AD Hybrid Edition', pick: 'Extend your own self-managed AD into AWS', note: 'Newer option from AWS docs, not in the lecture' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'IAM Identity Center', serviceId: 'identity-center', diff: 'Gives one login to AWS accounts and apps. It can use a directory here as its user source.' },
      { name: 'Amazon Cognito user pools', serviceId: 'cognito', diff: 'Shown in the same console list, but it is a user store for app customers, not AD.' },
    ],
    numbers: [
      { label: 'Managed AD Standard', value: 'up to ~30,000 objects' },
      { label: 'Managed AD Enterprise', value: 'up to ~500,000 objects' },
      { label: 'AD Connector Small / Large', value: 'up to 500 / 5,000 users (lecture)' },
    ],
    tips: [
      'Proxy logins to on-prem AD -> AD Connector.',
      'Users managed in AWS, MFA, trust with on-prem -> AWS Managed Microsoft AD.',
      'No on-prem AD, cheap and simple -> Simple AD.',
      'EC2 Windows instances join the domain to share logins.',
    ],
    diagrams: ['ds-ad-options'],
    links: [
      { to: 'ec2', kind: 'connects', label: 'domain join' },
      { to: 'site-to-site-vpn', kind: 'uses', label: 'reach on-prem AD' },
    ],
  },
  {
    id: 'cognito',
    name: 'Amazon Cognito',
    icon: 'Arch_Amazon-Cognito',
    job: 'security',
    home: 'region',
    status: 'full',
    notes: 'API Gateway, Step Functions & Cognito',
    aliases: ['user pool', 'identity pool', 'CUP', 'federated identities', 'social login'],
    oneLine: 'Sign-up and sign-in for your web and mobile app users, and temporary AWS credentials for them.',
    where:
      'A regional, serverless service. For users outside your AWS account (customers), ' +
      'not your staff. Keywords: hundreds of users, mobile users, social login, SAML.',
    builtOn: {
      text: 'Identity pools do not make AWS keys themselves. They turn a login token into an STS AssumeRoleWithWebIdentity call, and STS returns temporary keys for an IAM role.',
      parts: [{ name: 'AWS STS', serviceId: 'iam' }, { name: 'IAM role', serviceId: 'iam' }],
      diagrams: ['built-sts-hub'],
    },
    variants: [
      {
        title: 'The two parts',
        rows: [
          { name: 'Cognito User Pools', short: 'CUP', pick: '"Who are you?": sign-in and user directory for app users', note: 'Username/email + password, reset, email/phone check, MFA, social login (Google, Facebook). Works with API Gateway and ALB' },
          { name: 'Cognito Identity Pools', pick: '"What may you touch?": give app users temporary AWS credentials', note: 'Was "Federated Identities". Takes tokens from User Pools, social, SAML, OIDC. Calls S3/DynamoDB directly. Default role for guests' },
        ],
      },
      {
        title: 'Common setups',
        rows: [
          { name: 'User Pool + API Gateway', pick: 'Protect a REST API', note: 'App sends token, API Gateway checks it, passes the user to Lambda' },
          { name: 'User Pool + ALB', pick: 'Login in front of a web app on a load balancer', note: 'ALB checks the user and adds user headers for the backend' },
          { name: 'Identity Pool + DynamoDB', pick: 'Each user sees only their own rows', note: 'Policy condition: leading key = Cognito identity ID (row-level security)' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS IAM', serviceId: 'iam', diff: 'For people and services inside your AWS account, not app customers.' },
      { name: 'IAM Identity Center', serviceId: 'identity-center', diff: 'Staff login into AWS accounts and business apps.' },
    ],
    tips: [
      'Never put AWS access keys in a mobile app. Use Cognito Identity Pools.',
      'User Pools = authentication (who). Identity Pools = AWS access (what).',
      'Login on an ALB or API Gateway without custom code -> Cognito User Pool.',
      'Users read/write only their own DynamoDB items -> Identity Pool + leading-key condition.',
    ],
    diagrams: ['cognito-user-pool-api', 'cognito-identity-pool-s3'],
    links: [
      { to: 'api-gateway', kind: 'protects', label: 'token check' },
      { to: 'elb', kind: 'protects', label: 'ALB login' },
      { to: 'dynamodb', kind: 'uses', label: 'per-user access' },
      { to: 's3', kind: 'uses', label: 'temp credentials' },
    ],
  },

  // ---------- Encryption ----------
  {
    id: 'kms',
    name: 'AWS Key Management Service',
    short: 'KMS',
    icon: 'Arch_AWS-Key-Management-Service',
    job: 'security',
    home: 'region',
    status: 'full',
    notes: 'KMS, CloudHSM & ACM',
    aliases: ['CMK', 'customer master key', 'KMS key', 'encryption key', 'key policy', 'multi-Region key', 'mrk', 'envelope encryption', 'SSE-KMS'],
    oneLine: 'AWS creates and guards encryption keys for you. When an AWS service says "encryption", it is almost always KMS.',
    where:
      'Keys are per Region: a key cannot leave its Region (except Multi-Region keys, which are copies). ' +
      'You never see a symmetric key; you only call the KMS API. Every key use is logged in CloudTrail.',
    builtOn: {
      text: 'KMS keys live in AWS-run hardware security modules (FIPS 140-3 Level 3) and never leave KMS unencrypted. S3, EBS, RDS and Secrets Manager use envelope encryption: a data key encrypts the data, the KMS key encrypts the data key.',
      parts: [{ name: 'Hardware security modules (HSMs)' }, { name: 'S3 (SSE-KMS)', serviceId: 's3' }, { name: 'EBS volumes', serviceId: 'ebs' }, { name: 'RDS', serviceId: 'rds' }, { name: 'Secrets Manager', serviceId: 'secrets-manager' }, { name: 'Parameter Store SecureString', serviceId: 'systems-manager' }],
      diagrams: ['built-kms-hub'],
    },
    variants: [
      {
        title: 'Who owns the key',
        rows: [
          { name: 'AWS owned key', pick: 'Default encryption you never manage, e.g. SSE-S3, DynamoDB default', note: 'Free. Not visible in your account' },
          { name: 'AWS managed key', pick: 'Easy encryption for one service, no setup', note: 'Free. Named aws/<service> (aws/ebs, aws/rds). Only that service can use it. Rotates every year' },
          { name: 'Customer managed key', pick: 'You need your own key policy, rotation control, or cross-account sharing', note: '$1 per month. You create it. "CMK" in older material' },
          { name: 'Imported key material', pick: 'You must create the key material yourself', note: '$1 per month. No automatic rotation; rotate on demand or by hand with an alias' },
        ],
      },
      {
        title: 'Key types',
        rows: [
          { name: 'Symmetric', pick: 'Almost always: every AWS service uses this type', note: 'One key encrypts and decrypts. You never see it' },
          { name: 'Asymmetric', pick: 'Sign/verify, or people outside AWS must encrypt without calling KMS', note: 'Public key can be downloaded. Private key never leaves KMS' },
        ],
      },
      {
        title: 'Rotation',
        rows: [
          { name: 'AWS managed key rotation', pick: 'Nothing to do', note: 'Automatic, every year' },
          { name: 'Automatic rotation (customer managed)', pick: 'Turn on for symmetric keys made by KMS', note: 'Default every 365 days, period can be changed' },
          { name: 'On-demand rotation', pick: 'Rotate now, e.g. after a scare', note: 'Symmetric keys, including imported key material' },
          { name: 'Manual rotation (new key + alias)', pick: 'Asymmetric, HMAC or custom key store keys', note: 'Point the alias to the new key' },
        ],
      },
      {
        title: 'Key policies and sharing',
        rows: [
          { name: 'Default key policy', pick: 'Normal use inside one account', note: 'Lets the account decide with IAM policies. No key policy at all = nobody can use the key' },
          { name: 'Custom key policy', pick: 'Choose exactly who uses and who manages the key; needed for cross-account', note: 'E.g. share an encrypted EBS snapshot or AMI with another account' },
        ],
      },
      {
        title: 'Multi-Region and custom key stores',
        rows: [
          { name: 'Single-Region key', pick: 'Default, what AWS recommends', note: 'To move encrypted data to another Region, re-encrypt with a key there' },
          { name: 'Multi-Region key', pick: 'Client-side encrypt in one Region, decrypt in another with no re-encrypt', note: 'Same key ID (mrk- prefix) and key material. Not global: each copy has its own policy. E.g. DynamoDB Global Tables, Aurora Global Database' },
          { name: 'Custom key store (CloudHSM)', pick: 'Keys must live in your own CloudHSM cluster but services still use KMS', note: 'KMS calls are still logged in CloudTrail' },
        ],
      },
      {
        title: 'KMS with S3',
        rows: [
          { name: 'SSE-KMS', pick: 'Control and audit the key used for objects', note: 'Upload calls GenerateDataKey, download calls Decrypt. Busy buckets can hit the KMS quota' },
          { name: 'DSSE-KMS', pick: '"Two layers of encryption" in the question', note: 'Dual-layer. Bucket Keys not supported' },
          { name: 'S3 Bucket Key', pick: 'Cut KMS calls and cost for SSE-KMS', note: 'On by default when SSE-KMS is the bucket default' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS CloudHSM', serviceId: 'cloudhsm', diff: 'Your own single-tenant hardware; you alone control the keys. KMS is multi-tenant and uses IAM.' },
      { name: 'AWS Secrets Manager', serviceId: 'secrets-manager', diff: 'Stores and rotates secrets (passwords). KMS stores keys that encrypt them.' },
      { name: 'AWS Certificate Manager', serviceId: 'acm', diff: 'TLS certificates for HTTPS (data in flight). KMS = keys for data at rest.' },
    ],
    numbers: [
      { label: 'Customer managed key', value: '$1 per month (imported too)' },
      { label: 'AWS owned / AWS managed key', value: 'free' },
      { label: 'API calls', value: 'about $0.03 per 10,000' },
      { label: 'Automatic rotation', value: 'default 365 days; AWS managed keys every year' },
      { label: 'Request quota (symmetric)', value: '10,000/s default; 20,000 or 100,000/s in some Regions; can raise' },
      { label: 'Multi-Region key ID', value: 'starts with mrk-' },
      { label: 'Key deletion wait', value: '7 to 30 days (default 30)' },
    ],
    tips: [
      'Audit who used a key -> CloudTrail logs every KMS call.',
      'Share an encrypted snapshot/AMI across accounts -> customer managed key + key policy for the other account.',
      'Copy encrypted EBS to another Region -> copy snapshot and re-encrypt with a key in that Region.',
      'SSE-KMS throttling at high request rates -> ask for a quota increase or use S3 Bucket Keys.',
      'Encrypt in one Region, decrypt in another, same key -> Multi-Region key.',
      'Never store secrets in plain text in code; encrypt with KMS (or use Secrets Manager).',
    ],
    diagrams: ['kms-envelope', 'kms-cross-region-snapshot'],
    links: [
      { to: 's3', kind: 'protects', label: 'SSE-KMS' },
      { to: 'ebs', kind: 'protects', label: 'volume encryption' },
      { to: 'rds', kind: 'protects', label: 'DB encryption' },
      { to: 'cloudtrail', kind: 'sends', label: 'key use log' },
      { to: 'cloudhsm', kind: 'uses', label: 'custom key store' },
    ],
  },
  {
    id: 'cloudhsm',
    name: 'AWS CloudHSM',
    icon: 'Arch_AWS-CloudHSM',
    job: 'security',
    home: 'subnet-private',
    status: 'full',
    notes: 'KMS, CloudHSM & ACM',
    aliases: ['HSM', 'hardware security module'],
    touches: [
      { scope: 'az', why: 'Each HSM sits in one AZ; spread a cluster over several AZs for high availability' },
    ],
    oneLine: 'A dedicated hardware security module (HSM) in your VPC. You alone manage the keys; AWS cannot see them.',
    where:
      'Deployed in your VPC subnets. A cluster of HSMs across AZs copies keys between them. ' +
      'IAM only controls the cluster (create, delete). Keys and HSM users are managed with the CloudHSM client software.',
    variants: [
      {
        title: 'KMS vs CloudHSM',
        rows: [
          { name: 'AWS KMS', pick: 'Normal encryption, access with IAM, free tier', note: 'Multi-tenant. AWS owned, AWS managed or customer managed keys' },
          { name: 'AWS CloudHSM', pick: 'Single-tenant hardware, you must hold the keys alone', note: 'Customer managed keys only. SSL/TLS and Oracle TDE acceleration. No free tier' },
          { name: 'KMS custom key store', pick: 'Want both: AWS services use KMS, keys stay in your CloudHSM', note: 'EBS, S3, RDS then use keys from your cluster' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS KMS', serviceId: 'kms', diff: 'AWS controls the hardware and software; access through IAM. CloudHSM = you alone control keys.' },
    ],
    numbers: [
      { label: 'Validation', value: 'FIPS 140-2 or 140-3 Level 3 (FIPS-mode clusters)' },
      { label: 'Tenancy', value: 'single tenant' },
      { label: 'Free tier', value: 'none' },
    ],
    tips: [
      '"Dedicated hardware", "single tenant", "we must manage our own keys" -> CloudHSM.',
      'S3 SSE-C with keys you hold -> good fit for CloudHSM.',
      'Redshift can keep its keys in CloudHSM.',
      'Keys controlled through IAM only -> KMS, not CloudHSM.',
    ],
    diagrams: ['cloudhsm-cluster'],
    links: [
      { to: 'kms', kind: 'alternative', label: 'managed keys' },
      { to: 'redshift', kind: 'protects', label: 'key storage' },
    ],
  },
  {
    id: 'acm',
    name: 'AWS Certificate Manager',
    short: 'ACM',
    icon: 'Arch_AWS-Certificate-Manager',
    job: 'security',
    home: 'region',
    status: 'full',
    notes: 'KMS, CloudHSM & ACM',
    aliases: ['TLS certificate', 'SSL certificate', 'HTTPS', 'AWS Private CA'],
    touches: [
      { scope: 'edge', why: 'CloudFront and edge-optimized API Gateway use a certificate from us-east-1' },
    ],
    oneLine: 'Free public TLS certificates for HTTPS (encryption in flight), renewed for you.',
    where:
      'Certificates are regional: use one in the same Region as the load balancer or API. ' +
      'Exception: CloudFront and edge-optimized API Gateway need the certificate in us-east-1.',
    variants: [
      {
        title: 'Certificate kinds',
        rows: [
          { name: 'Public certificate (ACM-issued)', pick: 'HTTPS for a public site on ELB, CloudFront or API Gateway', note: 'Free. Auto-renewed (lecture: 60 days before expiry)' },
          { name: 'Private certificate', pick: 'Internal names inside your company', note: 'Comes from AWS Private Certificate Authority (paid)' },
          { name: 'Imported certificate', pick: 'Certificate bought or made outside ACM', note: 'No auto-renewal. Import a new one before it expires' },
        ],
      },
      {
        title: 'Domain validation',
        rows: [
          { name: 'DNS validation', pick: 'Preferred: renewal stays automatic', note: 'Add a CNAME record. One click with Route 53' },
          { name: 'Email validation', pick: 'You cannot change DNS', note: 'Email goes to the domain\'s contacts' },
        ],
      },
      {
        title: 'Where the certificate must live',
        rows: [
          { name: 'CloudFront', pick: 'Certificate in us-east-1' },
          { name: 'API Gateway edge-optimized', pick: 'Certificate in us-east-1', note: 'Edge-optimized goes through CloudFront' },
          { name: 'API Gateway regional / ALB / NLB', pick: 'Certificate in the same Region as the API or load balancer' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS KMS', serviceId: 'kms', diff: 'Keys for encryption at rest. ACM = certificates for encryption in flight.' },
    ],
    numbers: [
      { label: 'Public certificate', value: 'free' },
      { label: 'Expiry events to EventBridge', value: 'daily, from 45 days before (configurable)' },
      { label: 'CloudWatch metric', value: 'DaysToExpiry, per certificate' },
      { label: 'Auto-renewal', value: 'ACM-issued only; lecture says 60 days ahead (not confirmed in docs)' },
    ],
    tips: [
      'CloudFront or edge-optimized API -> certificate in us-east-1.',
      'Imported certificates do not auto-renew. Alert with a CloudWatch alarm on DaysToExpiry, EventBridge expiry events or Config rule acm-certificate-expiration-check.',
      'Easy auto-renewal -> DNS validation.',
      'ACM works with ELB, CloudFront and API Gateway, not directly on EC2.',
      'ALB: HTTPS listener with ACM cert + redirect rule HTTP -> HTTPS.',
    ],
    diagrams: ['acm-tls-termination'],
    links: [
      { to: 'elb', kind: 'protects', label: 'HTTPS cert' },
      { to: 'cloudfront', kind: 'protects', label: 'HTTPS cert (us-east-1)' },
      { to: 'api-gateway', kind: 'protects', label: 'custom domain' },
      { to: 'eventbridge', kind: 'sends', label: 'expiry events' },
    ],
  },
  {
    id: 'secrets-manager',
    name: 'AWS Secrets Manager',
    icon: 'Arch_AWS-Secrets-Manager',
    job: 'security',
    home: 'region',
    status: 'full',
    notes: 'Parameter Store & Secrets Manager',
    aliases: ['secret rotation', 'database password', 'credentials'],
    oneLine: 'Stores secrets such as database passwords and API keys, and rotates them on a schedule.',
    where: 'Regional. You can replicate a secret to other Regions, and share it with other accounts through a resource policy.',
    builtOn: {
      text: 'Each secret value is encrypted with its own data key from KMS (default key aws/secretsmanager). Rotation runs a Lambda function; managed rotation for some services needs no Lambda.',
      parts: [{ name: 'KMS', serviceId: 'kms' }, { name: 'Lambda (rotation)', serviceId: 'lambda' }],
      diagrams: ['secrets-rotation'],
    },
    variants: [
      {
        title: 'Secret types',
        rows: [
          { name: 'Database credentials', pick: 'RDS (MySQL, PostgreSQL, SQL Server), Aurora, DocumentDB, Redshift', note: 'Built-in rotation: the database password is changed too' },
          { name: 'Other secret', pick: 'API keys or any key/value or JSON text', note: 'Rotation with your own Lambda function' },
        ],
      },
      {
        title: 'Features',
        rows: [
          { name: 'Automatic rotation', pick: 'Force a new secret every X days', note: 'A Lambda function makes the new value' },
          { name: 'Multi-Region secrets', pick: 'Disaster recovery, multi-Region apps, replicated RDS', note: 'Replicas stay in sync. Promote a replica to standalone if the main Region fails' },
          { name: 'Resource policy', pick: 'Let another account read the secret', note: 'Like an S3 bucket policy' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'SSM Parameter Store', serviceId: 'systems-manager', diff: 'Config and secrets, free standard tier, hierarchy paths. No automatic rotation (only expiry policies on Advanced tier).' },
      { name: 'AWS KMS', serviceId: 'kms', diff: 'Holds encryption keys. Secrets Manager holds the secrets and uses KMS to encrypt them.' },
    ],
    numbers: [
      { label: 'Price per secret', value: '$0.40 per month' },
      { label: 'API calls', value: '$0.05 per 10,000' },
    ],
    tips: [
      '"Rotate database credentials automatically" -> Secrets Manager.',
      'RDS/Aurora password with built-in rotation -> Secrets Manager, not Parameter Store.',
      'Cheapest place for config values -> Parameter Store (Systems Manager).',
      'Parameter Store can read Secrets Manager secrets through a reference.',
    ],
    diagrams: ['secrets-rotation'],
    links: [
      { to: 'rds', kind: 'uses', label: 'rotates password' },
      { to: 'lambda', kind: 'uses', label: 'rotation function' },
      { to: 'kms', kind: 'uses', label: 'encrypts secret' },
      { to: 'systems-manager', kind: 'alternative', label: 'Parameter Store' },
    ],
  },

  // ---------- Threat detection ----------
  {
    id: 'guardduty',
    name: 'Amazon GuardDuty',
    icon: 'Arch_Amazon-GuardDuty',
    job: 'security',
    home: 'region',
    status: 'full',
    notes: 'GuardDuty, Inspector & Macie',
    aliases: ['threat detection', 'crypto mining'],
    oneLine: 'Finds threats in your account with machine learning, anomaly detection and threat lists. One click, no agents.',
    where:
      'Turned on per account per Region. It reads AWS logs itself; you do not need to enable those logs first.',
    builtOn: {
      text: 'GuardDuty reads its own copy of CloudTrail management events, VPC Flow Logs and Route 53 Resolver DNS logs. Your own log setup is not touched.',
      parts: [{ name: 'CloudTrail management events', serviceId: 'cloudtrail' }, { name: 'VPC Flow Logs', serviceId: 'vpc' }, { name: 'Route 53 Resolver DNS logs', serviceId: 'route53' }],
    },
    variants: [
      {
        title: 'What it reads',
        rows: [
          { name: 'CloudTrail management events', pick: 'Always on', note: 'Odd API calls, unauthorized deployments' },
          { name: 'CloudTrail S3 data events', pick: 'Object get/list/delete activity', note: 'S3 Protection' },
          { name: 'VPC Flow Logs', pick: 'Always on', note: 'Odd internet traffic and IP addresses' },
          { name: 'DNS logs', pick: 'Always on', note: 'Instances hiding data in DNS queries' },
          { name: 'Optional protections', pick: 'Turn on per workload', note: 'EKS audit logs and runtime monitoring, RDS/Aurora logins, EBS malware scan, Lambda network activity' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon Inspector', serviceId: 'inspector', diff: 'Finds software holes (CVEs) in EC2, ECR images, Lambda. GuardDuty finds attacks happening now.' },
      { name: 'Amazon Macie', serviceId: 'macie', diff: 'Finds sensitive data (PII) in S3.' },
      { name: 'Amazon Detective', serviceId: 'detective', diff: 'Investigates the root cause after a finding. GuardDuty raises the finding.' },
    ],
    numbers: [
      { label: 'Free trial', value: '30 days per account per Region' },
    ],
    tips: [
      '"Threat detection", "malicious activity", "compromised instance" -> GuardDuty.',
      'Cryptocurrency mining attack -> GuardDuty has a finding for it.',
      'Auto-respond to findings -> EventBridge rule -> Lambda or SNS.',
      'Inputs to remember: CloudTrail + VPC Flow Logs + DNS logs.',
    ],
    diagrams: ['guardduty-response'],
    links: [
      { to: 'cloudtrail', kind: 'uses', label: 'reads events' },
      { to: 'vpc', kind: 'uses', label: 'Flow Logs' },
      { to: 'eventbridge', kind: 'sends', label: 'findings' },
    ],
  },
  {
    id: 'inspector',
    name: 'Amazon Inspector',
    icon: 'Arch_Amazon-Inspector',
    job: 'security',
    home: 'region',
    status: 'full',
    notes: 'GuardDuty, Inspector & Macie',
    aliases: ['vulnerability scan', 'CVE'],
    oneLine: 'Keeps scanning EC2, container images in ECR and Lambda for known software holes (CVEs) and open network paths.',
    where:
      'Regional. Only three kinds of targets: EC2 instances, ECR images, Lambda functions. ' +
      'Re-scans when the CVE database changes. Each finding gets a risk score.',
    builtOn: {
      text: 'EC2 scans use the SSM Agent, so the instance must be managed by Systems Manager. Instances without the agent can be scanned agentless, from EBS snapshots.',
      parts: [{ name: 'SSM Agent', serviceId: 'systems-manager' }, { name: 'EBS snapshots', serviceId: 'ebs' }],
    },
    variants: [
      {
        title: 'What it scans',
        rows: [
          { name: 'EC2 instances', pick: 'OS/package CVEs and unintended network reachability', note: 'Uses the Systems Manager (SSM) agent. Agentless scanning also exists now' },
          { name: 'ECR container images', pick: 'Package CVEs in images', note: 'Scanned when pushed' },
          { name: 'Lambda functions', pick: 'CVEs in code and package dependencies', note: 'Checked when deployed' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon GuardDuty', serviceId: 'guardduty', diff: 'Looks for active threats in logs, not software holes.' },
      { name: 'AWS Trusted Advisor', serviceId: 'trusted-advisor', diff: 'Checks account settings (open ports, cost), not CVEs in software.' },
    ],
    tips: [
      '"Vulnerabilities", "CVE", "patch status of EC2 / container images" -> Inspector.',
      'Inspector covers EC2, ECR and Lambda only. Not S3, not RDS.',
      'Findings go to Security Hub and EventBridge.',
    ],
    diagrams: ['inspector-scan'],
    links: [
      { to: 'ec2', kind: 'protects', label: 'CVE scan' },
      { to: 'ecr', kind: 'protects', label: 'image scan' },
      { to: 'lambda', kind: 'protects', label: 'code scan' },
      { to: 'systems-manager', kind: 'uses', label: 'SSM agent' },
      { to: 'security-hub', kind: 'sends', label: 'findings' },
    ],
  },
  {
    id: 'macie',
    name: 'Amazon Macie',
    icon: 'Arch_Amazon-Macie',
    job: 'security',
    home: 'region',
    status: 'full',
    notes: 'GuardDuty, Inspector & Macie',
    aliases: ['PII', 'sensitive data discovery'],
    oneLine: 'Finds sensitive data, such as personal data (PII), in your S3 buckets with machine learning and pattern matching.',
    where: 'Regional. Looks at S3 buckets only; you choose which ones. One click to enable.',
    lookAlikes: [
      { name: 'Amazon GuardDuty', serviceId: 'guardduty', diff: 'Finds attacks and misuse, not sensitive data.' },
      { name: 'Amazon Comprehend', serviceId: 'comprehend', diff: 'Language analysis of text you send; it can also detect PII, but is not an S3 security scanner.' },
    ],
    tips: [
      '"PII", "sensitive data in S3" -> Macie.',
      'Findings -> EventBridge -> SNS or Lambda.',
    ],
    diagrams: ['macie-pii'],
    links: [
      { to: 's3', kind: 'protects', label: 'finds PII' },
      { to: 'eventbridge', kind: 'sends', label: 'findings' },
    ],
  },

  // ---------- Grey (not in notes) ----------
  {
    id: 'artifact',
    name: 'AWS Artifact',
    icon: 'Arch_AWS-Artifact',
    job: 'security',
    home: 'global',
    status: 'grey',
    oneLine: 'A self-service portal to download AWS compliance reports (SOC, PCI, ISO) and accept agreements with AWS.',
    where: 'In the AWS console, not tied to a Region. It holds documents, it does not check your resources.',
    variants: [
      {
        title: 'What you get',
        rows: [
          { name: 'Artifact Reports', pick: 'Auditor asks for proof that AWS is compliant', note: 'E.g. SOC reports, PCI attestation, ISO certificates' },
          { name: 'Artifact Agreements', pick: 'Sign an agreement with AWS', note: 'E.g. Business Associate Addendum (BAA) for HIPAA' },
        ],
      },
    ],
    tips: [
      '"Download AWS compliance reports for an auditor" -> AWS Artifact.',
      'Artifact shows AWS\'s compliance, not your own. For your resources use Config, Security Hub or Audit Manager.',
    ],
  },
  {
    id: 'detective',
    name: 'Amazon Detective',
    icon: 'Arch_Amazon-Detective',
    job: 'security',
    home: 'region',
    status: 'grey',
    oneLine: 'Helps you investigate a security finding: builds a graph from logs to show the root cause.',
    where: 'Regional.',
    builtOn: {
      text: 'Detective reads its own copy of CloudTrail logs and VPC Flow Logs, plus GuardDuty findings. It keeps up to a year of this data in a behavior graph.',
      parts: [{ name: 'CloudTrail', serviceId: 'cloudtrail' }, { name: 'VPC Flow Logs', serviceId: 'vpc' }, { name: 'GuardDuty findings', serviceId: 'guardduty' }],
    },
    lookAlikes: [
      { name: 'Amazon GuardDuty', serviceId: 'guardduty', diff: 'Raises the alarm. Detective digs into why and how it happened.' },
    ],
    tips: [
      '"Find the root cause", "investigate", "visualize" a security issue -> Detective.',
      'Detect = GuardDuty. Investigate = Detective.',
    ],
    links: [
      { to: 'guardduty', kind: 'uses', label: 'findings' },
    ],
  },
  {
    id: 'security-hub',
    name: 'AWS Security Hub',
    icon: 'Arch_AWS-Security-Hub',
    job: 'security',
    home: 'region',
    status: 'grey',
    aliases: ['Security Hub CSPM', 'security posture'],
    oneLine: 'One dashboard for security findings from many accounts and services, plus automatic checks against security standards.',
    where: 'Regional, but can collect from all accounts of an organization into one admin account.',
    builtOn: {
      text: 'Most Security Hub checks are AWS Config rules it creates for you, so Config must be turned on. Findings flow in from GuardDuty, Inspector, Macie, IAM Access Analyzer, Firewall Manager and more.',
      parts: [{ name: 'AWS Config rules', serviceId: 'config' }, { name: 'GuardDuty', serviceId: 'guardduty' }, { name: 'Inspector', serviceId: 'inspector' }, { name: 'Macie', serviceId: 'macie' }, { name: 'Firewall Manager', serviceId: 'firewall-manager' }],
    },
    variants: [
      {
        title: 'What it does',
        rows: [
          { name: 'Collect findings', pick: 'See GuardDuty, Inspector, Macie and partner findings in one place' },
          { name: 'Standards checks', pick: 'Score accounts against best practices', note: 'E.g. AWS Foundational Security Best Practices, CIS. Now also called Security Hub CSPM' },
        ],
      },
    ],
    tips: [
      '"Central view of security findings across accounts" -> Security Hub.',
      'Needs AWS Config for its checks.',
    ],
    links: [
      { to: 'config', kind: 'uses', label: 'checks' },
    ],
  },
  {
    id: 'ram',
    name: 'AWS Resource Access Manager',
    short: 'RAM',
    icon: 'Arch_AWS-Resource-Access-Manager',
    job: 'security',
    home: 'region',
    status: 'grey',
    aliases: ['VPC sharing', 'resource share'],
    oneLine: 'Share your AWS resources with other accounts or your whole organization, so they do not have to make copies.',
    where: 'Regional: you share resources in one Region. Works with any account, simplest inside AWS Organizations.',
    variants: [
      {
        title: 'Common shared resources',
        rows: [
          { name: 'VPC subnets (VPC sharing)', pick: 'Many accounts launch into one central VPC', note: 'Only subnets are shared, not the whole VPC. Same Organization only. Each account sees and manages only its own resources' },
          { name: 'Transit Gateway', pick: 'One hub network for many accounts' },
          { name: 'Route 53 Resolver rules', pick: 'Same DNS forwarding rules in every account' },
        ],
      },
    ],
    tips: [
      '"Share subnets / Transit Gateway with other accounts" -> RAM.',
      'Sharing avoids VPC peering between accounts that just need one network.',
      'VPC sharing: owner shares subnets in one Organization; participants cannot see or change each other\'s resources.',
    ],
    links: [
      { to: 'vpc', kind: 'uses', label: 'subnet sharing' },
      { to: 'transit-gateway', kind: 'uses', label: 'shares TGW' },
    ],
  },
];
