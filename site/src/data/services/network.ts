import type { Service } from '../../types';

export const networkServices: Service[] = [
  // ---------------------------------------------------------------- CloudFront
  {
    id: 'cloudfront',
    name: 'Amazon CloudFront',
    icon: 'Arch_Amazon-CloudFront',
    job: 'network',
    home: 'edge',
    status: 'full',
    notes: 'CloudFront & Global Accelerator',
    touches: [
      { scope: 'global', why: 'CloudFront is a global service, so there is no region to pick. The WAF web ACL and ACM certificate for CloudFront live in us-east-1' },
      { scope: 'region', why: 'Origins (S3 bucket, ALB, API Gateway) sit in a region' },
      { scope: 'subnet-private', why: 'With a VPC origin, CloudFront reaches a private ALB, NLB or EC2. The ALB, NLB or EC2 is never exposed to the internet' },
    ],
    oneLine:
      'CloudFront is the AWS content delivery network (CDN). CloudFront caches your content at edge locations near users, so pages load faster.',
    where:
      'CloudFront runs at edge locations all over the world, not in your region. ' +
      'Your origin (where the real files live) stays in one region. ' +
      'When an edge location has no copy of a file (a cache miss), the edge location fetches the file from the origin and keeps a copy. ' +
      'Then the edge location serves the next user from its cache.',
    builtOn: {
      text: 'Between the edge locations and your origin sit bigger regional edge caches. A regional edge cache keeps less popular files longer. When an edge location has a cache miss, CloudFront checks the regional edge cache before it asks your origin.',
      parts: [
        { name: 'Edge locations (POPs)', serviceId: 'global-infra' },
        { name: 'Regional edge caches' },
        { name: 'Your origin (S3, ALB, ...)', serviceId: 's3' },
      ],
      diagrams: ['built-cloudfront-regional-cache'],
    },
    variants: [
      {
        title: 'Origins (where CloudFront fetches from)',
        rows: [
          { name: 'S3 bucket + Origin Access Control', short: 'OAC', pick: 'Private S3 files, served only through CloudFront', note: 'Bucket stays private. Bucket policy allows only this distribution. OAC works with SSE-KMS and uploads (PUT)' },
          { name: 'Origin Access Identity', short: 'OAI', pick: 'Exam history only', note: 'Old way to lock S3 to CloudFront. AWS now recommends OAC' },
          { name: 'S3 website endpoint (custom origin)', pick: 'Bucket set up as a static website (redirects, index pages)', note: 'Counts as a custom HTTP origin. A website endpoint cannot use OAC, so the bucket must be public' },
          { name: 'VPC origin', pick: 'App in private subnets: private ALB, NLB or EC2', note: 'Newer and safest way. Nothing faces the internet. CloudFront is the only way in' },
          { name: 'Public ALB / EC2 (custom origin)', pick: 'Older way for app servers', note: 'The ALB or EC2 must be public. Its security group must allow the CloudFront edge IP ranges. You keep that IP list up to date' },
          { name: 'Any HTTP backend', pick: 'API Gateway, on-premises web server, other HTTP endpoint', note: 'Custom origin' },
          { name: 'Origin group (failover)', pick: 'Switch to a backup origin when the main one returns errors', note: 'Primary + secondary origin, e.g. S3 buckets in two regions' },
        ],
      },
      {
        title: 'Edge functions: CloudFront Functions vs Lambda@Edge',
        rows: [
          { name: 'CloudFront Functions', pick: 'Tiny, very fast changes on every request: rewrite URL, add header, check a JWT token, normalize cache key', note: 'JavaScript only. Under 1 ms. Millions of requests/s. Viewer request/response only. No network, no body access' },
          { name: 'Lambda@Edge', pick: 'Heavier logic: call AWS or other services, read the body, use libraries', note: 'Node.js or Python. 5 s (viewer) to 30 s (origin). Viewer and origin triggers. You write the function in us-east-1, then CloudFront copies the function everywhere' },
        ],
      },
      {
        title: 'Control access and cache',
        rows: [
          { name: 'Regional edge cache', pick: 'Bigger mid-tier cache between the edge locations and the origin', note: 'Automatic, no setup. Keeps objects longer than a small edge location, so fewer requests go to the origin' },
          { name: 'Geo restriction', pick: 'Block or allow whole countries (copyright, licensing)', note: 'Allow list or block list. Country found from a third-party Geo-IP database' },
          { name: 'Cache invalidation', pick: 'New origin content must show now, before the TTL ends', note: 'Invalidate the whole cache (/*) or chosen paths (/index.html, /images/*). After that, the next request goes to the origin' },
          { name: 'TTL (time to live)', pick: 'How long the edge keeps a copy', note: 'Default 24 hours. Set by cache policy or origin Cache-Control headers' },
          { name: 'CloudFront signed URL', pick: 'Give one user access to one private file', note: 'Signed with your key. Different from an S3 pre-signed URL, which goes straight to S3' },
          { name: 'CloudFront signed cookies', pick: 'Give one user access to many private files', note: 'URLs stay the same' },
        ],
      },
      {
        title: 'Price classes (pay-as-you-go)',
        rows: [
          { name: 'Price Class All', pick: 'Best speed everywhere', note: 'Uses every edge location. Highest cost' },
          { name: 'Price Class 200', pick: 'Most of the world, lower cost', note: 'Skips the most expensive areas (e.g. South America, Australia)' },
          { name: 'Price Class 100', pick: 'Cheapest. For users mainly in North America and Europe', note: 'Only the cheapest areas (North America, Europe, Israel)' },
          { name: 'Flat-rate plans', pick: 'Fixed monthly price instead of per-GB billing', note: 'Free and paid tiers seen in the console. Names and contents may change' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Global Accelerator', serviceId: 'global-accelerator', diff: 'Global Accelerator has no cache. Global Accelerator gives 2 fixed IPs and carries any TCP/UDP traffic to your region. CloudFront caches HTTP content instead.' },
      { name: 'S3 Cross-Region Replication', serviceId: 's3', diff: 'Copies the bucket to a few chosen regions, near real time, with no cache. Good for dynamic data. CloudFront caches static content everywhere instead.' },
      { name: 'S3 Transfer Acceleration', serviceId: 's3', diff: 'Speeds up uploads to one bucket through edge locations, but does not cache anything.' },
      { name: 'S3 pre-signed URL', serviceId: 's3', diff: 'An S3 pre-signed URL goes straight to S3 with the signer\'s rights. A CloudFront signed URL goes through CloudFront.' },
    ],
    numbers: [
      { label: 'Points of presence', value: '750+ in 100+ cities (lecture said ~216)' },
      { label: 'Default TTL', value: '24 hours' },
      { label: 'CloudFront Functions', value: 'under 1 ms, JavaScript' },
      { label: 'Lambda@Edge', value: '5 s viewer, 30 s origin' },
      { label: 'Invalidation', value: 'first 1,000 paths per month free' },
      { label: 'S3 -> CloudFront transfer', value: 'free' },
      { label: 'CloudFront -> internet', value: 'about $0.085 per GB (US, lecture)' },
    ],
    tips: [
      'If the question says "CDN", pick CloudFront.',
      'If the question says private S3 content through CloudFront, pick OAC + bucket policy.',
      'If the question says CloudFront in front of a private ALB, NLB or EC2, pick a VPC origin.',
      'If the question says changed files must show now, pick a cache invalidation.',
      'If the question says block countries for licensing, pick geo restriction.',
      'If the question says a simple header or URL change at huge scale, pick CloudFront Functions. If the logic calls other services or runs long, pick Lambda@Edge.',
      'If the question says static content everywhere, pick CloudFront. If the question says dynamic content in a few regions, pick S3 Cross-Region Replication.',
    ],
    diagrams: ['cloudfront-s3-oac', 'cloudfront-alb-origin', 'cloudfront-signed-url'],
    links: [
      { to: 's3', kind: 'front', label: 'origin (OAC)' },
      { to: 'elb', kind: 'front', label: 'VPC origin' },
      { to: 'lambda', kind: 'uses', label: 'Lambda@Edge' },
      { to: 'acm', kind: 'uses', label: 'cert in us-east-1' },
      { to: 'global-accelerator', kind: 'alternative', label: 'edge network' },
    ],
    aliases: ['CDN', 'edge location', 'OAC', 'OAI', 'Lambda@Edge', 'CloudFront Functions', 'origin access control', 'price class', 'invalidation'],
  },

  // ---------------------------------------------------------------- Global Accelerator
  {
    id: 'global-accelerator',
    name: 'AWS Global Accelerator',
    icon: 'Arch_AWS-Global-Accelerator',
    job: 'network',
    home: 'edge',
    status: 'full',
    notes: 'CloudFront & Global Accelerator',
    touches: [
      { scope: 'global', why: 'Global Accelerator is a global service, so the region picker shows "Global"' },
      { scope: 'region', why: 'Endpoint groups (ALB, NLB, EC2, Elastic IP) sit in one or more regions' },
    ],
    oneLine:
      'Global Accelerator gives your app 2 fixed anycast IPs (one IP served from many places). Users enter AWS at the nearest edge location. Then user traffic rides the private AWS network to your app.',
    where:
      'Global Accelerator is global. Users connect to the nearest edge location. ' +
      'From that edge location, traffic crosses the AWS backbone (the private AWS network), not the public internet. ' +
      'Endpoints live in regions and can be public or private. Global Accelerator caches nothing.',
    variants: [
      {
        title: 'IP types',
        rows: [
          { name: 'Unicast IP', pick: 'Normal case: one server, one IP' },
          { name: 'Anycast IP', pick: 'Many servers share one IP. Each client reaches the nearest server', note: 'What Global Accelerator gives you: 2 static IPv4 (4 if dual-stack)' },
        ],
      },
      {
        title: 'Parts of an accelerator',
        rows: [
          { name: 'Standard accelerator', pick: 'Send users to the best healthy endpoint', note: 'The normal type' },
          { name: 'Custom routing accelerator', pick: 'Map each user to a set EC2 instance and port (e.g. game sessions)', note: 'No health-based choice. Your app decides the mapping' },
          { name: 'Listener', pick: 'Protocol (TCP/UDP) + port to accept' },
          { name: 'Endpoint group', pick: 'One endpoint group per region', note: 'Traffic dial (% to this region), health checks, port overrides' },
          { name: 'Endpoint', pick: 'ALB, NLB, EC2 instance or Elastic IP', note: 'Weights per endpoint. Optional client affinity by source IP' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon CloudFront', serviceId: 'cloudfront', diff: 'CloudFront caches HTTP content at the edge. Global Accelerator caches nothing and only proxies TCP/UDP traffic to your app.' },
      { name: 'Route 53 latency / failover routing', serviceId: 'route53', diff: 'Route 53 routing is DNS-based, so clients may cache old DNS answers. Global Accelerator IPs never change, so failover does not wait for DNS caches.' },
      { name: 'Elastic IP', serviceId: 'ec2', diff: 'An Elastic IP is one fixed IP in one region. Global Accelerator IPs are global and front many regions.' },
    ],
    numbers: [
      { label: 'Static IPs', value: '2 anycast IPv4 (4 with dual-stack)' },
      { label: 'Endpoint types', value: 'ALB, NLB, EC2, Elastic IP' },
      { label: 'Regional failover', value: 'fast; lecture says under 1 minute (AWS docs give no number)' },
    ],
    tips: [
      'If the question says fixed IPs + many regions, pick Global Accelerator.',
      'If the question says non-HTTP traffic (gaming, IoT, VoIP over UDP) that needs global speed, pick Global Accelerator.',
      'If the question says client firewalls need to allow only 2 IPs, pick Global Accelerator.',
      'If the question says fast regional failover with no DNS cache problem, pick Global Accelerator.',
      'If the question says WAF and a fixed IP, pick Global Accelerator in front of an ALB, with the web ACL on the ALB.',
      'If the question says blue/green but clients cache DNS, pick the Global Accelerator traffic dial or endpoint weights. The traffic dial shifts traffic in seconds with no DNS, but Route 53 weighted routing waits for DNS caches.',
    ],
    diagrams: ['global-accelerator-multi-region'],
    links: [
      { to: 'elb', kind: 'front', label: 'ALB / NLB endpoint' },
      { to: 'ec2', kind: 'front', label: 'EC2 / EIP endpoint' },
    ],
    aliases: ['GA', 'anycast', 'static IP', 'AGA'],
  },

  // ---------------------------------------------------------------- Transit Gateway
  {
    id: 'transit-gateway',
    name: 'AWS Transit Gateway',
    short: 'TGW',
    icon: 'Arch_AWS-Transit-Gateway',
    job: 'network',
    home: 'region',
    status: 'full',
    notes: 'VPC Connectivity',
    touches: [
      { scope: 'vpc', why: 'Each VPC attaches to the transit gateway once' },
      { scope: 'onprem', why: 'Site-to-Site VPN and Direct Connect gateway also attach to the transit gateway' },
    ],
    oneLine:
      'Transit Gateway is a central hub. Transit Gateway joins thousands of VPCs and your on-premises network. Everything attached can talk to everything else attached (transitive routing).',
    where:
      'A transit gateway is regional. To reach another region, you peer two transit gateways. ' +
      'You can share a transit gateway with other accounts through Resource Access Manager (RAM).',
    variants: [
      {
        title: 'What attaches to it',
        rows: [
          { name: 'VPC attachment', pick: 'Join a VPC to the hub', note: 'Replaces a mesh of VPC peerings' },
          { name: 'Site-to-Site VPN attachment', pick: 'Join an on-premises site over IPsec', note: 'One VPN reaches all attached VPCs' },
          { name: 'Direct Connect gateway attachment', pick: 'Join on-premises over Direct Connect', note: 'Uses a transit virtual interface. Lets many accounts/VPCs share one DX' },
          { name: 'Transit Gateway peering', pick: 'Join a transit gateway in another region' },
        ],
      },
      {
        title: 'Features',
        rows: [
          { name: 'Transit gateway route tables', pick: 'Control which attachments may talk to which', note: 'e.g. keep prod and dev VPCs apart' },
          { name: 'ECMP (equal-cost multi-path)', pick: 'More VPN bandwidth', note: 'Spreads traffic over many VPN tunnels. Needs dynamic (BGP) routing, not static' },
          { name: 'IP multicast', pick: 'One sender, many receivers', note: 'The only AWS service that supports multicast' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'VPC peering', serviceId: 'vpc', diff: 'Peering is a one-to-one link, not transitive, with no hourly charge. A TGW is a transitive hub, paid per attachment and per GB.' },
      { name: 'Direct Connect gateway', serviceId: 'direct-connect', diff: 'A DX gateway links one DX to VPCs in many regions. Those VPCs cannot talk to each other through the DX gateway. Pair the DX gateway with a TGW for a full hub.' },
      { name: 'VPN CloudHub', serviceId: 'site-to-site-vpn', diff: 'CloudHub is a hub for many customer sites on one virtual private gateway. A TGW is the hub for VPCs plus sites.' },
    ],
    numbers: [
      { label: 'VPN to a VGW', value: '1 connection, max 1.25 Gbps per tunnel' },
      { label: 'VPN to TGW with ECMP', value: 'both tunnels used: 2.5 Gbps per VPN. Add more VPNs for more bandwidth' },
      { label: 'Cost', value: 'per attachment-hour + per GB processed' },
    ],
    tips: [
      'If the question says many VPCs + on-premises, all talking to each other, pick Transit Gateway.',
      'If the question says IP multicast, pick Transit Gateway (the only option).',
      'If the question says more VPN throughput, pick several VPNs to a TGW with ECMP.',
      'If the question says share one Direct Connect across accounts, pick this path: DX to DX gateway to Transit Gateway to VPCs.',
      'If the question says share a TGW across accounts, pick Resource Access Manager.',
    ],
    diagrams: ['transit-gateway-hub-spoke', 'transit-gateway-route-isolation'],
    links: [
      { to: 'vpc', kind: 'connects', label: 'VPC attachment' },
      { to: 'site-to-site-vpn', kind: 'connects', label: 'VPN (ECMP)' },
      { to: 'direct-connect', kind: 'connects', label: 'via DX gateway' },
      { to: 'ram', kind: 'uses', label: 'share accounts' },
    ],
    aliases: ['hub and spoke', 'ECMP', 'multicast', 'TGW peering'],
  },

  // ---------------------------------------------------------------- Site-to-Site VPN
  {
    id: 'site-to-site-vpn',
    name: 'AWS Site-to-Site VPN',
    icon: 'Arch_AWS-Site-to-Site-VPN',
    job: 'network',
    home: 'onprem',
    status: 'full',
    notes: 'VPC Connectivity',
    touches: [
      { scope: 'vpc', why: 'The VPN can end on a virtual private gateway attached to the VPC' },
      { scope: 'region', why: 'Or the VPN can end on a Transit Gateway, which is a regional hub' },
    ],
    oneLine:
      'Site-to-Site VPN is an encrypted (IPsec) link between your data center and AWS. The link runs over the public internet. Site-to-Site VPN is quick to set up.',
    where:
      'On your side is a customer gateway device in your data center. ' +
      'On the AWS side is a virtual private gateway on one VPC, or a Transit Gateway. Each VPN connection has 2 tunnels.',
    variants: [
      {
        title: 'The two ends',
        rows: [
          { name: 'Virtual private gateway', short: 'VGW', pick: 'AWS end for one VPC', note: 'You attach the VGW to the VPC. You can set the VGW ASN' },
          { name: 'Customer gateway', short: 'CGW', pick: 'Your end: a software or hardware device', note: 'Use the device\'s public IP. If the device sits behind NAT (NAT-T on), use the NAT device\'s public IP' },
          { name: 'Transit Gateway', short: 'TGW', pick: 'AWS end for many VPCs at once', note: 'Allows ECMP for more bandwidth' },
        ],
      },
      {
        title: 'Options',
        rows: [
          { name: 'Static routing', pick: 'Simple, fixed on-premises ranges' },
          { name: 'Dynamic routing (BGP)', pick: 'Routes are learned automatically', note: 'Needed for ECMP and CloudHub' },
          { name: 'Route propagation', pick: 'Easiest way to route to on-prem: turn it on in the VPC subnet route tables', note: 'The subnet route table needs a route to the on-prem range through the VGW. Route propagation adds it for you; otherwise add a static route by hand' },
          { name: 'Accelerated VPN', pick: 'Better speed for far-away sites', note: 'Traffic enters AWS at the nearest edge through Global Accelerator. Only works on a Transit Gateway VPN' },
          { name: 'Large bandwidth tunnel', pick: 'Need more than 1.25 Gbps per tunnel', note: 'Newer. Up to 5 Gbps per tunnel' },
          { name: 'VPN CloudHub', pick: 'Many branch offices talk to each other through AWS', note: 'Many VPNs on one VGW, dynamic routing. Hub and spoke, cheap, over the internet' },
          { name: 'VPN over Direct Connect', pick: 'Direct Connect + encryption', note: 'IPsec on top of the private DX line' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Direct Connect', serviceId: 'direct-connect', diff: 'Direct Connect is a private physical line with steady speed, but takes weeks to set up and is not encrypted. VPN runs over the internet, is encrypted, and takes minutes to set up.' },
      { name: 'AWS Client VPN', serviceId: 'client-vpn', diff: 'Client VPN connects one user\'s laptop to AWS. Site-to-Site VPN connects a whole network to AWS.' },
    ],
    numbers: [
      { label: 'Tunnels per connection', value: '2' },
      { label: 'Speed per tunnel', value: '1.25 Gbps (large tunnels up to 5 Gbps)' },
    ],
    tips: [
      'If the question says a quick, encrypted link to on-premises, pick Site-to-Site VPN.',
      'The VGW is on the AWS side. The CGW is on your side.',
      'If the question says the VPN is up but there is no traffic, turn on route propagation.',
      'If the question says you cannot ping EC2 from on-premises, allow ICMP inbound in the security group.',
      'If the question says a cheap backup for Direct Connect, pick Site-to-Site VPN.',
      'If the question says many branch sites talk to each other through AWS, pick VPN CloudHub.',
    ],
    diagrams: ['site-to-site-vpn-two-tunnels', 'site-to-site-vpn-cloudhub'],
    links: [
      { to: 'vpc', kind: 'connects', label: 'virtual private gateway' },
      { to: 'direct-connect', kind: 'alternative', label: 'backup link' },
    ],
    aliases: ['VPN', 'IPsec', 'VGW', 'CGW', 'virtual private gateway', 'customer gateway', 'CloudHub'],
  },

  // ---------------------------------------------------------------- Direct Connect
  {
    id: 'direct-connect',
    name: 'AWS Direct Connect',
    short: 'DX',
    icon: 'Arch_AWS-Direct-Connect',
    job: 'network',
    home: 'onprem',
    status: 'full',
    notes: 'VPC Connectivity',
    touches: [
      { scope: 'vpc', why: 'A private VIF (virtual interface) ends on the VPC\'s virtual private gateway' },
      { scope: 'region', why: 'A public VIF reaches public AWS services like S3. A transit VIF reaches a Transit Gateway' },
    ],
    oneLine:
      'Direct Connect is a private physical line from your data center to AWS. The line does not go over the internet, so speed is steady and bandwidth is high.',
    where:
      'Your router connects to an AWS Direct Connect location (a data center near you). ' +
      'From the Direct Connect location, the line reaches your VPCs and AWS services. ' +
      'If you pick a location in the same region as your VPC, the cost is lower.',
    variants: [
      {
        title: 'Connection types',
        rows: [
          { name: 'Dedicated connection', pick: 'Big, fixed bandwidth on your own port', note: '1, 10, 100 or 400 Gbps. You request the port from AWS, then a DX partner finishes the setup' },
          { name: 'Hosted connection', pick: 'Smaller speeds, change capacity on demand', note: 'From 50 Mbps. Ordered through a DX partner' },
        ],
      },
      {
        title: 'Virtual interfaces (VIF)',
        rows: [
          { name: 'Private VIF', pick: 'Reach private resources in a VPC (EC2...)', note: 'Ends on a virtual private gateway or a Direct Connect gateway' },
          { name: 'Public VIF', pick: 'Reach public AWS services (S3, Glacier) without the internet' },
          { name: 'Transit VIF', pick: 'Reach a Transit Gateway through a Direct Connect gateway' },
          { name: 'Direct Connect gateway', pick: 'One DX to VPCs in many regions (or accounts)', note: 'Global resource. Path: private VIF to DX gateway to the VGW in each region. Works in any Region except China. Not transitive: VPCs cannot talk to each other through the DX gateway' },
        ],
      },
      {
        title: 'Resiliency and security',
        rows: [
          { name: 'High resiliency', pick: 'Critical workloads', note: 'One connection at each of 2 DX locations' },
          { name: 'Maximum resiliency', pick: 'Most critical workloads', note: '2 connections on separate devices at each of 2 locations, so 4 connections in total' },
          { name: 'Site-to-Site VPN as backup', pick: 'Cheap failover when DX fails', note: 'A second DX is expensive' },
          { name: 'VPN over Direct Connect', pick: 'Need encryption in transit', note: 'DX is private but not encrypted on its own' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Site-to-Site VPN', serviceId: 'site-to-site-vpn', diff: 'VPN runs over the internet, is encrypted, and is ready in minutes. DX is a private line with steady speed, but takes weeks to set up.' },
      { name: 'AWS Snow Family', serviceId: 'snow', diff: 'Snow means you ship a device to move a huge one-off dataset. DX is for ongoing traffic instead.' },
    ],
    numbers: [
      { label: 'Dedicated speeds', value: '1, 10, 100, 400 Gbps' },
      { label: 'Hosted speeds', value: 'from 50 Mbps (lecture says up to 25 Gbps; AWS docs seen list up to 10 Gbps)' },
      { label: 'Setup time', value: 'often more than 1 month' },
      { label: 'Maximum resiliency', value: '2 locations x 2 connections' },
      { label: 'Main cost', value: 'port hours + data transfer OUT per GB (data in is free)' },
      { label: 'DX gateway reach', value: 'any Region except China' },
    ],
    tips: [
      'If the question says a steady, high-bandwidth, private link to AWS, pick Direct Connect.',
      'If the question says data must transfer within a week, do NOT pick Direct Connect (because setup takes over a month), unless a DX connection already exists.',
      'If the question says DX + encryption, run a VPN over Direct Connect.',
      'If the question says VPCs in many regions over one DX, pick a Direct Connect gateway.',
      'A DX gateway does not route VPC to VPC. If VPCs must talk to each other, add peering or a Transit Gateway.',
      'If the question says cut DX cost, keep big data flows inside AWS and send only small results out over DX (because you pay per GB out).',
      'If the question says a cheap backup for DX, pick Site-to-Site VPN.',
    ],
    diagrams: ['direct-connect-dxgw-multi-region', 'direct-connect-vpn-backup', 'direct-connect-max-resiliency'],
    links: [
      { to: 'vpc', kind: 'connects', label: 'private VIF' },
      { to: 's3', kind: 'connects', label: 'public VIF' },
    ],
    aliases: ['DX gateway', 'Direct Connect gateway', 'VIF', 'virtual interface', 'dedicated connection', 'hosted connection'],
  },

  // ---------------------------------------------------------------- PrivateLink
  {
    id: 'privatelink',
    name: 'AWS PrivateLink',
    icon: 'Arch_AWS-PrivateLink',
    job: 'network',
    home: 'subnet-private',
    status: 'full',
    notes: 'VPC Connectivity',
    touches: [
      { scope: 'region', why: 'PrivateLink reaches regional AWS services (SQS, KMS, CloudWatch...) without the internet' },
      { scope: 'onprem', why: 'Interface endpoints can be reached from on-premises over VPN or Direct Connect' },
    ],
    oneLine:
      'PrivateLink lets you reach an AWS service, or another company\'s service, through a private IP in your own subnet. Traffic needs no internet and no NAT.',
    where:
      'An interface endpoint is an ENI (network card) with a private IP in your subnet. ' +
      'Traffic stays on the AWS network. Interface endpoints are redundant and scale on their own.',
    builtOn: {
      text: 'On your side, PrivateLink is just the interface endpoint (an ENI). On the provider side, PrivateLink is an endpoint service, with a Network Load Balancer in front of the real servers.',
      parts: [
        { name: 'Network card (ENI)', serviceId: 'vpc' },
        { name: 'Network Load Balancer', serviceId: 'elb' },
      ],
      diagrams: ['built-vpc-endpoints', 'privatelink-saas'],
    },
    variants: [
      {
        title: 'Endpoint kinds',
        rows: [
          { name: 'Interface endpoint', pick: 'Private access to most AWS services, or from on-premises / another VPC', note: 'ENI with a private IP. Needs a security group. Paid per hour + per GB. Turn on private DNS in the VPC' },
          { name: 'Endpoint service (your own)', pick: 'Share your app with other VPCs or accounts, one-way, no peering', note: 'Put a Network Load Balancer in front of the app. Consumers make an interface endpoint to your endpoint service. Consumer and provider IP ranges may overlap' },
          { name: 'Gateway Load Balancer endpoint', pick: 'Send traffic to firewall appliances in another VPC', note: 'Also runs on PrivateLink' },
          { name: 'Gateway endpoint (not PrivateLink)', pick: 'S3 or DynamoDB from inside the VPC', note: 'Free route table entry. Usually the exam answer for S3/DynamoDB. Not reachable from on-premises' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Gateway endpoint', serviceId: 'vpc', diff: 'A gateway endpoint is free and only a route table entry, for S3 and DynamoDB only. An interface endpoint is a paid ENI for almost any service.' },
      { name: 'VPC peering', serviceId: 'vpc', diff: 'Peering opens whole networks to each other, and the IP ranges must not overlap. PrivateLink exposes one service only.' },
      { name: 'NAT gateway', serviceId: 'vpc', diff: 'A NAT gateway sends traffic out to the public internet and costs per GB. Endpoints keep traffic private.' },
    ],
    numbers: [
      { label: 'Interface endpoint cost', value: 'per hour + per GB processed' },
      { label: 'Gateway endpoint cost', value: 'free' },
    ],
    tips: [
      'If the question says private access to S3 or DynamoDB, pick a gateway endpoint (free).',
      'If the question says private access to any other AWS service, pick an interface endpoint (PrivateLink).',
      'If the question says reach S3 privately from on-premises, or from a VPC in another Region (over peering or TGW), pick an interface endpoint, not a gateway endpoint.',
      'Interface endpoints are highly available and scale on their own. So you do not need to build HA around interface endpoints.',
      'If the question says expose your service to hundreds of other VPCs or accounts with no peering, pick NLB + PrivateLink endpoint service.',
      'If the question says an endpoint is not working, check the VPC DNS settings and route tables.',
    ],
    diagrams: ['privatelink-saas'],
    links: [
      { to: 'elb', kind: 'uses', label: 'NLB endpoint service' },
      { to: 'direct-connect', kind: 'connects', label: 'reach from on-prem' },
    ],
    aliases: ['VPC endpoint', 'interface endpoint', 'endpoint service', 'GWLB endpoint'],
  },

  // ---------------------------------------------------------------- API Gateway
  {
    id: 'api-gateway',
    name: 'Amazon API Gateway',
    icon: 'Arch_Amazon-API-Gateway',
    job: 'network',
    home: 'region',
    status: 'full',
    notes: 'API Gateway, Step Functions & Cognito',
    touches: [
      { scope: 'edge', why: 'Edge-optimized APIs take requests through CloudFront edge locations' },
      { scope: 'vpc', why: 'Private APIs answer only through interface endpoints. A VPC link reaches private load balancers' },
      { scope: 'onprem', why: 'An HTTP integration can sit in front of an on-premises API' },
    ],
    oneLine:
      'API Gateway is a serverless front door for APIs. API Gateway adds auth, throttling, API keys, caching and versions in front of Lambda, HTTP backends or AWS services.',
    where:
      'API Gateway is a regional service. Even an edge-optimized API lives in one region. ' +
      'Only the entry point of an edge-optimized API is at the edge. ' +
      'Changes go live only after you deploy the API to a stage (dev, test, prod).',
    variants: [
      {
        title: 'Endpoint types',
        rows: [
          { name: 'Edge-optimized', pick: 'Clients all over the world (default)', note: 'Routed through CloudFront edges. ACM certificate must be in us-east-1' },
          { name: 'Regional', pick: 'Clients in the same region, or you want your own CloudFront in front', note: 'ACM certificate in the same region as the API' },
          { name: 'Private', pick: 'Only callers inside your VPC', note: 'Through interface VPC endpoints. Access set by a resource policy' },
        ],
      },
      {
        title: 'API types',
        rows: [
          { name: 'REST API', pick: 'Full feature set: API keys, usage plans, caching, WAF, transforms', note: 'Public or private' },
          { name: 'HTTP API', pick: 'Simple, cheaper, faster proxy to Lambda or HTTP', note: 'Fewer features (no caching, no API keys, no WAF)' },
          { name: 'WebSocket API', pick: 'Two-way, real-time messages (chat, live feeds)' },
        ],
      },
      {
        title: 'Integrations (backends)',
        rows: [
          { name: 'Lambda function', pick: 'Most common: full serverless REST API', note: 'Proxy integration passes the whole request to Lambda. Lambda returns the status, headers and body' },
          { name: 'HTTP', pick: 'Put auth, throttling, caching in front of an ALB or on-premises API' },
          { name: 'AWS service', pick: 'Call an AWS API with no code: start Step Functions, send to SQS, put to Kinesis', note: 'Clients get no AWS credentials' },
          { name: 'VPC link', pick: 'Reach a private load balancer in your VPC' },
          { name: 'Mock', pick: 'Return a fixed reply, no backend (testing)' },
        ],
      },
      {
        title: 'Security',
        rows: [
          { name: 'IAM (SigV4)', pick: 'Internal callers with AWS credentials, e.g. EC2 roles' },
          { name: 'Cognito user pool authorizer', pick: 'External users of web/mobile apps', note: 'The user sends a token, and API Gateway checks the token' },
          { name: 'Lambda authorizer', short: 'custom authorizer', pick: 'Your own auth logic, e.g. third-party tokens' },
          { name: 'Resource policy', pick: 'Allow/deny by account, IP or VPC endpoint', note: 'Required for private APIs' },
          { name: 'API keys + usage plans', pick: 'Rate limits and quotas per customer', note: 'REST API only' },
          { name: 'AWS WAF', pick: 'Block bad HTTP requests (SQL injection, rate limits)', note: 'On REST APIs' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Application Load Balancer', serviceId: 'elb', diff: 'An ALB also fronts Lambda and checks Cognito logins. But an ALB has no API keys, throttling per client, caching or versions.' },
      { name: 'AWS AppSync', diff: 'AppSync runs managed GraphQL APIs. API Gateway runs REST, HTTP and WebSocket APIs.' },
    ],
    numbers: [
      { label: 'Integration timeout', value: '29 s default. Regional and private REST APIs can raise the timeout, but edge-optimized stays at 29 s' },
      { label: 'Payload size', value: '10 MB max' },
      { label: 'Account throttle', value: '10,000 requests/s per region (soft), burst 5,000' },
      { label: 'Cache TTL', value: 'default 300 s, max 3,600 s' },
      { label: 'Edge-optimized cert', value: 'ACM in us-east-1' },
    ],
    tips: [
      'If the question says serverless REST API, pick API Gateway + Lambda (+ DynamoDB).',
      'If the question needs API keys, per-client throttling, caching or versions, pick API Gateway.',
      'If the question says edge-optimized custom domain, put the ACM certificate in us-east-1. For a Regional API, put the certificate in the same region as the API.',
      'If the question says the API must be reachable only inside the VPC, pick private API + interface endpoint + resource policy.',
      'If the question says clients write to Kinesis or SQS with no AWS keys, pick the API Gateway AWS service integration.',
      'If the error is "Missing Authentication Token", there is no matching route, or the API is not deployed to the stage.',
    ],
    diagrams: ['api-gateway-cognito-lambda', 'api-gateway-vpc-link'],
    links: [
      { to: 'lambda', kind: 'front', label: 'integration' },
      { to: 'step-functions', kind: 'front', label: 'AWS service' },
      { to: 'kinesis-data-streams', kind: 'front', label: 'AWS service' },
      { to: 'cognito', kind: 'uses', label: 'user pool auth' },
      { to: 'acm', kind: 'uses', label: 'custom domain cert' },
    ],
    aliases: ['APIGW', 'REST API', 'HTTP API', 'WebSocket API', 'Lambda authorizer', 'custom authorizer', 'usage plan', 'API key'],
  },

  // ---------------------------------------------------------------- Client VPN (grey)
  {
    id: 'client-vpn',
    name: 'AWS Client VPN',
    icon: 'Arch_AWS-Client-VPN',
    job: 'network',
    home: 'onprem',
    status: 'grey',
    touches: [
      { scope: 'vpc', why: 'The Client VPN endpoint is joined to subnets in your VPC' },
    ],
    oneLine:
      'Client VPN is a managed VPN for single users. A laptop runs an OpenVPN-based client and connects securely into your VPC.',
    where:
      'Users can be anywhere. The Client VPN endpoint is associated with one or more subnets in a VPC. ' +
      'From the VPC, users can go on to peered VPCs or on-premises (over Site-to-Site VPN or Direct Connect).',
    builtOn: {
      text: 'When you associate a subnet with the Client VPN endpoint, that subnet gets Client VPN network cards (ENIs). User traffic enters the VPC through these ENIs, over TLS.',
      parts: [
        { name: 'OpenVPN client' },
        { name: 'Network cards (ENIs) in your subnets', serviceId: 'vpc' },
      ],
      diagrams: ['built-client-vpn-enis'],
    },
    variants: [
      {
        title: 'How users log in',
        rows: [
          { name: 'Active Directory', pick: 'Company users in AWS Directory Service or on-premises AD' },
          { name: 'SAML federation', pick: 'Company single sign-on identity provider' },
          { name: 'Mutual certificate', pick: 'Each device gets a client certificate' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Site-to-Site VPN', serviceId: 'site-to-site-vpn', diff: 'Site-to-Site VPN joins a whole office network. Client VPN joins one person\'s device.' },
    ],
    tips: [
      'If the question says remote workers need secure access to private VPC resources, pick Client VPN.',
      'If the question says a whole office or data center to AWS, pick Site-to-Site VPN, not Client VPN.',
    ],
    links: [
      { to: 'vpc', kind: 'connects', label: 'endpoint in subnets' },
      { to: 'directory-service', kind: 'uses', label: 'AD login' },
    ],
    aliases: ['remote access VPN', 'OpenVPN'],
  },

  // ---------------------------------------------------------------- WAF
  {
    id: 'waf',
    name: 'AWS WAF',
    short: 'WAF',
    icon: 'Arch_AWS-WAF',
    job: 'security',
    home: 'global',
    status: 'full',
    notes: 'WAF, Shield & Firewall Manager',
    touches: [
      { scope: 'edge', why: 'When a web ACL is attached to CloudFront, WAF filters requests at the edge' },
      { scope: 'region', why: 'Web ACLs for ALB, API Gateway, AppSync, Cognito are regional' },
    ],
    oneLine:
      'WAF is a web application firewall. WAF filters HTTP requests (Layer 7) with rules, for example against SQL injection, bad IPs or too many requests.',
    where:
      'A web ACL (a set of WAF rules) is regional and attaches to resources in the same region. ' +
      'Only a web ACL for CloudFront is global, and you manage that web ACL in us-east-1.',
    builtOn: {
      text:
        'WAF has no front door of its own. When you attach a web ACL to a resource, that resource sends each request to WAF to check.',
      parts: [
        { name: 'CloudFront', serviceId: 'cloudfront' },
        { name: 'Application Load Balancer', serviceId: 'elb' },
        { name: 'API Gateway REST API', serviceId: 'api-gateway' },
        { name: 'AppSync GraphQL API' },
        { name: 'Cognito user pool', serviceId: 'cognito' },
        { name: 'App Runner', serviceId: 'app-runner' },
      ],
      diagrams: ['built-waf-web-acl'],
    },
    variants: [
      {
        title: 'What it can protect',
        rows: [
          { name: 'Amazon CloudFront', pick: 'Filter at the edge, before traffic reaches the region', note: 'Global web ACL' },
          { name: 'Application Load Balancer', pick: 'Web app behind an ALB' },
          { name: 'API Gateway (REST API)', pick: 'Public APIs' },
          { name: 'AppSync GraphQL API', pick: 'GraphQL APIs' },
          { name: 'Cognito user pool', pick: 'Protect sign-in and sign-up pages' },
          { name: 'Also: App Runner, Verified Access, Amplify', pick: 'Other web front ends', note: 'Per current AWS docs' },
          { name: 'NOT Network Load Balancer', pick: 'NLB is Layer 4, so WAF cannot attach to an NLB', note: 'Exam trap' },
        ],
      },
      {
        title: 'Rule types in a web ACL',
        rows: [
          { name: 'IP set', pick: 'Allow or block listed IPs', note: 'Up to 10,000 IPs per set. For more IPs, use more rules' },
          { name: 'Match on headers, body, URI', pick: 'Block SQL injection or cross-site scripting (XSS)' },
          { name: 'Size constraint', pick: 'Reject very large requests, e.g. over 2 MB' },
          { name: 'Geo match', pick: 'Allow or block countries' },
          { name: 'Rate-based rule', pick: 'Cap requests per IP (DDoS, brute force)', note: 'e.g. block an IP over a set count per time window' },
          { name: 'Rule group', pick: 'Reuse the same set of rules in many web ACLs' },
          { name: 'AWS managed rules', pick: 'Ready-made protection (common exploits, bad IP reputation)', note: 'Some free; paid ones like Bot Control and account takeover prevention' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Shield', serviceId: 'shield', diff: 'Shield stops DDoS floods (Layer 3/4, plus L7 with Advanced). WAF filters requests by your rules.' },
      { name: 'AWS Network Firewall', serviceId: 'network-firewall', diff: 'Network Firewall protects a whole VPC, Layer 3-7, any protocol. WAF covers HTTP only, on web front ends.' },
      { name: 'Security group / NACL', serviceId: 'vpc', diff: 'Security groups and NACLs are IP and port filters (Layer 3/4). Security groups and NACLs cannot see SQL injection or HTTP headers.' },
      { name: 'CloudFront geo restriction', serviceId: 'cloudfront', diff: 'CloudFront geo restriction is a simple country block on a distribution. WAF geo match can combine with other rules.' },
    ],
    numbers: [
      { label: 'Web ACL', value: '$5 per month' },
      { label: 'Rule', value: '$1 per month each' },
      { label: 'Requests', value: '$0.60 per million' },
      { label: 'IP set', value: 'up to 10,000 IPs' },
    ],
    tips: [
      'If the question says SQL injection, XSS, or block by HTTP header, pick WAF.',
      'If the question puts WAF on an NLB, that is not possible. Pick an ALB instead.',
      'If the question says brute force or a flood from single IPs, pick a rate-based rule.',
      'If the question says WAF + a fixed IP, pick Global Accelerator in front of an ALB, with the web ACL on the ALB.',
      'If the question says block a client IP behind CloudFront, pick WAF on CloudFront (because a NACL only sees CloudFront IPs).',
    ],
    diagrams: ['waf-rate-limit'],
    links: [
      { to: 'cloudfront', kind: 'protects', label: 'web ACL' },
      { to: 'elb', kind: 'protects', label: 'ALB only' },
      { to: 'api-gateway', kind: 'protects', label: 'REST API' },
      { to: 'cognito', kind: 'protects', label: 'user pool' },
    ],
    aliases: ['Web Application Firewall', 'web ACL', 'rate-based rule', 'SQL injection', 'XSS'],
  },

  // ---------------------------------------------------------------- Shield
  {
    id: 'shield',
    name: 'AWS Shield',
    icon: 'Arch_AWS-Shield',
    job: 'security',
    home: 'global',
    status: 'full',
    notes: 'WAF, Shield & Firewall Manager',
    touches: [
      { scope: 'edge', why: 'Shield is strongest at edge services: CloudFront, Global Accelerator, Route 53' },
      { scope: 'region', why: 'Shield Advanced also covers ELB and Elastic IPs (EC2) in regions' },
    ],
    oneLine:
      'Shield protects against DDoS (distributed denial of service) attacks. A DDoS attack is a flood of traffic from many machines.',
    where:
      'Shield Standard is on for every account, for free. Shield Advanced is a paid subscription for the resources you choose.',
    variants: [
      {
        title: 'Tiers',
        rows: [
          { name: 'Shield Standard', pick: 'Every customer, always', note: 'Free. Stops SYN/UDP floods, reflection and other Layer 3/4 attacks' },
          { name: 'Shield Advanced', pick: 'Frequent or large attacks on business-critical apps', note: '$3,000/month per organization, 1-year commitment. Covers EC2 (Elastic IP), ELB, CloudFront, Global Accelerator, Route 53' },
        ],
      },
      {
        title: 'Shield Advanced extras',
        rows: [
          { name: 'Shield Response Team', short: 'SRT', pick: '24/7 help from AWS DDoS experts during an attack' },
          { name: 'Cost protection', pick: 'Refund of extra fees from scaling caused by an attack' },
          { name: 'Automatic Layer 7 mitigation', pick: 'Creates and deploys WAF rules for you' },
          { name: 'Advanced reporting', pick: 'Detailed attack visibility' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS WAF', serviceId: 'waf', diff: 'WAF filters HTTP requests by your rules. Shield absorbs DDoS floods.' },
      { name: 'AWS Firewall Manager', serviceId: 'firewall-manager', diff: 'Firewall Manager rolls out Shield Advanced (and WAF, SGs) across all accounts. Firewall Manager does not block traffic itself.' },
    ],
    numbers: [
      { label: 'Shield Standard', value: 'free' },
      { label: 'Shield Advanced', value: '$3,000/month per org, 1-year commitment' },
    ],
    tips: [
      'If the question says DDoS + 24/7 expert team + cost protection, pick Shield Advanced.',
      'Basic Layer 3/4 DDoS protection is already on for free (Shield Standard).',
      'If the question says DDoS-resilient design, pick Route 53 + CloudFront or Global Accelerator + Shield + WAF + ELB + Auto Scaling, with the backend hidden.',
    ],
    diagrams: ['shield-ddos-resilient'],
    links: [
      { to: 'cloudfront', kind: 'protects', label: 'DDoS' },
      { to: 'global-accelerator', kind: 'protects', label: 'DDoS' },
      { to: 'route53', kind: 'protects', label: 'DDoS' },
      { to: 'elb', kind: 'protects', label: 'Advanced' },
      { to: 'waf', kind: 'uses', label: 'auto L7 rules' },
    ],
    aliases: ['DDoS', 'Shield Advanced', 'Shield Standard', 'SRT', 'DRT'],
  },

  // ---------------------------------------------------------------- Firewall Manager
  {
    id: 'firewall-manager',
    name: 'AWS Firewall Manager',
    icon: 'Arch_AWS-Firewall-Manager',
    job: 'security',
    home: 'global',
    status: 'full',
    notes: 'WAF, Shield & Firewall Manager',
    touches: [
      { scope: 'region', why: 'Security policies are created per region' },
    ],
    oneLine:
      'Firewall Manager is one place to set firewall rules for every account in your AWS Organization. New resources get the rules automatically.',
    where:
      'Firewall Manager works across all accounts of an AWS Organization. You make each policy per region, then Firewall Manager applies the policy to all accounts.',
    builtOn: {
      text:
        'Firewall Manager needs AWS Organizations and AWS Config. ' +
        'Config keeps recording resource changes in each account. Firewall Manager uses those Config records to check WAF, Shield and security group policies.',
      parts: [
        { name: 'AWS Organizations', serviceId: 'organizations' },
        { name: 'AWS Config', serviceId: 'config' },
        { name: 'WAF', serviceId: 'waf' },
        { name: 'Shield Advanced', serviceId: 'shield' },
      ],
      diagrams: ['built-firewall-manager-config'],
    },
    variants: [
      {
        title: 'Policy types',
        rows: [
          { name: 'WAF policy', pick: 'Same web ACL rules on all ALBs, API Gateways, CloudFront' },
          { name: 'Shield Advanced policy', pick: 'Turn on Shield Advanced org-wide', note: 'ALB, CLB, NLB, Elastic IP, CloudFront' },
          { name: 'Security group policy', pick: 'Common security groups / audit SGs on EC2, ALB, ENI' },
          { name: 'Network Firewall policy', pick: 'Deploy AWS Network Firewall in VPCs' },
          { name: 'Route 53 Resolver DNS Firewall policy', pick: 'Block bad domains in DNS lookups from VPCs' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS WAF', serviceId: 'waf', diff: 'WAF holds the rules on one resource. Firewall Manager pushes WAF rules to all accounts.' },
      { name: 'AWS Organizations SCPs', serviceId: 'organizations', diff: 'SCPs limit what IAM can do. Firewall Manager rolls out network and firewall rules instead.' },
    ],
    numbers: [
      { label: 'Policy cost', value: 'about $100 per policy per month (lecture; not confirmed)' },
    ],
    tips: [
      'If the question says the same WAF, Shield or SG rules across many accounts, pick Firewall Manager.',
      'If the question says new resources must get rules automatically, pick Firewall Manager.',
      'WAF protects one app. Shield stops DDoS. Firewall Manager manages WAF and Shield org-wide.',
    ],
    diagrams: ['firewall-manager-org-policies'],
    links: [
      { to: 'organizations', kind: 'uses', label: 'all accounts' },
      { to: 'waf', kind: 'uses', label: 'deploys rules' },
      { to: 'shield', kind: 'uses', label: 'deploys Advanced' },
      { to: 'network-firewall', kind: 'uses', label: 'deploys policy' },
    ],
    aliases: ['FMS', 'security policy'],
  },

  // ---------------------------------------------------------------- Network Firewall
  {
    id: 'network-firewall',
    name: 'AWS Network Firewall',
    icon: 'Arch_AWS-Network-Firewall',
    job: 'security',
    home: 'vpc',
    status: 'full',
    notes: 'VPC Monitoring, IPv6 & Network Firewall',
    touches: [
      { scope: 'az', why: 'A firewall endpoint sits in a dedicated firewall subnet in each AZ' },
      { scope: 'onprem', why: 'Network Firewall inspects traffic to and from Site-to-Site VPN and Direct Connect' },
    ],
    oneLine:
      'Network Firewall is a managed firewall for a whole VPC, Layer 3 to 7. Network Firewall inspects traffic in every direction and can block intrusions.',
    where:
      'Network Firewall runs inside your VPC. Route tables send traffic through firewall endpoints in a firewall subnet. ' +
      'Network Firewall covers VPC-to-VPC traffic, traffic to and from the internet, VPN traffic and Direct Connect traffic. ' +
      'AWS runs the firewall appliances for you.',
    variants: [
      {
        title: 'Rules',
        rows: [
          { name: 'Stateless rules', pick: 'Fast checks on single packets: IP, port, protocol' },
          { name: 'Stateful rules', pick: 'Look at whole connections: intrusion prevention (IPS)', note: 'Suricata-compatible rules, regex pattern matching' },
          { name: 'Domain filtering', pick: 'Allow outbound only to your domain or a software repository' },
          { name: 'Protocol filtering', pick: 'e.g. block SMB going out' },
          { name: 'Actions', pick: 'Allow, drop or alert' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Security group / NACL', serviceId: 'vpc', diff: 'Basic IP/port filters on an instance or subnet. Network Firewall does deep inspection, domain filtering and IPS for the whole VPC.' },
      { name: 'AWS WAF', serviceId: 'waf', diff: 'WAF is HTTP only, on CloudFront, ALB or API Gateway. Network Firewall handles any protocol for the whole VPC.' },
      { name: 'Gateway Load Balancer', serviceId: 'elb', diff: 'You run third-party firewall appliances behind the Gateway Load Balancer. Network Firewall is AWS-managed instead.' },
    ],
    numbers: [
      { label: 'Layers', value: '3 to 7' },
      { label: 'Log destinations', value: 'S3, CloudWatch Logs, Data Firehose' },
    ],
    tips: [
      'If the question says filter all VPC traffic by domain, protocol or IP, with intrusion prevention, pick Network Firewall.',
      'If the question says allow outbound traffic only to approved domains, pick Network Firewall domain rules.',
      'If the question says manage Network Firewall across accounts, pick Firewall Manager.',
    ],
    diagrams: ['network-firewall-inspection'],
    links: [
      { to: 'vpc', kind: 'protects', label: 'whole VPC' },
      { to: 'elb', kind: 'alternative', label: 'GWLB + appliances' },
    ],
    aliases: ['IPS', 'intrusion prevention', 'Suricata', 'firewall endpoint'],
  },
];
