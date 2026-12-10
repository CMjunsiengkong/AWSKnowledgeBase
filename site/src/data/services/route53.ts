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
    { scope: 'onprem', why: 'Resolver inbound/outbound endpoints pass DNS questions between your VPCs and your data center' },
  ],
  oneLine: 'AWS\'s DNS service. Route 53 turns names like www.example.com into IP addresses. Route 53 also registers domains and checks the health of your endpoints.',
  where:
    'Route 53 is a global service, so there is no region to pick. Public hosted zones (sets of DNS records) answer the whole internet. ' +
    'Private hosted zones answer only inside the VPCs you attach to them. The "53" in the name is the DNS port.',
  variants: [
    {
      title: 'Routing policies',
      rows: [
        { name: 'Simple', pick: 'One resource', note: 'No health checks. If a record has many values, the client picks a value at random' },
        { name: 'Weighted', pick: 'Split traffic by %, e.g. test a new version on 10%', note: 'Weight 0 means no traffic. Health checks work' },
        { name: 'Latency', pick: 'Send users to the fastest region', note: 'You tag each record with its region' },
        { name: 'Failover', pick: 'Active-passive: a backup site takes over when the main site dies', note: 'One primary (health check required) + one secondary' },
        { name: 'Geolocation', pick: 'By where the user is: language, legal limits', note: 'By continent, country or US state. Add a Default record for users who match no rule' },
        { name: 'Geoproximity', pick: 'Shift traffic between regions with a "bias"', note: 'A bigger bias means a bigger area. Needs Traffic Flow. Non-AWS sites use latitude/longitude' },
        { name: 'IP-based', pick: 'Known client IP ranges (e.g. one ISP) go to a set endpoint', note: 'Lists of CIDRs mapped to locations' },
        { name: 'Multi-value', pick: 'Return several healthy IPs, client chooses', note: 'Returns up to 8 healthy records. Not a load balancer' },
      ],
    },
    {
      title: 'Record types',
      rows: [
        { name: 'A', pick: 'Maps a name to an IPv4 address' },
        { name: 'AAAA', pick: 'Maps a name to an IPv6 address' },
        { name: 'CNAME', pick: 'Maps a name to another name', note: 'Not allowed at the zone apex (example.com)' },
        { name: 'NS', pick: 'Which name servers answer for the zone' },
        { name: 'Alias (A/AAAA)', pick: 'Maps a name to an AWS resource (ELB, CloudFront, S3 website, API Gateway...)', note: 'Works at the apex. Alias queries are free. No TTL to set. Not for EC2 DNS names' },
      ],
    },
    {
      title: 'Health checks',
      rows: [
        { name: 'Endpoint check', pick: 'Public app or server', note: '~15 checkers worldwide. A 2xx/3xx answer means healthy. Checks every 30 s (or 10 s, paid). Allow the checker IPs in your firewall' },
        { name: 'Calculated check', pick: 'Combine many checks (AND / OR / NOT)', note: 'Up to 255 child checks' },
        { name: 'CloudWatch alarm check', pick: 'Private resource in a VPC', note: 'Checkers cannot reach private IPs, so watch an alarm instead' },
      ],
    },
    {
      title: 'Hosted zones and Resolver',
      rows: [
        { name: 'Public hosted zone', pick: 'Records for a public domain', note: '$0.50 per month per zone' },
        { name: 'Private hosted zone', pick: 'Private names (db.company.internal) inside VPCs' },
        { name: 'Resolver inbound endpoint', pick: 'Your data center asks AWS for AWS names' },
        { name: 'Resolver outbound endpoint', pick: 'AWS asks your data center for the data center\'s names', note: 'Inbound and outbound endpoints both need VPN or Direct Connect' },
      ],
    },
  ],
  lookAlikes: [
    { name: 'Elastic Load Balancing', serviceId: 'elb', diff: 'Traffic flows through a load balancer. Route 53 only answers a DNS question, then steps aside.' },
    { name: 'AWS Global Accelerator', serviceId: 'global-accelerator', diff: 'Fixed anycast IPs and fast failover, because there is no DNS cache to wait for.' },
    { name: 'CloudFront geo restriction', serviceId: 'cloudfront', diff: 'CloudFront geo restriction blocks countries from content. Geolocation routing instead sends users from those countries somewhere else.' },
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
    'If the question says root domain (example.com) to an ELB or CloudFront, pick an Alias record, never CNAME (because CNAME is not allowed at the zone apex).',
    'TTL is required on every record except Alias.',
    'If the question says shift traffic between regions, pick Geoproximity bias. If it says per-country rules, pick Geolocation. If it says fastest, pick Latency.',
    'If the question says health check for a private resource, pick a CloudWatch alarm check.',
    'If the domain was bought elsewhere but DNS is in Route 53, create a public hosted zone. Then copy the zone\'s 4 NS records to the registrar.',
    'If the question says DNS both ways with a data center, pick Resolver inbound + outbound endpoints.',
  ],
  diagrams: ['r53-failover', 'r53-latency', 'r53-hybrid-dns'],
  links: [
    { to: 'elb', kind: 'front', label: 'Alias' },
    { to: 'cloudfront', kind: 'front', label: 'Alias' },
    { to: 's3', kind: 'front', label: 'Alias (website)' },
    { to: 'cloudwatch', kind: 'uses', label: 'alarm health check' },
  ],
};
