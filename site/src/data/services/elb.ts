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
    { scope: 'az', why: 'A load balancer runs one node in each AZ you turn on. The cross-zone setting decides if nodes also send traffic to targets in other AZs' },
  ],
  oneLine: 'One fixed DNS name in front of many servers. The load balancer spreads traffic, checks server health, and ends HTTPS (decrypts it) for you.',
  where: 'A load balancer lives in your VPC. You pick subnets in 2 or more AZs (ALB needs at least 2). Internet-facing load balancers go in public subnets. Internal load balancers go in private subnets. The targets can be in private subnets.',
  builtOn: {
    text: 'A load balancer is a set of nodes, one node in each AZ you turn on. The nodes use IPs from your subnets. The load balancer\'s DNS name returns the node IPs. An NLB gets one network interface per AZ, and each interface has a fixed IP. An ALB needs 8 free IPs in each subnet so the ALB can scale.',
    parts: [{ name: 'Load balancer node per AZ' }, { name: 'Network interfaces in your subnets', serviceId: 'vpc' }, { name: 'DNS name (TTL 60 s)' }],
    diagrams: ['built-elb-nodes'],
  },
  variants: [
    {
      title: 'The four types',
      rows: [
        { name: 'Application Load Balancer', short: 'ALB', pick: 'HTTP/HTTPS apps, microservices, containers. Routes by path, host, header or query string', note: 'Layer 7. HTTP/2, WebSocket, redirects, fixed responses. Targets: EC2, ECS tasks, Lambda, private IPs' },
        { name: 'Network Load Balancer', short: 'NLB', pick: 'TCP/UDP, millions of requests per second, or clients need fixed IPs', note: 'Layer 4. One static IP per AZ (can be an Elastic IP). An NLB can sit in front of an ALB' },
        { name: 'Gateway Load Balancer', short: 'GWLB', pick: 'Send all traffic through third-party firewalls / IDS / IPS first', note: 'Layer 3 (IP packets). GENEVE protocol on port 6081. The app does not see the GWLB (transparent)' },
        { name: 'Classic Load Balancer', short: 'CLB', pick: 'Do not pick for new work', note: 'Old generation (2009). One certificate only, because CLB has no SNI' },
      ],
    },
    {
      title: 'Target groups',
      rows: [
        { name: 'Instance target', pick: 'Normal case: one app per instance', note: 'Traffic goes to the primary private IP of the primary ENI' },
        { name: 'IP target', pick: 'Several apps on the same port on one instance, ECS tasks, or on-premises servers', note: 'Any private IP on any ENI of the instance' },
        { name: 'Lambda target', pick: 'An ALB calls a function', note: 'ALB only' },
        { name: 'ALB target', pick: 'NLB in front of an ALB (static IPs + layer 7 rules)', note: 'NLB only' },
        { name: 'Weighted target groups', pick: 'Blue/green or canary inside one ALB', note: 'One listener rule forwards to 2+ target groups by weight, e.g. 90 / 10. No DNS caching delay. Works in one Region only' },
      ],
    },
    {
      title: 'Sticky session cookies',
      rows: [
        { name: 'Duration-based cookie', pick: 'The load balancer decides how long a user sticks to the same target', note: 'Cookie name AWSALB (ALB) / AWSELB (CLB)' },
        { name: 'Application-based cookie (custom)', pick: 'Your app sets its own cookie', note: 'Cookie may have any name except AWSALB, AWSALBAPP, AWSALBTG' },
        { name: 'Application-based cookie (ALB-made)', pick: 'The ALB makes this cookie to go with your app cookie', note: 'Cookie name AWSALBAPP' },
      ],
    },
    {
      title: 'Cross-zone load balancing',
      rows: [
        { name: 'ALB', pick: 'On by default (can turn off per target group)', note: 'No charge for traffic between AZs' },
        { name: 'NLB / GWLB', pick: 'Off by default', note: 'If cross-zone is turned on, you pay for traffic between AZs' },
        { name: 'CLB', pick: 'Off by default via API/CLI, but on by default in the console', note: 'No charge' },
      ],
    },
  ],
  lookAlikes: [
    { name: 'Amazon Route 53', serviceId: 'route53', diff: 'DNS only: Route 53 answers "which IP?" Traffic never passes through Route 53. Multi-value routing is not a load balancer.' },
    { name: 'AWS Global Accelerator', serviceId: 'global-accelerator', diff: 'Gives two global anycast IPs at the edge. Traffic then rides the AWS network to your ALB/NLB/EC2 in any region.' },
    { name: 'Amazon CloudFront', serviceId: 'cloudfront', diff: 'Caches content at edge locations. CloudFront often sits in front of an ALB.' },
    { name: 'Route 53 weighted records', serviceId: 'route53', diff: 'Blue/green by DNS. Works across Regions, but clients and resolvers cache DNS, so the shift is slow. ALB weighted target groups shift at once, but only in one Region.' },
    { name: 'Amazon API Gateway', diff: 'Front door for APIs: auth, throttling, API keys. API Gateway often sits in front of Lambda.' },
  ],
  numbers: [
    { label: 'Health check pass', value: 'HTTP 200 on the health check path (set per target group)' },
    { label: 'Deregistration delay', value: '1 to 3,600 s, default 300 s, 0 means off' },
    { label: 'Sticky duration', value: '1 second to 7 days' },
    { label: 'ALB rule priority', value: '1 to 50,000, lowest number wins' },
    { label: 'GWLB protocol', value: 'GENEVE, port 6081' },
    { label: 'NLB fixed IPs', value: 'one static IP per AZ' },
  ],
  tips: [
    'If the question says path / host / header routing, microservices or Lambda targets, pick ALB. The real client IP is in X-Forwarded-For.',
    'If the question says TCP/UDP, extreme speed, or static/Elastic IPs, pick NLB.',
    'If the question says third-party appliances, inspect all traffic, or GENEVE 6081, pick GWLB.',
    'If the question says many TLS certificates on one load balancer, pick ALB or NLB (because they support SNI). CLB holds only one certificate.',
    'The instance security group should allow only the load balancer\'s security group, on the traffic port and the health check port.',
    'If all targets are unhealthy, check the health check path and the target security group. When all targets are unhealthy, ALB fails open and sends traffic to all of them.',
    'If the question says blue/green, no DNS caching, one Region, pick ALB weighted target groups. If it says across Regions, pick Route 53 weighted records.',
    'If the question says NLB with several apps on the same port on one instance, pick the IP target type, not the instance target type.',
    'Connection Draining (CLB) and Deregistration Delay (ALB/NLB) are the same feature.',
  ],
  diagrams: ['elb-alb-routing', 'elb-multi-az-web', 'elb-gwlb', 'elb-weighted-blue-green'],
  links: [
    { to: 'ec2', kind: 'front', label: 'spreads traffic to' },
    { to: 'lambda', kind: 'front', label: 'ALB can call' },
    { to: 'acm', kind: 'uses', label: 'TLS certificates' },
    { to: 'cloudwatch', kind: 'sends', label: 'metrics' },
  ],
};
