import type { Diagram } from '../../types';
import { E, G, I, N } from './h';

const ALB = 'Res_Elastic-Load-Balancing_Application-Load-Balancer';
const EC2 = 'Res_Amazon-EC2_Instance';

export const elbDiagrams: Diagram[] = [
  {
    id: 'elb-alb-routing',
    serviceId: 'elb',
    title: 'One ALB, many apps (path and host routing)',
    caption:
      'One Application Load Balancer serves several apps. The ALB checks listener rules by priority, lowest number first. The first rule that matches forwards the request to the rule\'s target group. ' +
      'Health checks run per target group. Targets see the ALB\'s IP, not the user\'s IP. The user\'s real IP is in the X-Forwarded-For header.',
    nodes: [
      I('users', 0, 190, 'Res_Users', 'Users'),
      I('alb', 220, 190, ALB, 'Application Load Balancer', 'listener rules', { h: 110 }),
      G('tg1', 'plain', 480, 0, 360, 140, 'Target group: users app'),
      I('u1', 495, 35, EC2, 'EC2'),
      I('u2', 670, 35, EC2, 'EC2'),
      G('tg2', 'plain', 480, 170, 360, 140, 'Target group: search app'),
      I('s1', 495, 205, EC2, 'EC2'),
      I('s2', 670, 205, EC2, 'EC2'),
      G('tg3', 'plain', 480, 340, 210, 140, 'Target group: Lambda'),
      I('l1', 495, 375, 'Arch_AWS-Lambda', 'Lambda function'),
    ],
    edges: [
      E('users', 'alb', 'HTTPS'),
      E('alb', 'tg1', 'path /user'),
      E('alb', 'tg2', 'path /search'),
      E('alb', 'tg3', 'host api.example.com'),
    ],
  },
  {
    id: 'elb-multi-az-web',
    serviceId: 'elb',
    title: 'Classic web app: ALB + Auto Scaling across 2 AZs',
    caption:
      'Route 53 points www at the ALB with an Alias record. The ALB has a node in a public subnet of each AZ. The ALB sends traffic to healthy instances in private subnets. ' +
      'The Auto Scaling group keeps at least 2 instances, spread over both AZs. If AZ a goes down, traffic goes to AZ b, and the ASG starts new instances in AZ b.',
    nodes: [
      I('r53', 0, 20, 'Arch_Amazon-Route-53', 'Route 53', 'Alias: www -> ALB'),
      I('users', 0, 180, 'Res_Users', 'Users'),
      G('region', 'region', 200, 0, 800, 680, 'Region'),
      G('vpc', 'vpc', 225, 35, 750, 625, 'VPC'),
      G('aza', 'az', 250, 70, 340, 570, 'AZ a'),
      G('azb', 'az', 610, 70, 340, 570, 'AZ b'),
      G('puba', 'public', 265, 105, 310, 155, 'Public subnet'),
      G('pubb', 'public', 625, 105, 310, 155, 'Public subnet'),
      I('alb', 525, 150, ALB, 'ALB', 'a node in each AZ', { spans: true }),
      G('priva', 'private', 265, 270, 310, 350, 'Private subnet'),
      G('privb', 'private', 625, 270, 310, 350, 'Private subnet'),
      G('asg', 'asg', 280, 310, 650, 290, 'Auto Scaling group', 'min 2', { spans: true }),
      I('a1', 295, 475, EC2, 'EC2', undefined, { w: 130 }),
      I('a2', 430, 475, EC2, 'EC2', undefined, { w: 130 }),
      I('b1', 655, 475, EC2, 'EC2', undefined, { w: 130 }),
      I('b2', 790, 475, EC2, 'EC2', undefined, { w: 130 }),
    ],
    edges: [
      E('users', 'r53', '1. DNS: www?', { from: 't', to: 'b' }),
      E('users', 'alb', '2. HTTPS'),
      E('alb', 'a1', 'health checked'),
      E('alb', 'a2'),
      E('alb', 'b1'),
      E('alb', 'b2'),
    ],
  },
  {
    id: 'elb-gwlb',
    serviceId: 'elb',
    title: 'Gateway Load Balancer: inspect all traffic',
    caption:
      'Route tables send traffic to the Gateway Load Balancer first. The GWLB spreads packets over a fleet of third-party appliances (firewall, IDS/IPS) using GENEVE on port 6081. ' +
      'Allowed traffic comes back and goes on to the app. Bad traffic is dropped. The app never sees the inspection happen, because the GWLB works at layer 3.',
    nodes: [
      I('users', 0, 60, 'Res_Users', 'Users'),
      G('vpc', 'vpc', 322, 0, 948, 430, 'VPC'),
      I('gwlb', 380, 60, 'Res_Elastic-Load-Balancing_Gateway-Load-Balancer', 'Gateway Load Balancer', '+ GWLB endpoint', { h: 110 }),
      I('app', 1080, 60, 'Res_Amazon-EC2_Instances', 'Your application'),
      G('appl', 'plain', 520, 210, 520, 195, 'Target group: security appliances', 'firewall, IDS/IPS'),
      I('f1', 540, 280, 'Res_Firewall', 'Appliance 1'),
      I('f2', 710, 280, 'Res_Firewall', 'Appliance 2'),
      I('f3', 880, 280, 'Res_Firewall', 'Appliance 3'),
      N('drop', 1080, 300, 170, 'Bad traffic is dropped', 'bad'),
    ],
    edges: [
      E('users', 'gwlb', '1. all traffic in'),
      E('gwlb', 'appl', '2. GENEVE 6081', { from: 'b', to: 't' }),
      E('appl', 'gwlb', '3. allowed traffic back', { from: 'l', to: 'l' }),
      E('gwlb', 'app', '4. to the app'),
      E('appl', 'drop', undefined, { dashed: true, tone: 'bad', from: 'r', to: 'l' }),
    ],
  },
  {
    id: 'elb-weighted-blue-green',
    serviceId: 'elb',
    title: 'Blue/green with ALB weighted target groups',
    caption:
      'One listener rule forwards to two target groups by weight. Blue (v1) gets 90% of requests, and green (v2) gets 10%. ' +
      'To cut over, change the weights step by step: 90/10, then 50/50, then 0/100. To roll back, set blue back to 100. ' +
      'Users keep the same ALB DNS name, so there is no DNS caching delay. Route 53 weighted records do have a DNS caching delay. This setup works inside one Region only.',
    nodes: [
      I('users', 0, 145, 'Res_Users', 'Users'),
      G('region', 'region', 290, 0, 700, 460, 'Region', 'one Region only'),
      I('alb', 320, 140, ALB, 'Application Load Balancer', 'one listener rule', { h: 110 }),
      N('dns', 320, 300, 220, 'Same DNS name all along: no DNS caching delay', 'good'),
      G('blue', 'plain', 600, 35, 370, 140, 'Target group: blue (v1)'),
      I('b1', 615, 70, EC2, 'EC2', 'v1'),
      I('b2', 800, 70, EC2, 'EC2', 'v1'),
      G('green', 'plain', 600, 210, 370, 140, 'Target group: green (v2)'),
      I('g1', 615, 245, EC2, 'EC2', 'v2'),
      I('g2', 800, 245, EC2, 'EC2', 'v2'),
      N('shift', 600, 380, 370, 'Cut over: 90/10 -> 50/50 -> 0/100. Roll back: blue to 100.'),
    ],
    edges: [
      E('users', 'alb', 'HTTPS'),
      E('alb', 'blue', 'weight 90'),
      E('alb', 'green', 'weight 10'),
    ],
  },
  {
    id: 'built-elb-nodes',
    serviceId: 'elb',
    title: 'Inside a load balancer: one node per AZ, IPs from your subnets',
    caption:
      'Each AZ you turn on gets a load balancer node. The nodes take IP addresses from your subnets. ' +
      'The load balancer DNS name returns the node IPs (TTL 60 s). Each node sends traffic to healthy targets by private IP. The dashed line shows cross-zone traffic, which happens only if cross-zone is turned on. ' +
      'Exam hint: an NLB has one static IP per AZ (Elastic IP optional). An ALB needs a /27 or larger subnet with 8 free IPs to scale.',
    nodes: [
      I('users', 535, 0, 'Res_Users', 'Users'),
      N('dns', 740, 20, 250, 'DNS name returns node IPs, TTL 60 s'),
      G('vpc', 'vpc', 230, 140, 760, 520, 'VPC'),
      G('aza', 'az', 255, 175, 350, 460, 'AZ a'),
      G('azb', 'az', 625, 175, 350, 460, 'AZ b'),
      G('puba', 'public', 270, 210, 320, 160, 'Public subnet'),
      G('pubb', 'public', 640, 210, 320, 160, 'Public subnet'),
      I('na', 355, 250, 'Res_Amazon-VPC_Elastic-Network-Interface', 'LB node', 'IP from this subnet'),
      I('nb', 725, 250, 'Res_Amazon-VPC_Elastic-Network-Interface', 'LB node', 'IP from this subnet'),
      G('priva', 'private', 270, 400, 320, 215, 'Private subnet'),
      G('privb', 'private', 640, 400, 320, 215, 'Private subnet'),
      I('ea', 355, 470, EC2, 'Target', 'EC2'),
      I('eb', 725, 470, EC2, 'Target', 'EC2'),
      N('nlb', 230, 690, 760, 'NLB: one network interface and static IP per AZ. ALB: keep 8 free IPs per subnet.'),
    ],
    edges: [
      E('users', 'na', undefined, { from: 'b', to: 't' }),
      E('users', 'nb', undefined, { from: 'b', to: 't' }),
      E('na', 'ea'),
      E('nb', 'eb'),
      E('na', 'eb', undefined, { dashed: true, tone: 'muted' }),
    ],
  },
];
