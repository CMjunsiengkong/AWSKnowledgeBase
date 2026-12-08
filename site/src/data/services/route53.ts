import type { Service } from '../../types';

export const route53: Service = {
  id: 'route53',
  name: 'Amazon Route 53',
  icon: 'Arch_Amazon-Route-53',
  job: 'network',
  home: 'global',
  status: 'full',
  notes: 'Route 53',
  aliases: ['dns', 'r53', 'hosted zone', 'routing policy', 'alias record', 'resolver'],
  touches: [
    { scope: 'vpc', why: 'Private hosted zones and the Route 53 Resolver answer only inside your VPCs' },
    { scope: 'onprem', why: 'Resolver inbound/outbound endpoints share DNS with your data center' },
  ],
  oneLine: 'AWS\'s DNS: turns names like www.example.com into IP addresses. Also registers domains and checks health.',
  where:
    'A global service: no region to pick. Public hosted zones answer the whole internet. ' +
    'Private hosted zones answer only inside the VPCs you attach. The name "53" is the DNS port.',
  variants: [
    {
      title: 'Routing policies',
      rows: [
        { name: 'Simple', pick: 'One resource', note: 'No health checks. Many values = client picks one at random' },
        { name: 'Weighted', pick: 'Split traffic by %, e.g. test a new version on 10%', note: 'Weight 0 = no traffic. Health checks OK' },
        { name: 'Latency', pick: 'Send users to the fastest region', note: 'You tag each record with its region' },
        { name: 'Failover', pick: 'Active-passive: backup site when the main one dies', note: 'One primary (health check required) + one secondary' },
        { name: 'Geolocation', pick: 'By where the user is: language, legal limits', note: 'Continent, country or US state. Add a Default record' },
        { name: 'Geoproximity', pick: 'Shift traffic between regions with a "bias"', note: 'Bigger bias = bigger area. Needs Traffic Flow. Non-AWS sites use latitude/longitude' },
        { name: 'IP-based', pick: 'Known client IP ranges (e.g. one ISP) go to a set endpoint', note: 'Lists of CIDRs mapped to locations' },
        { name: 'Multi-value', pick: 'Return several healthy IPs, client chooses', note: 'Up to 8 healthy records. Not a load balancer' },
      ],
    },
    {
      title: 'Record types',
      rows: [
        { name: 'A', pick: 'Name -> IPv4' },
        { name: 'AAAA', pick: 'Name -> IPv6' },
        { name: 'CNAME', pick: 'Name -> another name', note: 'Not allowed at the zone apex (example.com)' },
        { name: 'NS', pick: 'Which name servers answer for the zone' },
        { name: 'Alias (A/AAAA)', pick: 'Name -> AWS resource (ELB, CloudFront, S3 website, API Gateway...)', note: 'Works at the apex. Free queries. No TTL to set. Not for EC2 DNS names' },
      ],
    },
    {
      title: 'Health checks',
      rows: [
        { name: 'Endpoint check', pick: 'Public app or server', note: '~15 checkers worldwide. 2xx/3xx = healthy. Every 30 s (or 10 s, paid). Allow checker IPs in your firewall' },
        { name: 'Calculated check', pick: 'Combine many checks (AND / OR / NOT)', note: 'Up to 255 child checks' },
        { name: 'CloudWatch alarm check', pick: 'Private resource in a VPC', note: 'Checkers cannot reach private IPs, so watch an alarm instead' },
      ],
    },
    {
      title: 'Hosted zones and Resolver',
      rows: [
        { name: 'Public hosted zone', pick: 'Records for a public domain', note: '$0.50 per month each' },
        { name: 'Private hosted zone', pick: 'Private names (db.company.internal) inside VPCs' },
        { name: 'Resolver inbound endpoint', pick: 'Your data center asks AWS for AWS names' },
        { name: 'Resolver outbound endpoint', pick: 'AWS asks your data center for its names', note: 'Both need VPN or Direct Connect' },
      ],
    },
  ],
  lookAlikes: [
    { name: 'Elastic Load Balancing', serviceId: 'elb', diff: 'Traffic flows through a load balancer. Route 53 only answers a DNS question, then steps aside.' },
    { name: 'AWS Global Accelerator', serviceId: 'global-accelerator', diff: 'Fixed anycast IPs and fast failover (no DNS cache wait).' },
    { name: 'CloudFront geo restriction', serviceId: 'cloudfront', diff: 'Blocks countries from content. Geolocation routing sends them somewhere else.' },
  ],
  numbers: [
    { label: 'Hosted zone', value: '$0.50 per month' },
    { label: 'Domain', value: 'from about $12 per year' },
    { label: 'Multi-value answers', value: 'up to 8 healthy records' },
    { label: 'Health check interval', value: '30 s standard, 10 s fast' },
    { label: 'Calculated check', value: 'up to 255 children' },
    { label: 'Healthy when', value: 'more than 18% of checkers say healthy' },
    { label: 'SLA', value: '100% availability' },
  ],
  tips: [
    'Root domain (example.com) to an ELB or CloudFront = Alias record, never CNAME.',
    'TTL is required on every record except Alias.',
    'Shift traffic between regions = Geoproximity bias. Per-country rules = Geolocation. Fastest = Latency.',
    'Health check for a private resource = CloudWatch alarm.',
    'Domain bought elsewhere + Route 53 DNS = public hosted zone, then copy its 4 NS records to the registrar.',
    'DNS both ways with a data center = Resolver inbound + outbound endpoints.',
  ],
  diagrams: ['r53-failover', 'r53-latency', 'r53-hybrid-dns'],
  links: [
    { to: 'elb', kind: 'front', label: 'Alias' },
    { to: 'cloudfront', kind: 'front', label: 'Alias' },
    { to: 's3', kind: 'front', label: 'Alias (website)' },
    { to: 'cloudwatch', kind: 'uses', label: 'alarm health check' },
  ],
};
