import type { Diagram } from '../../types';
import { E, G, I } from './h';

const ALB = 'Res_Elastic-Load-Balancing_Application-Load-Balancer';
const R53 = 'Arch_Amazon-Route-53';

export const route53Diagrams: Diagram[] = [
  {
    id: 'r53-failover',
    serviceId: 'route53',
    title: 'Failover routing: active-passive across regions',
    caption:
      'Route 53 answers with the primary record while the primary\'s health check passes. When the primary fails, Route 53 answers with the secondary record instead. ' +
      'There is exactly one primary and one secondary, and the primary must have a health check. ' +
      'Clients keep the old answer until the answer\'s TTL (cache time) runs out, so keep the TTL low.',
    nodes: [
      I('users', 0, 200, 'Res_Users', 'Users'),
      I('r53', 270, 200, R53, 'Route 53', 'failover policy'),
      I('hc', 270, 20, 'Res_Magnifying-Glass', 'Health check', 'every 30 s'),
      G('ra', 'region', 620, 0, 230, 200, 'Primary: ap-southeast-1'),
      I('pa', 660, 60, ALB, 'ALB + app', 'serving'),
      G('rb', 'region', 620, 250, 230, 200, 'Secondary: ap-southeast-2'),
      I('pb', 660, 310, ALB, 'ALB + app', 'standby'),
    ],
    edges: [
      E('users', 'r53', 'DNS query'),
      E('r53', 'pa', 'answer: primary', { tone: 'good', to: 'b' }),
      E('r53', 'pb', 'only if primary unhealthy', { dashed: true }),
      E('hc', 'pa', 'checks', { dashed: true, tone: 'muted' }),
      E('hc', 'r53', 'status', { dashed: true, tone: 'muted', from: 'b', to: 't' }),
    ],
  },
  {
    id: 'r53-latency',
    serviceId: 'route53',
    title: 'Latency routing: send users to the fastest region',
    caption:
      'Each record is tagged with its region. Route 53 answers with the region that has the lowest measured delay for that user. Then the user connects to that region directly. ' +
      'Latency is not distance: a German user could be sent to the US if the US is faster for that user. ' +
      'If the rule must be "where the user is" (law, language), use geolocation routing instead.',
    nodes: [
      I('ua', 0, 40, 'Res_Users', 'Users in Malaysia'),
      I('ue', 0, 330, 'Res_Users', 'Users in Germany'),
      I('r53', 260, 185, R53, 'Route 53', 'latency policy'),
      G('ra', 'region', 600, 0, 240, 180, 'ap-southeast-1 (Singapore)'),
      I('aa', 640, 55, ALB, 'ALB'),
      G('rb', 'region', 600, 290, 240, 180, 'eu-central-1 (Frankfurt)'),
      I('ab', 640, 345, ALB, 'ALB'),
    ],
    edges: [
      E('ua', 'r53', 'query'),
      E('ue', 'r53', 'query'),
      E('r53', 'aa', 'fastest for Malaysia'),
      E('r53', 'ab', 'fastest for Germany'),
      E('ua', 'aa', 'then connects', { dashed: true, tone: 'good', from: 't', to: 't' }),
      E('ue', 'ab', 'then connects', { dashed: true, tone: 'good', from: 'b', to: 'b' }),
    ],
  },
  {
    id: 'r53-hybrid-dns',
    serviceId: 'route53',
    title: 'Hybrid DNS: Resolver inbound + outbound endpoints',
    caption:
      'Inbound endpoint: your data center\'s DNS server forwards questions about AWS names (app.aws.internal) to the inbound endpoint. ' +
      'Outbound endpoint: with a forwarding rule, the Route 53 Resolver sends questions about on-premises names (web.onprem.private) to your DNS server. ' +
      'Both endpoints are ENIs (network cards) in your VPC. Both endpoints need a VPN or Direct Connect link.',
    nodes: [
      G('vpc', 'vpc', 0, 0, 520, 470, 'VPC (AWS)'),
      I('ec2', 40, 210, 'Res_Amazon-EC2_Instance', 'EC2', 'asks web.onprem.private'),
      I('res', 300, 210, 'Res_Amazon-Route-53_Resolver', 'Route 53 Resolver', '+ private zone app.aws.internal', { w: 200 }),
      I('inb', 325, 70, 'Res_Amazon-VPC_Endpoints', 'Inbound endpoint'),
      I('outb', 325, 350, 'Res_Amazon-VPC_Endpoints', 'Outbound endpoint', 'forwarding rule'),
      G('link', 'plain', 580, 0, 220, 470, 'VPN or Direct Connect', undefined, { spans: true }),
      G('dc', 'onprem', 850, 0, 330, 470, 'Your data center'),
      I('dns', 940, 110, 'Res_Server', 'On-prem DNS server', 'owns web.onprem.private'),
      I('srv', 940, 300, 'Res_Servers', 'On-prem servers', 'ask app.aws.internal'),
    ],
    edges: [
      E('srv', 'dns', 'query', { from: 't', to: 'b' }),
      E('dns', 'inb', 'forward *.aws.internal', { from: 't', to: 't' }),
      E('inb', 'res', undefined, { from: 'b', to: 't' }),
      E('ec2', 'res', 'query', { to: 'l' }),
      E('res', 'outb'),
      E('outb', 'dns', 'forward *.onprem.private'),
    ],
  },
];
