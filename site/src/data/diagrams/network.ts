import type { Diagram } from '../../types';
import { E, G, I, N } from './h';

const EC2 = 'Res_Amazon-EC2_Instance';
const EC2S = 'Res_Amazon-EC2_Instances';
const ALB = 'Res_Elastic-Load-Balancing_Application-Load-Balancer';
const NLB = 'Res_Elastic-Load-Balancing_Network-Load-Balancer';
const CF = 'Arch_Amazon-CloudFront';
const BUCKET = 'Res_Amazon-Simple-Storage-Service_Bucket';
const IGW = 'Res_Amazon-VPC_Internet-Gateway';
const VGW = 'Res_Amazon-VPC_VPN-Gateway';
const CGW = 'Res_Amazon-VPC_Customer-Gateway';
const VPC = 'Res_Amazon-VPC_Virtual-private-cloud-VPC';
const TGW = 'Arch_AWS-Transit-Gateway';
const DX = 'Arch_AWS-Direct-Connect';
const DXGW = 'Res_AWS-Direct-Connect_Gateway';
const OFFICE = 'Res_Office-building';
const ACCOUNT = 'Res_AWS-Organizations_Account';

export const networkDiagrams: Diagram[] = [
  // ------------------------------------------------------------ CloudFront
  {
    id: 'cloudfront-s3-oac',
    serviceId: 'cloudfront',
    title: 'CloudFront + private S3 bucket with Origin Access Control',
    caption:
      'Users only reach the files through CloudFront. On a cache miss the edge signs its request to S3 with Origin Access Control (OAC). ' +
      'The bucket stays private: its bucket policy allows only this distribution, so a direct S3 URL gets 403. ' +
      'Exam hint: "private S3 content through CloudFront" = OAC + bucket policy (OAI is the old way).',
    nodes: [
      I('users', 0, 170, 'Res_Users', 'Users', 'worldwide'),
      I('cf', 300, 170, CF, 'CloudFront edge', 'cache + OAC'),
      G('region', 'region', 700, 40, 360, 330, 'Region'),
      N('policy', 720, 80, 320, 'Bucket policy: allow GetObject only from this distribution'),
      I('s3', 760, 200, BUCKET, 'Private S3 bucket', 'Block Public Access on'),
      I('other', 300, 400, 'Res_User', 'Someone else', 'tries the S3 URL'),
    ],
    edges: [
      E('users', 'cf', '1. HTTPS GET'),
      E('cf', 's3', '2. cache miss: OAC-signed'),
      E('other', 's3', 'direct: 403 denied', { dashed: true, tone: 'bad', to: 'b' }),
    ],
  },
  {
    id: 'cloudfront-alb-origin',
    serviceId: 'cloudfront',
    title: 'CloudFront in front of a public ALB, EC2 kept private',
    caption:
      'The ALB is public, but its security group only lets in the CloudFront origin-facing prefix list. ' +
      'CloudFront also adds a secret custom header, and an ALB listener rule rejects requests without it. EC2 stays in private subnets and only trusts the ALB security group. ' +
      'Exam hint: the newer VPC origin lets the ALB itself be private.',
    nodes: [
      N('tip', 0, 0, 380, 'Newer way: a VPC origin, so the ALB can be private too.'),
      I('users', 0, 160, 'Res_Users', 'Users'),
      I('cf', 230, 160, CF, 'CloudFront', 'adds secret header'),
      G('vpc', 'vpc', 560, 0, 620, 390, 'VPC'),
      G('pub', 'public', 585, 40, 250, 330, 'Public subnet'),
      I('alb', 625, 160, ALB, 'Public ALB', 'SG: CloudFront prefix list', { w: 170 }),
      G('priv', 'private', 880, 40, 280, 330, 'Private subnet'),
      I('ec2a', 945, 80, EC2, 'EC2', 'SG: from ALB SG only'),
      I('ec2b', 945, 240, EC2, 'EC2', 'SG: from ALB SG only'),
      I('other', 635, 450, 'Res_User', 'Direct caller', 'no CF header'),
    ],
    edges: [
      E('users', 'cf', 'HTTPS'),
      E('cf', 'alb', 'header + CF IPs'),
      E('alb', 'ec2a'),
      E('alb', 'ec2b'),
      E('other', 'alb', 'blocked', { dashed: true, tone: 'bad', to: 'b' }),
    ],
  },
  {
    id: 'cloudfront-signed-url',
    serviceId: 'cloudfront',
    title: 'CloudFront signed URLs: paid content for paying users only',
    caption:
      'The user pays or logs in, then your app makes a signed URL (or signed cookies) with a private key and an expiry time. ' +
      'CloudFront checks the signature against its trusted key group before it serves the file. No signature, or an expired one, gets 403. ' +
      'Exam hint: signed URL = one file; signed cookies = many files.',
    nodes: [
      I('user', 0, 200, 'Res_User', 'Paying user'),
      I('app', 300, 0, 'Res_Generic-Application', 'Your app', 'signs with private key'),
      N('tip', 620, 20, 260, 'Signed URL = one file. Signed cookies = many files.'),
      I('cf', 300, 200, CF, 'CloudFront', 'checks signature + expiry', { w: 170 }),
      I('s3', 620, 200, BUCKET, 'Private S3 bucket', 'OAC origin'),
      I('other', 0, 400, 'Res_Users', 'Other users', 'no valid signature'),
    ],
    edges: [
      E('user', 'app', '1. pay -> get signed URL', { from: 't', to: 'l' }),
      E('user', 'cf', '2. GET + signature'),
      E('cf', 's3', '3. fetch file'),
      E('other', 'cf', '403 denied', { dashed: true, tone: 'bad', to: 'b' }),
    ],
  },

  // ------------------------------------------------------------ Global Accelerator
  {
    id: 'global-accelerator-multi-region',
    serviceId: 'global-accelerator',
    title: 'Global Accelerator: 2 anycast IPs, app in 2 regions',
    caption:
      'Users connect to 2 static anycast IPs. They enter AWS at the nearest edge location and ride the AWS network to an endpoint group in each region. ' +
      'Health checks watch the ALB / NLB endpoints. If one region fails, traffic moves to the other fast, with no DNS cache delay. ' +
      'Exam hint: static IPs, TCP/UDP, fast regional failover = Global Accelerator.',
    nodes: [
      I('users', 0, 250, 'Res_Users', 'Users worldwide'),
      G('edge', 'edge', 290, 190, 240, 210, 'Nearest edge location'),
      I('ga', 335, 250, 'Arch_AWS-Global-Accelerator', 'Global Accelerator', '2 static anycast IPs'),
      G('r1', 'region', 680, 0, 420, 230, 'us-east-1', 'endpoint group'),
      I('alb1', 710, 80, ALB, 'ALB', 'health checked'),
      I('ec21', 920, 80, EC2S, 'EC2 fleet'),
      G('r2', 'region', 680, 420, 420, 230, 'ap-southeast-1', 'endpoint group'),
      I('alb2', 710, 500, NLB, 'NLB', 'health checked'),
      I('ec22', 920, 500, EC2S, 'EC2 fleet'),
      N('tip', 0, 470, 380, 'Region down -> health check fails -> traffic goes to the other region. IPs never change.'),
    ],
    edges: [
      E('users', 'ga', '1. anycast IP'),
      E('ga', 'alb1', '2. AWS network'),
      E('ga', 'alb2', '2. AWS network'),
      E('alb1', 'ec21'),
      E('alb2', 'ec22'),
    ],
  },

  // ------------------------------------------------------------ Transit Gateway
  {
    id: 'transit-gateway-hub-spoke',
    serviceId: 'transit-gateway',
    title: 'Transit Gateway hub: many VPCs, VPN and Direct Connect',
    caption:
      'Every VPC, the Site-to-Site VPN and the Direct Connect gateway attach once to one transit gateway. ' +
      'Routing is transitive, so anything can reach anything the route tables allow, with no mesh of VPC peerings. ' +
      'It is regional; peer transit gateways across regions and share them across accounts with RAM.',
    nodes: [
      I('vpca', 100, 0, VPC, 'VPC A', 'app'),
      I('vpcb', 450, 0, VPC, 'VPC B', 'data'),
      I('vpcc', 800, 0, VPC, 'VPC C', 'shared services'),
      I('tgw', 450, 180, TGW, 'Transit Gateway', 'regional hub'),
      N('tip', 800, 200, 260, 'Transitive: one attachment each, no peering mesh.'),
      I('vpn', 200, 360, 'Arch_AWS-Site-to-Site-VPN', 'Site-to-Site VPN'),
      I('dxgw', 680, 360, DXGW, 'Direct Connect gateway', undefined, { w: 170 }),
      G('onprem', 'onprem', 150, 540, 760, 180, 'On-premises'),
      I('office', 200, 590, OFFICE, 'Branch office'),
      I('dc', 690, 590, 'Res_Servers', 'Data center'),
    ],
    edges: [
      E('vpca', 'tgw', 'attachment', { from: 'b', to: 'l' }),
      E('vpcb', 'tgw', 'attachment'),
      E('vpcc', 'tgw', 'attachment', { from: 'b', to: 'r' }),
      E('tgw', 'vpn', 'VPN attachment', { from: 'b', to: 't' }),
      E('tgw', 'dxgw', 'DX gateway attachment', { from: 'b', to: 't' }),
      E('vpn', 'office', 'IPsec'),
      E('dxgw', 'dc', 'private line'),
    ],
  },
  {
    id: 'transit-gateway-route-isolation',
    serviceId: 'transit-gateway',
    title: 'Transit Gateway route tables: dev and prod kept apart',
    caption:
      'Each attachment is linked to one transit gateway route table. Dev and prod route tables only have a route to the shared services VPC. ' +
      'The shared route table has routes back to both. So dev and prod each reach shared services, but never each other. ' +
      'Exam hint: isolate VPCs on one transit gateway = separate TGW route tables.',
    nodes: [
      I('dev', 0, 40, VPC, 'Dev VPC', 'uses RT: dev'),
      I('prod', 0, 400, VPC, 'Prod VPC', 'uses RT: prod'),
      I('tgw', 400, 220, TGW, 'Transit Gateway', '3 route tables'),
      I('shared', 820, 220, VPC, 'Shared services VPC', 'uses RT: shared', { w: 170 }),
      N('rtdp', 240, 20, 380, 'RT dev and RT prod: only route = shared VPC CIDR'),
      N('rts', 640, 420, 350, 'RT shared: routes to dev and to prod CIDRs'),
    ],
    edges: [
      E('dev', 'tgw', 'to shared only', { tone: 'good' }),
      E('prod', 'tgw', 'to shared only', { tone: 'good' }),
      E('tgw', 'shared', 'routes both ways', { heads: 'both' }),
      E('dev', 'prod', 'no route', { dashed: true, tone: 'bad', from: 'b', to: 't', heads: 'none' }),
    ],
  },

  // ------------------------------------------------------------ Site-to-Site VPN
  {
    id: 'site-to-site-vpn-two-tunnels',
    serviceId: 'site-to-site-vpn',
    title: 'Site-to-Site VPN: customer gateway, 2 IPsec tunnels, VGW',
    caption:
      'The on-prem router (customer gateway) builds 2 encrypted IPsec tunnels over the internet to the virtual private gateway on the VPC. ' +
      'Two tunnels end on different AWS endpoints, so one can go down for maintenance. ' +
      'Turn on route propagation in the subnet route tables, or traffic has no route back. Allow ICMP in the security group to test with ping.',
    nodes: [
      G('dc', 'onprem', 0, 0, 260, 420, 'Corporate data center'),
      I('srv', 55, 60, 'Res_Servers', 'Servers', '192.168.0.0/16'),
      I('cgw', 55, 250, CGW, 'Customer gateway', 'router, public IP'),
      G('vpc', 'vpc', 530, 0, 480, 420, 'VPC 10.0.0.0/16'),
      I('vgw', 460, 150, VGW, 'Virtual private gateway', 'attached to the VPC', { w: 170, h: 110, spans: true }),
      G('priv', 'private', 690, 40, 300, 360, 'Private subnet'),
      I('ec2', 765, 90, EC2, 'EC2', 'private IP only'),
      N('rt', 705, 250, 270, 'Route table: propagation ON, so 192.168.0.0/16 -> VGW'),
    ],
    edges: [
      E('srv', 'cgw', undefined, { from: 'b', to: 't' }),
      E('cgw', 'vgw', 'IPsec tunnel 1'),
      E('cgw', 'vgw', 'IPsec tunnel 2', { dashed: true, from: 'b', to: 'b' }),
      E('vgw', 'ec2'),
    ],
  },
  {
    id: 'site-to-site-vpn-cloudhub',
    serviceId: 'site-to-site-vpn',
    title: 'VPN CloudHub: branch offices talk through one VGW',
    caption:
      'Each branch has its own Site-to-Site VPN connection to the same virtual private gateway. With dynamic routing (BGP), the VGW passes routes between them. ' +
      'Branches can then talk to each other, and to the VPC, through AWS. It is cheap and encrypted, but runs over the public internet. ' +
      'Exam hint: several sites talking via one VGW = CloudHub.',
    nodes: [
      I('b1', 0, 0, OFFICE, 'Branch A', '10.1.0.0/16'),
      I('b2', 0, 220, OFFICE, 'Branch B', '10.2.0.0/16'),
      I('b3', 0, 440, OFFICE, 'Branch C', '10.3.0.0/16'),
      I('vgw', 400, 220, VGW, 'Virtual private gateway', 'the hub, BGP routing', { w: 170, h: 110 }),
      G('vpc', 'vpc', 700, 160, 320, 220, 'VPC 10.0.0.0/16'),
      I('ec2', 785, 220, EC2, 'EC2'),
      N('tip', 330, 420, 330, 'Branch A to Branch C goes A -> VGW -> C. No direct link needed.'),
    ],
    edges: [
      E('b1', 'vgw', 'VPN A'),
      E('b2', 'vgw', 'VPN B'),
      E('b3', 'vgw', 'VPN C'),
      E('vgw', 'ec2'),
    ],
  },

  // ------------------------------------------------------------ Direct Connect
  {
    id: 'direct-connect-dxgw-multi-region',
    serviceId: 'direct-connect',
    title: 'Direct Connect: private VIF to DX gateway, VPCs in 2 regions',
    caption:
      'A private line runs from your data center to a Direct Connect location. A private VIF goes to a Direct Connect gateway. ' +
      'The DX gateway reaches the virtual private gateway of VPCs in more than one region. ' +
      'DX is private but not encrypted, and takes over a month to set up. For encryption, run a VPN over DX.',
    nodes: [
      N('tip', 0, 0, 440, 'Not encrypted. Need encryption -> IPsec VPN on top of DX.'),
      G('dc', 'onprem', 0, 100, 210, 300, 'Corporate data center'),
      I('router', 30, 200, CGW, 'Customer router'),
      G('loc', 'plain', 320, 100, 220, 300, 'Direct Connect location'),
      I('dx', 355, 200, DX, 'DX connection', '1 to 400 Gbps dedicated'),
      I('dxgw', 660, 200, DXGW, 'Direct Connect gateway', 'global', { w: 170, h: 110 }),
      G('r1', 'region', 890, 0, 400, 230, 'us-east-1'),
      I('vgw1', 920, 80, VGW, 'VGW'),
      I('vpc1', 1110, 80, VPC, 'VPC 10.0.0.0/16'),
      G('r2', 'region', 890, 290, 400, 230, 'ap-southeast-1'),
      I('vgw2', 920, 370, VGW, 'VGW'),
      I('vpc2', 1110, 370, VPC, 'VPC 10.1.0.0/16'),
    ],
    edges: [
      E('router', 'dx', 'private line'),
      E('dx', 'dxgw', 'private VIF'),
      E('dxgw', 'vgw1'),
      E('dxgw', 'vgw2'),
      E('vgw1', 'vpc1'),
      E('vgw2', 'vpc2'),
    ],
  },
  {
    id: 'direct-connect-vpn-backup',
    serviceId: 'direct-connect',
    title: 'Direct Connect primary, Site-to-Site VPN as backup',
    caption:
      'Direct Connect is the main path: private, steady speed. A second DX is expensive, so a Site-to-Site VPN over the internet is the backup. ' +
      'BGP prefers the DX routes; if DX fails, traffic moves to the VPN tunnels. ' +
      'Exam hint: cheap backup for Direct Connect = Site-to-Site VPN.',
    nodes: [
      G('dc', 'onprem', 0, 0, 250, 330, 'Corporate data center'),
      I('cgw', 50, 130, CGW, 'Customer router', 'BGP prefers DX'),
      I('dx', 380, 20, DX, 'Direct Connect', 'primary, private line'),
      N('tip', 380, 135, 220, 'Second DX is costly. VPN is the cheap backup.'),
      I('net', 380, 260, 'Res_Internet', 'Internet', 'backup path'),
      G('vpc', 'vpc', 680, 0, 420, 330, 'VPC'),
      I('vgw', 710, 130, VGW, 'Virtual private gateway', undefined, { w: 170 }),
      I('ec2', 920, 130, EC2, 'EC2', 'private subnet'),
    ],
    edges: [
      E('cgw', 'dx', 'primary', { tone: 'good' }),
      E('dx', 'vgw', 'private VIF', { tone: 'good' }),
      E('cgw', 'net', 'IPsec VPN', { dashed: true }),
      E('net', 'vgw', 'failover', { dashed: true, to: 'b' }),
      E('vgw', 'ec2'),
    ],
  },
  {
    id: 'direct-connect-max-resiliency',
    serviceId: 'direct-connect',
    title: 'Direct Connect maximum resiliency: 2 locations x 2 links',
    caption:
      'Two Direct Connect locations, each with two connections on separate devices: four links in total. ' +
      'A device, a link or a whole location can fail and traffic still flows. ' +
      'Exam hint: high resiliency = one link at each of 2 locations; maximum resiliency = 2 links at each of 2 locations.',
    nodes: [
      G('dc', 'onprem', 0, 0, 250, 680, 'Corporate data center'),
      I('r1', 50, 150, CGW, 'Router 1'),
      I('r2', 50, 450, CGW, 'Router 2'),
      G('loc1', 'plain', 380, 0, 250, 320, 'DX location 1'),
      I('d1a', 430, 45, DX, 'Connection 1', 'device A'),
      I('d1b', 430, 185, DX, 'Connection 2', 'device B'),
      G('loc2', 'plain', 380, 360, 250, 320, 'DX location 2'),
      I('d2a', 430, 405, DX, 'Connection 3', 'device C'),
      I('d2b', 430, 545, DX, 'Connection 4', 'device D'),
      I('dxgw', 760, 290, DXGW, 'Direct Connect gateway', undefined, { w: 170 }),
      I('vpc', 1070, 290, VPC, 'VPC'),
    ],
    edges: [
      E('r1', 'd1a'),
      E('r1', 'd1b'),
      E('r2', 'd2a'),
      E('r2', 'd2b'),
      E('d1a', 'dxgw'),
      E('d1b', 'dxgw'),
      E('d2a', 'dxgw'),
      E('d2b', 'dxgw'),
      E('dxgw', 'vpc', 'private VIFs'),
    ],
  },

  // ------------------------------------------------------------ PrivateLink
  {
    id: 'privatelink-saas',
    serviceId: 'privatelink',
    title: 'PrivateLink: share a service with many VPCs, one way',
    caption:
      'The provider puts its service behind a Network Load Balancer and publishes it as an endpoint service. ' +
      'Each consumer VPC creates an interface endpoint: an ENI with a private IP in its own subnet. Traffic stays on the AWS network. ' +
      'Only consumers can start connections, and overlapping CIDRs are fine. Exam hint: expose a service to 1000s of VPCs = PrivateLink, not peering.',
    nodes: [
      G('prov', 'vpc', 0, 0, 620, 440, 'Provider VPC (SaaS) 10.0.0.0/16'),
      I('svc', 30, 160, EC2S, 'Service', 'EC2 / containers'),
      I('nlb', 235, 160, NLB, 'Network Load Balancer', undefined, { w: 170 }),
      I('es', 440, 160, 'Arch_AWS-PrivateLink', 'Endpoint service', 'approve consumers'),
      N('tip', 30, 340, 560, 'One way: consumers call in, provider cannot reach consumer VPCs.'),
      G('ca', 'vpc', 760, 0, 440, 200, 'Consumer VPC A 10.0.0.0/16'),
      I('enia', 790, 60, 'Res_Amazon-VPC_Elastic-Network-Interface', 'Interface endpoint', 'ENI, private IP'),
      I('appa', 1020, 60, EC2, 'Client app'),
      G('cb', 'vpc', 760, 240, 440, 200, 'Consumer VPC B 10.0.0.0/16'),
      I('enib', 790, 300, 'Res_Amazon-VPC_Elastic-Network-Interface', 'Interface endpoint', 'ENI, private IP'),
      I('appb', 1020, 300, EC2, 'Client app'),
    ],
    edges: [
      E('appa', 'enia'),
      E('appb', 'enib'),
      E('enia', 'es', 'PrivateLink'),
      E('enib', 'es', 'PrivateLink'),
      E('es', 'nlb'),
      E('nlb', 'svc'),
    ],
  },

  // ------------------------------------------------------------ API Gateway
  {
    id: 'api-gateway-cognito-lambda',
    serviceId: 'api-gateway',
    title: 'Serverless API: Cognito login, API Gateway, Lambda, DynamoDB',
    caption:
      'The user logs in to a Cognito user pool and gets a JWT token. The app sends it with each API call. ' +
      'API Gateway checks the token with a Cognito authorizer, applies throttling and caching, then invokes Lambda, which reads and writes DynamoDB. ' +
      'Too many requests get 429. No servers to manage.',
    nodes: [
      I('client', 0, 200, 'Res_Mobile-client', 'Client app', 'web / mobile'),
      I('cognito', 295, 0, 'Arch_Amazon-Cognito', 'Cognito user pool', 'returns a JWT'),
      I('apigw', 280, 200, 'Arch_Amazon-API-Gateway', 'API Gateway', 'authorizer, throttle, cache', { w: 180 }),
      N('tip', 560, 20, 300, 'Over the limit -> 429. Cache cuts Lambda calls.'),
      I('lambda', 560, 200, 'Arch_AWS-Lambda', 'Lambda'),
      I('ddb', 830, 200, 'Arch_Amazon-DynamoDB', 'DynamoDB'),
    ],
    edges: [
      E('client', 'cognito', '1. log in -> JWT', { from: 't', to: 'l' }),
      E('client', 'apigw', '2. call + JWT'),
      E('apigw', 'cognito', '3. verify token', { dashed: true, from: 't', to: 'b' }),
      E('apigw', 'lambda', '4. invoke'),
      E('lambda', 'ddb', '5. read / write'),
    ],
  },
  {
    id: 'api-gateway-vpc-link',
    serviceId: 'api-gateway',
    title: 'API Gateway VPC link to private services',
    caption:
      'API Gateway is public, but the services sit in private subnets with no public IP. ' +
      'A VPC link gives API Gateway a private path to an internal load balancer in the VPC. ' +
      'REST APIs link to a Network Load Balancer; HTTP APIs can also use an ALB or Cloud Map.',
    nodes: [
      I('client', 0, 170, 'Res_Users', 'Clients'),
      I('apigw', 220, 170, 'Arch_Amazon-API-Gateway', 'API Gateway', 'public endpoint'),
      I('link', 440, 170, 'Arch_AWS-PrivateLink', 'VPC link', 'private connection'),
      G('vpc', 'vpc', 710, 0, 560, 440, 'VPC'),
      G('priv', 'private', 735, 40, 510, 380, 'Private subnets'),
      I('nlb', 765, 170, NLB, 'Internal NLB / ALB', 'no public IP'),
      I('sa', 1040, 80, EC2S, 'Service A', 'EC2'),
      I('sb', 1040, 270, 'Arch_Amazon-Elastic-Container-Service', 'Service B', 'ECS tasks'),
      N('tip', 0, 360, 380, 'No internet path to the services. Only API Gateway gets in.'),
    ],
    edges: [
      E('client', 'apigw', 'HTTPS'),
      E('apigw', 'link'),
      E('link', 'nlb', 'private'),
      E('nlb', 'sa'),
      E('nlb', 'sb'),
    ],
  },

  // ------------------------------------------------------------ WAF
  {
    id: 'waf-rate-limit',
    serviceId: 'waf',
    title: 'WAF web ACL on CloudFront and ALB: block bad requests',
    caption:
      'A web ACL holds rules: a rate-based rule caps requests per IP, managed rules catch SQL injection and XSS, a geo match blocks countries, and an IP set blocks known bad IPs. ' +
      'Attach it to CloudFront (global) and to the ALB (regional). Matched requests get 403 before they reach your app. ' +
      'WAF works at layer 7: CloudFront, ALB, API Gateway, AppSync, Cognito. Not NLB.',
    nodes: [
      I('users', 0, 80, 'Res_Users', 'Normal users'),
      I('bots', 0, 300, 'Res_AWS-WAF_Bad-Bot', 'Attackers / bots', 'flood, SQLi, XSS'),
      I('cf', 260, 180, CF, 'CloudFront', 'web ACL (global)'),
      I('alb', 560, 180, ALB, 'ALB', 'web ACL (regional)'),
      I('ec2', 850, 180, EC2S, 'App servers'),
      G('rules', 'plain', 220, 380, 800, 180, 'Web ACL rules'),
      I('r1', 240, 430, 'Res_AWS-WAF_Rule', 'Rate-based rule', 'max requests per IP'),
      I('r2', 435, 430, 'Res_AWS-WAF_Managed-Rule', 'Managed rules', 'SQLi, XSS'),
      I('r3', 630, 430, 'Res_AWS-WAF_Filtering-Rule', 'Geo match', 'block countries'),
      I('r4', 825, 430, 'Res_AWS-WAF_Filtering-Rule', 'IP set', 'block known bad IPs'),
    ],
    edges: [
      E('users', 'cf', 'allowed', { tone: 'good', to: 't' }),
      E('bots', 'cf', '403 blocked', { tone: 'bad', dashed: true }),
      E('cf', 'alb'),
      E('alb', 'ec2'),
      E('cf', 'rules', 'checked against', { dashed: true, from: 'b', to: 't' }),
    ],
  },

  // ------------------------------------------------------------ Shield
  {
    id: 'shield-ddos-resilient',
    serviceId: 'shield',
    title: 'DDoS-resilient web app: Shield Advanced at the edge',
    caption:
      'Route 53 and CloudFront take the traffic at the edge, where Shield absorbs layer 3/4 floods. WAF filters layer 7 attacks. ' +
      'The ALB only takes traffic from CloudFront, and the Auto Scaling group grows under load. ' +
      'Shield Advanced adds the Shield Response Team (24/7) and cost protection for scaling bills caused by an attack.',
    nodes: [
      I('users', 0, 250, 'Res_Users', 'Users + attackers'),
      I('r53', 260, 0, 'Arch_Amazon-Route-53', 'Route 53', 'DNS at the edge'),
      I('shield', 470, 0, 'Res_AWS-Shield_AWS-Shield-Advanced', 'Shield Advanced', 'protects R53, CF, ALB'),
      I('drt', 790, 0, 'Res_Users', 'Shield Response Team', '24/7 + cost protection', { w: 180 }),
      G('edge', 'edge', 290, 190, 240, 350, 'Edge location'),
      I('cf', 360, 250, CF, 'CloudFront', 'absorbs floods'),
      I('waf', 360, 410, 'Arch_AWS-WAF', 'WAF', 'layer 7 rules'),
      G('region', 'region', 650, 170, 530, 270, 'Region'),
      I('alb', 680, 250, ALB, 'ALB', 'only from CloudFront'),
      G('asg', 'asg', 890, 210, 260, 200, 'Auto Scaling group'),
      I('ec2', 945, 270, EC2S, 'EC2 fleet', 'scales out under load'),
    ],
    edges: [
      E('users', 'r53', '1. DNS', { from: 't', to: 'l' }),
      E('users', 'cf', '2. HTTPS'),
      E('waf', 'cf', 'filters', { dashed: true }),
      E('shield', 'cf', 'DDoS protection', { dashed: true, from: 'b', to: 't' }),
      E('drt', 'shield', 'helps during attack', { dashed: true }),
      E('cf', 'alb', 'clean traffic'),
      E('alb', 'ec2'),
    ],
  },

  // ------------------------------------------------------------ Firewall Manager
  {
    id: 'firewall-manager-org-policies',
    serviceId: 'firewall-manager',
    title: 'Firewall Manager: one set of rules for every account',
    caption:
      'Firewall Manager runs in an admin account of your AWS Organization. You define policies once: WAF rules, security groups, Network Firewall, Shield Advanced. ' +
      'It pushes them to every member account and keeps them in place. New accounts and new resources get the rules automatically. ' +
      'It needs Organizations and AWS Config turned on.',
    nodes: [
      N('tip', 0, 40, 400, 'Needs Organizations + AWS Config. New accounts are covered automatically.'),
      I('mgmt', 0, 220, 'Res_AWS-Organizations_Management-Account', 'Management account', 'Organizations', { w: 170 }),
      I('fm', 310, 220, 'Arch_AWS-Firewall-Manager', 'Firewall Manager', 'admin account'),
      G('pol', 'plain', 590, 20, 220, 480, 'Policies'),
      I('p1', 625, 70, 'Arch_AWS-WAF', 'WAF rules'),
      I('p2', 625, 220, 'Res_Firewall', 'Security groups'),
      I('p3', 625, 370, 'Arch_AWS-Network-Firewall', 'Network Firewall'),
      G('accs', 'plain', 950, 20, 230, 480, 'Member accounts'),
      I('a1', 990, 70, ACCOUNT, 'Prod account'),
      I('a2', 990, 220, ACCOUNT, 'Dev account'),
      I('a3', 990, 370, ACCOUNT, 'New account', 'rules applied on join', { tone: 'good' }),
    ],
    edges: [
      E('mgmt', 'fm', 'delegate admin'),
      E('fm', 'pol', 'define once'),
      E('pol', 'accs', 'push + enforce'),
    ],
  },

  // ------------------------------------------------------------ Network Firewall
  {
    id: 'network-firewall-inspection',
    serviceId: 'network-firewall',
    title: 'Network Firewall: route all internet traffic through it',
    caption:
      'The firewall endpoint sits in its own subnet. Three route tables force traffic through it both ways. ' +
      'The internet gateway route table (edge association) sends traffic for the app subnet to the firewall endpoint. The app subnet sends 0.0.0.0/0 to the firewall endpoint. The firewall subnet sends 0.0.0.0/0 to the internet gateway. ' +
      'Network Firewall filters layer 3 to 7 for the whole VPC.',
    nodes: [
      I('net', 515, 0, 'Res_Internet', 'Internet'),
      I('igw', 490, 150, IGW, 'Internet gateway', 'RT: 10.0.2.0/24 -> fw', { w: 200, spans: true }),
      G('vpc', 'vpc', 0, 190, 1040, 560, 'VPC 10.0.0.0/16'),
      G('fws', 'public', 340, 330, 370, 170, 'Firewall subnet 10.0.1.0/24'),
      I('fwe', 490, 380, 'Res_AWS-Network-Firewall_Endpoints', 'Firewall endpoint', 'RT: 0.0.0.0/0 -> IGW', { w: 200 }),
      G('apps', 'public', 340, 560, 370, 170, 'App subnet 10.0.2.0/24'),
      I('ec2', 490, 610, EC2, 'Web server', 'RT: 0.0.0.0/0 -> fw', { w: 200 }),
      I('nfw', 820, 380, 'Arch_AWS-Network-Firewall', 'Network Firewall', 'stateful + stateless rules', { w: 180 }),
      N('tip', 30, 390, 200, 'Symmetric: in and out both pass the firewall endpoint.'),
    ],
    edges: [
      E('net', 'igw'),
      E('igw', 'fwe', 'in + out'),
      E('fwe', 'ec2', 'allowed only'),
      E('nfw', 'fwe', 'rules', { dashed: true }),
    ],
  },
];
