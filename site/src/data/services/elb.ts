import type { Service } from '../../types';

export const elb: Service = {
  id: 'elb',
  name: 'Elastic Load Balancing',
  short: 'ELB',
  icon: 'Arch_Elastic-Load-Balancing',
  job: 'network',
  home: 'subnet-public',
  status: 'full',
  notes: 'ELB',
  aliases: ['load balancer', 'target group', 'sticky session', 'cross-zone'],
  touches: [
    { scope: 'subnet-private', why: 'An internal (private) load balancer sits in private subnets' },
    { scope: 'az', why: 'It runs one node in each AZ you turn on. Cross-zone setting decides if nodes send to other AZs' },
  ],
  oneLine: 'One fixed DNS name in front of many servers. It spreads traffic, checks health, and ends HTTPS for you.',
  where: 'Lives in your VPC. You pick subnets in 2 or more AZs (ALB needs at least 2). Internet-facing ones go in public subnets; internal ones in private subnets. Targets can be in private subnets.',
  builtOn: {
    text: 'A load balancer is a set of nodes, one in each AZ you turn on. Nodes use IPs from your subnets. Its DNS name returns the node IPs. NLB gets one network interface per AZ, with a fixed IP. ALB needs 8 free IPs in each subnet to scale.',
    parts: [{ name: 'Load balancer node per AZ' }, { name: 'Network interfaces in your subnets', serviceId: 'vpc' }, { name: 'DNS name (TTL 60 s)' }],
    diagrams: ['built-elb-nodes'],
  },
  variants: [
    {
      title: 'The four types',
      rows: [
        { name: 'Application Load Balancer', short: 'ALB', pick: 'HTTP/HTTPS apps, microservices, containers. Route by path, host, header, query string', note: 'Layer 7. HTTP/2, WebSocket, redirects, fixed responses. Targets: EC2, ECS tasks, Lambda, private IPs' },
        { name: 'Network Load Balancer', short: 'NLB', pick: 'TCP/UDP, millions of requests per second, or clients need fixed IPs', note: 'Layer 4. One static IP per AZ (can be an Elastic IP). Can sit in front of an ALB' },
        { name: 'Gateway Load Balancer', short: 'GWLB', pick: 'Send all traffic through third-party firewalls / IDS / IPS first', note: 'Layer 3 (IP packets). GENEVE protocol on port 6081. Transparent to the app' },
        { name: 'Classic Load Balancer', short: 'CLB', pick: 'Do not pick for new work', note: 'Old generation (2009). One certificate only, no SNI' },
      ],
    },
    {
      title: 'Target groups',
      rows: [
        { name: 'Instance target', pick: 'Normal case: one app per instance', note: 'Traffic goes to the primary private IP of the primary ENI' },
        { name: 'IP target', pick: 'Several apps on the same port on one instance, ECS tasks, or on-premises servers', note: 'Any private IP on any ENI of the instance' },
        { name: 'Lambda target', pick: 'ALB calls a function', note: 'ALB only' },
        { name: 'ALB target', pick: 'NLB in front of an ALB (static IPs + layer 7 rules)', note: 'NLB only' },
        { name: 'Weighted target groups', pick: 'Blue/green or canary inside one ALB', note: 'One listener rule forwards to 2+ target groups by weight, e.g. 90 / 10. No DNS caching. One Region only' },
      ],
    },
    {
      title: 'Sticky session cookies',
      rows: [
        { name: 'Duration-based cookie', pick: 'Load balancer decides how long a user sticks', note: 'Name AWSALB (ALB) / AWSELB (CLB)' },
        { name: 'Application-based cookie (custom)', pick: 'Your app sets its own cookie', note: 'Any name except AWSALB, AWSALBAPP, AWSALBTG' },
        { name: 'Application-based cookie (ALB-made)', pick: 'Companion to your app cookie', note: 'Name AWSALBAPP' },
      ],
    },
    {
      title: 'Cross-zone load balancing',
      rows: [
        { name: 'ALB', pick: 'On by default (can turn off per target group)', note: 'No charge for traffic between AZs' },
        { name: 'NLB / GWLB', pick: 'Off by default', note: 'You pay for traffic between AZs if turned on' },
        { name: 'CLB', pick: 'Off via API/CLI, on by default in the console', note: 'No charge' },
      ],
    },
  ],
  lookAlikes: [
    { name: 'Amazon Route 53', serviceId: 'route53', diff: 'DNS only: it answers "which IP?" Traffic never passes through it. Multi-value is not a load balancer.' },
    { name: 'AWS Global Accelerator', serviceId: 'global-accelerator', diff: 'Two global anycast IPs at the edge, then AWS network to your ALB/NLB/EC2 in any region.' },
    { name: 'Amazon CloudFront', serviceId: 'cloudfront', diff: 'Caches content at edge locations. Often sits in front of an ALB.' },
    { name: 'Route 53 weighted records', serviceId: 'route53', diff: 'Blue/green by DNS: works across Regions, but clients and resolvers cache DNS, so the shift is slow. ALB weighted target groups shift at once, in one Region.' },
    { name: 'Amazon API Gateway', diff: 'Front door for APIs: auth, throttling, API keys. Often in front of Lambda.' },
  ],
  numbers: [
    { label: 'Health check pass', value: 'HTTP 200 on the health check path (set per target group)' },
    { label: 'Deregistration delay', value: '1 to 3,600 s, default 300 s, 0 = off' },
    { label: 'Sticky duration', value: '1 second to 7 days' },
    { label: 'ALB rule priority', value: '1 to 50,000, lowest number wins' },
    { label: 'GWLB protocol', value: 'GENEVE, port 6081' },
    { label: 'NLB fixed IPs', value: 'one static IP per AZ' },
  ],
  tips: [
    'Path / host / header routing, microservices, Lambda targets = ALB. Real client IP is in X-Forwarded-For.',
    'TCP/UDP, extreme speed, or static/Elastic IPs = NLB.',
    'Third-party appliances, inspect all traffic, GENEVE 6081 = GWLB.',
    'Many TLS certificates on one load balancer = ALB or NLB (SNI). CLB = one certificate.',
    'Instance security group should allow only the load balancer\'s security group, on the traffic port and the health check port.',
    'Targets all unhealthy = check the health check path and the target security group. If all are unhealthy, ALB fails open and sends to all of them.',
    'Blue/green, no DNS caching, one Region = ALB weighted target groups. Across Regions = Route 53 weighted records.',
    'NLB, several apps on the same port on one instance = IP target type (not instance).',
    'Connection Draining (CLB) = Deregistration Delay (ALB/NLB).',
  ],
  diagrams: ['elb-alb-routing', 'elb-multi-az-web', 'elb-gwlb', 'elb-weighted-blue-green'],
  links: [
    { to: 'ec2', kind: 'front', label: 'spreads traffic to' },
    { to: 'lambda', kind: 'front', label: 'ALB can call' },
    { to: 'acm', kind: 'uses', label: 'TLS certificates' },
    { to: 'cloudwatch', kind: 'sends', label: 'metrics' },
  ],
};
