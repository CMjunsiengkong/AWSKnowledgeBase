import type { Diagram } from '../../types';
import { E, G, I, N } from './h';

const EC2 = 'Res_Amazon-EC2_Instance';
const IGW = 'Res_Amazon-VPC_Internet-Gateway';

export const vpcDiagrams: Diagram[] = [
  {
    id: 'vpc-public-private',
    serviceId: 'vpc',
    title: 'Public + private subnets, one NAT gateway per AZ',
    caption:
      'The private route table sends 0.0.0.0/0 to the NAT gateway in the same AZ. The public route table sends 0.0.0.0/0 to the internet gateway. ' +
      'Each AZ has its own NAT gateway, so losing one AZ does not cut the other off. Nobody on the internet can start a connection to the private instances.',
    nodes: [
      I('net', 400, 0, 'Res_Internet', 'Internet'),
      I('igw', 400, 150, IGW, 'Internet gateway', 'one per VPC', { spans: true }),
      G('vpc', 'vpc', 0, 200, 950, 540, 'VPC 10.0.0.0/16'),
      G('aza', 'az', 25, 280, 430, 440, 'AZ a'),
      G('azb', 'az', 495, 280, 430, 440, 'AZ b'),
      G('puba', 'public', 45, 320, 390, 150, 'Public subnet 10.0.1.0/24'),
      G('pubb', 'public', 515, 320, 390, 150, 'Public subnet 10.0.2.0/24'),
      I('nata', 195, 358, 'Res_Amazon-VPC_NAT-Gateway', 'NAT gateway', '+ Elastic IP', { w: 190 }),
      I('natb', 665, 358, 'Res_Amazon-VPC_NAT-Gateway', 'NAT gateway', '+ Elastic IP', { w: 190 }),
      G('priva', 'private', 45, 540, 390, 160, 'Private subnet 10.0.11.0/24'),
      G('privb', 'private', 515, 540, 390, 160, 'Private subnet 10.0.12.0/24'),
      I('ea', 195, 580, EC2, 'EC2', 'no public IP', { w: 190 }),
      I('eb', 665, 580, EC2, 'EC2', 'no public IP', { w: 190 }),
    ],
    edges: [
      E('ea', 'nata', '0.0.0.0/0 -> NAT', { from: 't', to: 'b' }),
      E('eb', 'natb', '0.0.0.0/0 -> NAT', { from: 't', to: 'b' }),
      E('nata', 'igw', undefined, { from: 't', to: 'l' }),
      E('natb', 'igw', undefined, { from: 't', to: 'r' }),
      E('igw', 'net', undefined, { from: 't', to: 'b' }),
    ],
  },
  {
    id: 'vpc-bastion',
    serviceId: 'vpc',
    title: 'Bastion host: SSH into a private server',
    caption:
      'You SSH to the bastion in the public subnet, then from there to the private server over its private IP. ' +
      'Lock the bastion\'s port 22 to your company IP range, never 0.0.0.0/0. The private server allows port 22 only from the bastion\'s security group. ' +
      'It still has no internet access until you add a NAT gateway.',
    nodes: [
      I('you', 0, 250, 'Res_Users', 'You', 'company IP 203.0.113.0/24'),
      G('vpc', 'vpc', 290, 40, 870, 400, 'VPC'),
      I('igw', 220, 200, IGW, 'Internet gateway', undefined, { spans: true }),
      G('pub', 'public', 400, 90, 270, 320, 'Public subnet'),
      I('bastion', 465, 200, EC2, 'Bastion host', 'SG: 22 from 203.0.113.0/24', { w: 170 }),
      G('priv', 'private', 830, 90, 300, 320, 'Private subnet'),
      I('app', 905, 200, EC2, 'App server', 'SG: 22 from bastion SG', { w: 170 }),
    ],
    edges: [
      E('you', 'igw', 'SSH 22'),
      E('igw', 'bastion'),
      E('bastion', 'app', 'SSH 22, private IP'),
      E('you', 'app', 'direct: no public IP, no route', { dashed: true, tone: 'bad', from: 'b', to: 'b' }),
    ],
  },
  {
    id: 'vpc-gateway-endpoint',
    serviceId: 'vpc',
    title: 'Gateway endpoint: private path to S3 and DynamoDB',
    caption:
      'The route table sends S3 (or DynamoDB) traffic to a gateway endpoint, so it never leaves the AWS network. It is free and needs no NAT. ' +
      'Without it, private instances go NAT gateway -> internet gateway -> public S3 endpoint, and you pay NAT data charges. ' +
      'For other services, or for access from on-premises, use an interface endpoint (PrivateLink).',
    nodes: [
      G('region', 'region', 0, 0, 960, 470, 'Region'),
      G('vpc', 'vpc', 25, 40, 640, 400, 'VPC'),
      G('priv', 'private', 50, 80, 240, 330, 'Private subnet'),
      I('ec2', 95, 120, EC2, 'EC2 instance'),
      N('rt', 65, 265, 210, 'Route table: S3 prefix list -> gateway endpoint'),
      I('gwe', 470, 190, 'Res_Amazon-VPC_Endpoints', 'Gateway endpoint', 'free, route only'),
      I('s3', 760, 90, 'Arch_Amazon-Simple-Storage-Service', 'Amazon S3'),
      I('ddb', 760, 280, 'Arch_Amazon-DynamoDB', 'DynamoDB'),
    ],
    edges: [
      E('ec2', 'gwe', 'S3 / DynamoDB traffic'),
      E('gwe', 's3'),
      E('gwe', 'ddb'),
    ],
  },
  {
    id: 'built-vpc-endpoints',
    serviceId: 'vpc',
    title: 'What a VPC endpoint really is: an ENI, or a route table line',
    caption:
      'An interface endpoint is a network card (ENI) with a private IP from your subnet. DNS sends the service name to that IP. ' +
      'A gateway endpoint has no card at all: it is a route in your route table, with the S3 or DynamoDB prefix list as the destination. ' +
      'Exam hint: interface endpoint = ENI, paid, PrivateLink. Gateway endpoint = route, free, S3 and DynamoDB only.',
    nodes: [
      G('region', 'region', 0, 0, 1060, 560, 'Region'),
      G('vpc', 'vpc', 25, 40, 720, 490, 'VPC'),
      G('priv', 'private', 50, 80, 470, 420, 'Private subnet 10.0.1.0/24'),
      I('ec2', 80, 140, EC2, 'EC2 instance'),
      I('eni', 350, 140, 'Res_Amazon-VPC_Elastic-Network-Interface', 'Interface endpoint', 'ENI, IP 10.0.1.25'),
      N('rt', 70, 380, 400, 'Route table: S3 prefix list (pl-xxxx) -> gateway endpoint'),
      I('gwe', 560, 380, 'Res_Amazon-VPC_Endpoints', 'Gateway endpoint', 'route target only'),
      I('sqs', 850, 140, 'Arch_Amazon-Simple-Queue-Service', 'Amazon SQS', 'or most AWS services'),
      I('s3', 850, 300, 'Arch_Amazon-Simple-Storage-Service', 'Amazon S3'),
      I('ddb', 850, 430, 'Arch_Amazon-DynamoDB', 'DynamoDB'),
    ],
    edges: [
      E('ec2', 'eni', 'to private IP'),
      E('eni', 'sqs', 'PrivateLink'),
      E('ec2', 'rt', 'S3 traffic', { from: 'b', to: 't' }),
      E('rt', 'gwe'),
      E('gwe', 's3'),
      E('gwe', 'ddb'),
    ],
  },
];
