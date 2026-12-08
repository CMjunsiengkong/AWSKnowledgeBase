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
      { scope: 'global', why: 'A global service: no region to pick. Its WAF web ACL and ACM certificate live in us-east-1' },
      { scope: 'region', why: 'Origins (S3 bucket, ALB, API Gateway) sit in a region' },
      { scope: 'subnet-private', why: 'VPC origins reach a private ALB, NLB or EC2 with no public exposure' },
    ],
    oneLine:
      'The AWS content delivery network (CDN). Caches your content at edge locations near users, so pages load faster.',
    where:
      'Runs at edge locations all over the world, not in your region. ' +
      'Your origin (where the real files live) stays in one region. ' +
      'On a cache miss the edge fetches from the origin, keeps a copy, and serves the next user from cache.',
    builtOn: {
      text: 'Behind the edge locations sit bigger regional edge caches. They hold less popular files longer, before CloudFront asks your origin again.',
      parts: [
        { name: 'Edge locations (POPs)', serviceId: 'global-infra' },
        { name: 'Regional edge caches' },
        { name: 'Your origin (S3, ALB, ...)', serviceId: 's3' },
      ],
    },
    variants: [
      {
        title: 'Origins (where CloudFront fetches from)',
        rows: [
          { name: 'S3 bucket + Origin Access Control', short: 'OAC', pick: 'Private S3 files, served only through CloudFront', note: 'Bucket stays private. Bucket policy allows only this distribution. Works with SSE-KMS and uploads (PUT)' },
          { name: 'Origin Access Identity', short: 'OAI', pick: 'Exam history only', note: 'Old way to lock S3 to CloudFront. AWS now recommends OAC' },
          { name: 'S3 website endpoint (custom origin)', pick: 'Bucket set up as a static website (redirects, index pages)', note: 'Counts as a custom HTTP origin. Cannot use OAC, so the bucket must be public' },
          { name: 'VPC origin', pick: 'App in private subnets: private ALB, NLB or EC2', note: 'Newer and safest way. Nothing faces the internet. CloudFront is the only way in' },
          { name: 'Public ALB / EC2 (custom origin)', pick: 'Older way for app servers', note: 'Must be public. Allow the CloudFront edge IP ranges in the security group. You keep that list up to date' },
          { name: 'Any HTTP backend', pick: 'API Gateway, on-premises web server, other HTTP endpoint', note: 'Custom origin' },
          { name: 'Origin group (failover)', pick: 'Switch to a backup origin when the main one returns errors', note: 'Primary + secondary origin, e.g. S3 buckets in two regions' },
        ],
      },
      {
        title: 'Edge functions: CloudFront Functions vs Lambda@Edge',
        rows: [
          { name: 'CloudFront Functions', pick: 'Tiny, very fast changes on every request: rewrite URL, add header, check a JWT token, normalize cache key', note: 'JavaScript only. Under 1 ms. Millions of requests/s. Viewer request/response only. No network, no body access' },
          { name: 'Lambda@Edge', pick: 'Heavier logic: call AWS or other services, read the body, use libraries', note: 'Node.js or Python. 5 s (viewer) to 30 s (origin). Viewer and origin triggers. Write it in us-east-1, CloudFront copies it everywhere' },
        ],
      },
      {
        title: 'Control access and cache',
        rows: [
          { name: 'Regional edge cache', pick: 'Bigger mid-tier cache between the edge locations and the origin', note: 'Automatic, no setup. Keeps objects longer than a small edge, so fewer trips to the origin' },
          { name: 'Geo restriction', pick: 'Block or allow whole countries (copyright, licensing)', note: 'Allow list or block list. Country found from a third-party Geo-IP database' },
          { name: 'Cache invalidation', pick: 'New origin content must show now, before the TTL ends', note: 'Whole cache (/*) or paths (/index.html, /images/*). Next request goes to the origin' },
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
          { name: 'Price Class 100', pick: 'Cheapest; users mainly in North America and Europe', note: 'Only the cheapest areas (North America, Europe, Israel)' },
          { name: 'Flat-rate plans', pick: 'Fixed monthly price instead of per-GB billing', note: 'Free and paid tiers seen in the console. Names and contents may change' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Global Accelerator', serviceId: 'global-accelerator', diff: 'No cache. Gives 2 fixed IPs and carries any TCP/UDP traffic to your region. CloudFront caches HTTP content.' },
      { name: 'S3 Cross-Region Replication', serviceId: 's3', diff: 'Copies the bucket to a few chosen regions, near real time, no cache. Good for dynamic data. CloudFront = cached static content everywhere.' },
      { name: 'S3 Transfer Acceleration', serviceId: 's3', diff: 'Speeds up uploads to one bucket via edge locations. Does not cache.' },
      { name: 'S3 pre-signed URL', serviceId: 's3', diff: 'Goes straight to S3 with the signer\'s rights. CloudFront signed URL goes through CloudFront.' },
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
      '"CDN" in the question -> CloudFront.',
      'Private S3 content through CloudFront -> OAC + bucket policy.',
      'CloudFront in front of a private ALB/NLB/EC2 -> VPC origin.',
      'Changed files must show now -> invalidation.',
      'Block countries for licensing -> geo restriction.',
      'Simple header/URL tweak at huge scale -> CloudFront Functions. Calls other services or long logic -> Lambda@Edge.',
      'Static content everywhere -> CloudFront. Dynamic content in a few regions -> S3 Cross-Region Replication.',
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
      { scope: 'global', why: 'A global service: the region picker shows "Global"' },
      { scope: 'region', why: 'Endpoint groups (ALB, NLB, EC2, Elastic IP) sit in one or more regions' },
    ],
    oneLine:
      'Gives your app 2 fixed anycast IPs. Users enter AWS at the nearest edge, then ride the private AWS network to your app.',
    where:
      'Global. Users hit the nearest edge location; traffic then crosses the AWS backbone, not the public internet. ' +
      'Endpoints live in regions and can be public or private. Nothing is cached.',
    variants: [
      {
        title: 'IP types',
        rows: [
          { name: 'Unicast IP', pick: 'Normal case: one server, one IP' },
          { name: 'Anycast IP', pick: 'Many servers share one IP; client reaches the nearest', note: 'What Global Accelerator gives you: 2 static IPv4 (4 if dual-stack)' },
        ],
      },
      {
        title: 'Parts of an accelerator',
        rows: [
          { name: 'Standard accelerator', pick: 'Send users to the best healthy endpoint', note: 'The normal type' },
          { name: 'Custom routing accelerator', pick: 'Map each user to a set EC2 instance and port (e.g. game sessions)', note: 'No health-based choice; your app decides' },
          { name: 'Listener', pick: 'Protocol (TCP/UDP) + port to accept' },
          { name: 'Endpoint group', pick: 'One per region', note: 'Traffic dial (% to this region), health checks, port overrides' },
          { name: 'Endpoint', pick: 'ALB, NLB, EC2 instance or Elastic IP', note: 'Weights per endpoint. Optional client affinity by source IP' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Amazon CloudFront', serviceId: 'cloudfront', diff: 'CloudFront caches HTTP content at the edge. Global Accelerator caches nothing, proxies TCP/UDP to your app.' },
      { name: 'Route 53 latency / failover routing', serviceId: 'route53', diff: 'DNS-based: clients may cache old answers. Global Accelerator IPs never change, so failover does not wait for DNS caches.' },
      { name: 'Elastic IP', serviceId: 'ec2', diff: 'One fixed IP in one region. Global Accelerator IPs are global and front many regions.' },
    ],
    numbers: [
      { label: 'Static IPs', value: '2 anycast IPv4 (4 with dual-stack)' },
      { label: 'Endpoint types', value: 'ALB, NLB, EC2, Elastic IP' },
      { label: 'Regional failover', value: 'fast; lecture says under 1 minute (AWS docs give no number)' },
    ],
    tips: [
      'Fixed IPs + many regions -> Global Accelerator.',
      'Non-HTTP (gaming, IoT, VoIP over UDP) needing global speed -> Global Accelerator.',
      'Client firewalls need to allow only 2 IPs -> Global Accelerator.',
      'Fast regional failover with no DNS cache problem -> Global Accelerator.',
      'Need WAF and a fixed IP -> Global Accelerator in front of an ALB with the web ACL on the ALB.',
      'Blue/green, but clients cache DNS -> Global Accelerator traffic dial / endpoint weights. Shifts traffic in seconds, no DNS involved. Route 53 weighted waits for DNS caches.',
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
      { scope: 'vpc', why: 'Each VPC attaches to it once' },
      { scope: 'onprem', why: 'Site-to-Site VPN and Direct Connect gateway attach to it too' },
    ],
    oneLine:
      'A central hub that joins thousands of VPCs and your on-premises network. Everything attached can talk to everything (transitive).',
    where:
      'Regional. To reach another region, peer two transit gateways. ' +
      'Share it with other accounts through Resource Access Manager (RAM).',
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
      { name: 'VPC peering', serviceId: 'vpc', diff: 'One-to-one link, not transitive, free per hour. TGW = hub, transitive, paid per attachment and per GB.' },
      { name: 'Direct Connect gateway', serviceId: 'direct-connect', diff: 'Links one DX to VPCs in many regions. Not transitive between those VPCs. Pair it with TGW for a full hub.' },
      { name: 'VPN CloudHub', serviceId: 'site-to-site-vpn', diff: 'Hub for many customer sites on one virtual private gateway. TGW is the hub for VPCs plus sites.' },
    ],
    numbers: [
      { label: 'VPN to a VGW', value: '1 connection, max 1.25 Gbps per tunnel' },
      { label: 'VPN to TGW with ECMP', value: 'both tunnels used: 2.5 Gbps per VPN, add more VPNs for more' },
      { label: 'Cost', value: 'per attachment-hour + per GB processed' },
    ],
    tips: [
      'Many VPCs + on-premises, all talking -> Transit Gateway.',
      'IP multicast -> Transit Gateway (only option).',
      'More VPN throughput -> several VPNs to a TGW with ECMP.',
      'Share one Direct Connect across accounts -> DX -> DX gateway -> Transit Gateway -> VPCs.',
      'Share a TGW across accounts -> Resource Access Manager.',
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
      { scope: 'vpc', why: 'Ends on a virtual private gateway attached to the VPC' },
      { scope: 'region', why: 'Or ends on a Transit Gateway, a regional hub' },
    ],
    oneLine:
      'An encrypted (IPsec) link between your data center and AWS, over the public internet. Quick to set up.',
    where:
      'Your side: a customer gateway device in your data center. ' +
      'AWS side: a virtual private gateway on one VPC, or a Transit Gateway. Each connection has 2 tunnels.',
    variants: [
      {
        title: 'The two ends',
        rows: [
          { name: 'Virtual private gateway', short: 'VGW', pick: 'AWS end for one VPC', note: 'Attach to the VPC. ASN can be set' },
          { name: 'Customer gateway', short: 'CGW', pick: 'Your end: a software or hardware device', note: 'Use its public IP. If it sits behind NAT (NAT-T on), use the NAT device\'s public IP' },
          { name: 'Transit Gateway', short: 'TGW', pick: 'AWS end for many VPCs at once', note: 'Allows ECMP for more bandwidth' },
        ],
      },
      {
        title: 'Options',
        rows: [
          { name: 'Static routing', pick: 'Simple, fixed on-premises ranges' },
          { name: 'Dynamic routing (BGP)', pick: 'Routes learned on their own', note: 'Needed for ECMP and CloudHub' },
          { name: 'Route propagation', pick: 'Always, on the VPC subnet route tables', note: 'Without it the VPN does not work' },
          { name: 'Accelerated VPN', pick: 'Better speed for far-away sites', note: 'Enters AWS at the nearest edge via Global Accelerator. Only on a Transit Gateway VPN' },
          { name: 'Large bandwidth tunnel', pick: 'Need more than 1.25 Gbps per tunnel', note: 'Newer. Up to 5 Gbps per tunnel' },
          { name: 'VPN CloudHub', pick: 'Many branch offices talk to each other through AWS', note: 'Many VPNs on one VGW, dynamic routing. Hub and spoke, cheap, over the internet' },
          { name: 'VPN over Direct Connect', pick: 'Direct Connect + encryption', note: 'IPsec on top of the private DX line' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Direct Connect', serviceId: 'direct-connect', diff: 'Private physical line, steady speed, takes weeks to set up, not encrypted. VPN = internet, encrypted, minutes to set up.' },
      { name: 'AWS Client VPN', serviceId: 'client-vpn', diff: 'One user\'s laptop to AWS. Site-to-Site = a whole network to AWS.' },
    ],
    numbers: [
      { label: 'Tunnels per connection', value: '2' },
      { label: 'Speed per tunnel', value: '1.25 Gbps (large tunnels up to 5 Gbps)' },
    ],
    tips: [
      'Quick, encrypted link to on-premises -> Site-to-Site VPN.',
      'VGW on AWS side, CGW on your side.',
      'VPN up but no traffic -> turn on route propagation.',
      'Cannot ping EC2 from on-premises -> allow ICMP inbound in the security group.',
      'Cheap backup for Direct Connect -> Site-to-Site VPN.',
      'Many branch sites talk via AWS -> VPN CloudHub.',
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
      { scope: 'vpc', why: 'Private VIF ends on the VPC\'s virtual private gateway' },
      { scope: 'region', why: 'Public VIF reaches public AWS services like S3; transit VIF reaches a Transit Gateway' },
    ],
    oneLine:
      'A private physical line from your data center to AWS. Not over the internet: steady speed, high bandwidth.',
    where:
      'Your router connects to an AWS Direct Connect location (a data center near you). ' +
      'From there it reaches your VPCs and AWS services. Pick a location in the same region as your VPC for lower cost.',
    variants: [
      {
        title: 'Connection types',
        rows: [
          { name: 'Dedicated connection', pick: 'Big, fixed bandwidth on your own port', note: '1, 10, 100 or 400 Gbps. Ask AWS, a DX partner finishes it' },
          { name: 'Hosted connection', pick: 'Smaller speeds, change capacity on demand', note: 'From 50 Mbps. Ordered through a DX partner' },
        ],
      },
      {
        title: 'Virtual interfaces (VIF)',
        rows: [
          { name: 'Private VIF', pick: 'Reach private resources in a VPC (EC2...)', note: 'Ends on a virtual private gateway or a Direct Connect gateway' },
          { name: 'Public VIF', pick: 'Reach public AWS services (S3, Glacier) without the internet' },
          { name: 'Transit VIF', pick: 'Reach a Transit Gateway through a Direct Connect gateway' },
          { name: 'Direct Connect gateway', pick: 'One DX to VPCs in many regions (or accounts)', note: 'Global resource. Private VIF -> DX gateway -> VGW in each region. Any Region except China. Not transitive: VPCs cannot talk to each other through it' },
        ],
      },
      {
        title: 'Resiliency and security',
        rows: [
          { name: 'High resiliency', pick: 'Critical workloads', note: 'One connection at each of 2 DX locations' },
          { name: 'Maximum resiliency', pick: 'Most critical workloads', note: '2 connections on separate devices at each of 2 locations = 4' },
          { name: 'Site-to-Site VPN as backup', pick: 'Cheap failover when DX fails', note: 'A second DX is expensive' },
          { name: 'VPN over Direct Connect', pick: 'Need encryption in transit', note: 'DX is private but not encrypted on its own' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'AWS Site-to-Site VPN', serviceId: 'site-to-site-vpn', diff: 'Over the internet, encrypted, ready in minutes. DX = private line, steady, weeks to set up.' },
      { name: 'AWS Snow Family', serviceId: 'snow', diff: 'Ship a device to move a huge one-off dataset. DX is for ongoing traffic.' },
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
      'Steady, high-bandwidth, private link to AWS -> Direct Connect.',
      'Must transfer data within a week -> NOT Direct Connect (takes over a month), unless one exists.',
      'DX + encryption -> run a VPN over Direct Connect.',
      'VPCs in many regions over one DX -> Direct Connect gateway.',
      'DX gateway does not route VPC to VPC. For that, add peering or a Transit Gateway.',
      'Cut DX cost -> keep big data flows inside AWS, send only small results out over DX. You pay per GB out.',
      'Cheap backup for DX -> Site-to-Site VPN.',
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
      { scope: 'region', why: 'Reaches regional AWS services (SQS, KMS, CloudWatch...) without the internet' },
      { scope: 'onprem', why: 'Interface endpoints can be reached from on-premises over VPN or Direct Connect' },
    ],
    oneLine:
      'Reach an AWS service, or another company\'s service, through a private IP in your own subnet. No internet, no NAT.',
    where:
      'An interface endpoint is an ENI (network card) with a private IP in your subnet. ' +
      'Traffic stays on the AWS network. Endpoints are redundant and scale on their own.',
    builtOn: {
      text: 'Your side is just the interface endpoint (an ENI). The provider side is an endpoint service with a Network Load Balancer in front of the real servers.',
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
          { name: 'Endpoint service (your own)', pick: 'Share your app with other VPCs or accounts, one-way, no peering', note: 'Put a Network Load Balancer in front of the app. Consumers make an interface endpoint to it. IP ranges may overlap' },
          { name: 'Gateway Load Balancer endpoint', pick: 'Send traffic to firewall appliances in another VPC', note: 'Also runs on PrivateLink' },
          { name: 'Gateway endpoint (not PrivateLink)', pick: 'S3 or DynamoDB from inside the VPC', note: 'Free route table entry. Usually the exam answer for S3/DynamoDB. Not reachable from on-premises' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Gateway endpoint', serviceId: 'vpc', diff: 'Free, route table only, S3 and DynamoDB only. Interface endpoint = paid ENI, almost any service.' },
      { name: 'VPC peering', serviceId: 'vpc', diff: 'Opens whole networks to each other; ranges must not overlap. PrivateLink exposes one service only.' },
      { name: 'NAT gateway', serviceId: 'vpc', diff: 'Goes out to the public internet and costs per GB. Endpoints keep traffic private.' },
    ],
    numbers: [
      { label: 'Interface endpoint cost', value: 'per hour + per GB processed' },
      { label: 'Gateway endpoint cost', value: 'free' },
    ],
    tips: [
      'Private access to S3/DynamoDB -> gateway endpoint (free).',
      'Private access to any other AWS service -> interface endpoint (PrivateLink).',
      'Reach S3 privately from on-premises, or from a VPC in another Region (peering / TGW) -> interface endpoint, not gateway.',
      'Interface endpoints are highly available and scale on their own. No need to build HA around them.',
      'Expose your service to hundreds of other VPCs/accounts, no peering -> NLB + PrivateLink endpoint service.',
      'Endpoint not working -> check VPC DNS settings and route tables.',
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
      { scope: 'vpc', why: 'Private APIs answer only through interface endpoints; VPC link reaches private load balancers' },
      { scope: 'onprem', why: 'HTTP integration can front an on-premises API' },
    ],
    oneLine:
      'Serverless front door for APIs. Adds auth, throttling, API keys, caching and versions in front of Lambda, HTTP or AWS services.',
    where:
      'Regional service. Even an edge-optimized API lives in one region; only the entry point is at the edge. ' +
      'Changes go live only after you deploy to a stage (dev, test, prod).',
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
          { name: 'Lambda function', pick: 'Most common: full serverless REST API', note: 'Proxy integration passes the whole request; Lambda returns status, headers, body' },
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
          { name: 'Cognito user pool authorizer', pick: 'External users of web/mobile apps', note: 'User sends a token; API Gateway checks it' },
          { name: 'Lambda authorizer', short: 'custom authorizer', pick: 'Your own auth logic, e.g. third-party tokens' },
          { name: 'Resource policy', pick: 'Allow/deny by account, IP or VPC endpoint', note: 'Required for private APIs' },
          { name: 'API keys + usage plans', pick: 'Rate limits and quotas per customer', note: 'REST API only' },
          { name: 'AWS WAF', pick: 'Block bad HTTP requests (SQL injection, rate limits)', note: 'On REST APIs' },
        ],
      },
    ],
    lookAlikes: [
      { name: 'Application Load Balancer', serviceId: 'elb', diff: 'Also fronts Lambda and checks Cognito logins, but no API keys, throttling per client, caching or versions.' },
      { name: 'AWS AppSync', diff: 'Managed GraphQL APIs. API Gateway = REST, HTTP, WebSocket.' },
    ],
    numbers: [
      { label: 'Integration timeout', value: '29 s default; Regional/private REST can raise it, edge-optimized stays 29 s' },
      { label: 'Payload size', value: '10 MB max' },
      { label: 'Account throttle', value: '10,000 requests/s per region (soft), burst 5,000' },
      { label: 'Cache TTL', value: 'default 300 s, max 3,600 s' },
      { label: 'Edge-optimized cert', value: 'ACM in us-east-1' },
    ],
    tips: [
      'API Gateway + Lambda (+ DynamoDB) = serverless REST API.',
      'Need API keys, per-client throttling, caching or versions -> API Gateway.',
      'Edge-optimized custom domain -> ACM certificate in us-east-1. Regional -> same region as the API.',
      'API only reachable inside the VPC -> private API + interface endpoint + resource policy.',
      'Clients write to Kinesis or SQS with no AWS keys -> API Gateway AWS service integration.',
      '"Missing Authentication Token" -> no matching route, or not deployed to the stage.',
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
      'Managed VPN for single users. A laptop runs an OpenVPN-based client and connects securely into your VPC.',
    where:
      'Users can be anywhere. The Client VPN endpoint is associated with one or more subnets in a VPC. ' +
      'From the VPC, users can go on to peered VPCs or on-premises (over Site-to-Site VPN or Direct Connect).',
    builtOn: {
      text: 'Each subnet you associate gets Client VPN network cards (ENIs). User traffic enters the VPC through them, over TLS.',
      parts: [
        { name: 'OpenVPN client' },
        { name: 'Network cards (ENIs) in your subnets', serviceId: 'vpc' },
      ],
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
      { name: 'AWS Site-to-Site VPN', serviceId: 'site-to-site-vpn', diff: 'Joins a whole office network. Client VPN = one person\'s device.' },
    ],
    tips: [
      'Remote workers need secure access to private VPC resources -> Client VPN.',
      'Whole office or data center to AWS -> Site-to-Site VPN, not Client VPN.',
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
      { scope: 'edge', why: 'Filters requests at the edge when attached to CloudFront' },
      { scope: 'region', why: 'Web ACLs for ALB, API Gateway, AppSync, Cognito are regional' },
    ],
    oneLine:
      'Web application firewall: filters HTTP requests (Layer 7) with rules, e.g. SQL injection, bad IPs, too many requests.',
    where:
      'A web ACL is regional and attaches to resources in the same region. ' +
      'Only a web ACL for CloudFront is global (managed in us-east-1).',
    builtOn: {
      text:
        'WAF has no front door of its own. You attach a web ACL to a resource, and that resource sends each request to WAF to check.',
      parts: [
        { name: 'CloudFront', serviceId: 'cloudfront' },
        { name: 'Application Load Balancer', serviceId: 'elb' },
        { name: 'API Gateway REST API', serviceId: 'api-gateway' },
        { name: 'AppSync GraphQL API' },
        { name: 'Cognito user pool', serviceId: 'cognito' },
        { name: 'App Runner', serviceId: 'app-runner' },
      ],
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
          { name: 'NOT Network Load Balancer', pick: 'NLB is Layer 4: WAF cannot attach', note: 'Exam trap' },
        ],
      },
      {
        title: 'Rule types in a web ACL',
        rows: [
          { name: 'IP set', pick: 'Allow or block listed IPs', note: 'Up to 10,000 IPs per set; use more rules for more' },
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
      { name: 'AWS Network Firewall', serviceId: 'network-firewall', diff: 'Protects a whole VPC, Layer 3-7, any protocol. WAF = HTTP only, on web front ends.' },
      { name: 'Security group / NACL', serviceId: 'vpc', diff: 'IP and port filters (Layer 3/4). Cannot see SQL injection or HTTP headers.' },
      { name: 'CloudFront geo restriction', serviceId: 'cloudfront', diff: 'Simple country block on a distribution. WAF geo match combines with other rules.' },
    ],
    numbers: [
      { label: 'Web ACL', value: '$5 per month' },
      { label: 'Rule', value: '$1 per month each' },
      { label: 'Requests', value: '$0.60 per million' },
      { label: 'IP set', value: 'up to 10,000 IPs' },
    ],
    tips: [
      'SQL injection, XSS, block by HTTP header -> WAF.',
      'WAF on NLB? Not possible. Use ALB.',
      'Brute force / flood from single IPs -> rate-based rule.',
      'WAF + fixed IP -> Global Accelerator in front of an ALB, web ACL on the ALB.',
      'Behind CloudFront, block a client IP with WAF on CloudFront (NACL only sees CloudFront IPs).',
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
      { scope: 'edge', why: 'Strongest at edge services: CloudFront, Global Accelerator, Route 53' },
      { scope: 'region', why: 'Advanced also covers ELB and Elastic IPs (EC2) in regions' },
    ],
    oneLine:
      'Protects against DDoS (distributed denial of service): floods of traffic from many machines.',
    where:
      'Shield Standard is on for every account, free. Shield Advanced is a paid subscription for chosen resources.',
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
      { name: 'AWS Firewall Manager', serviceId: 'firewall-manager', diff: 'Rolls out Shield Advanced (and WAF, SGs) across all accounts. Does not block traffic itself.' },
    ],
    numbers: [
      { label: 'Shield Standard', value: 'free' },
      { label: 'Shield Advanced', value: '$3,000/month per org, 1-year commitment' },
    ],
    tips: [
      'DDoS + 24/7 expert team + cost protection -> Shield Advanced.',
      'Basic Layer 3/4 DDoS protection is already on (Shield Standard).',
      'DDoS-resilient design: Route 53 + CloudFront/Global Accelerator + Shield + WAF + ELB + Auto Scaling, backend hidden.',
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
      'One place to set firewall rules for every account in your AWS Organization. New resources get them on their own.',
    where:
      'Works across all accounts of an AWS Organization. Policies are made per region, then applied to all accounts.',
    builtOn: {
      text:
        'Firewall Manager needs AWS Organizations and AWS Config. ' +
        'Config keeps recording resource changes in each account. Firewall Manager uses that to check WAF, Shield and security group policies.',
      parts: [
        { name: 'AWS Organizations', serviceId: 'organizations' },
        { name: 'AWS Config', serviceId: 'config' },
        { name: 'WAF', serviceId: 'waf' },
        { name: 'Shield Advanced', serviceId: 'shield' },
      ],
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
      { name: 'AWS WAF', serviceId: 'waf', diff: 'WAF = the rules on one resource. Firewall Manager = push those rules to all accounts.' },
      { name: 'AWS Organizations SCPs', serviceId: 'organizations', diff: 'SCPs limit what IAM can do. Firewall Manager rolls out network/firewall rules.' },
    ],
    numbers: [
      { label: 'Policy cost', value: 'about $100 per policy per month (lecture; not confirmed)' },
    ],
    tips: [
      'Same WAF/Shield/SG rules across many accounts -> Firewall Manager.',
      'New resources must get rules automatically -> Firewall Manager.',
      'WAF = one app. Shield = DDoS. Firewall Manager = manage them org-wide.',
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
      { scope: 'onprem', why: 'Inspects traffic to and from Site-to-Site VPN and Direct Connect' },
    ],
    oneLine:
      'Managed firewall for a whole VPC, Layer 3 to 7. Inspects traffic in every direction and can block intrusions.',
    where:
      'Inside your VPC. Route tables send traffic through firewall endpoints in a firewall subnet. ' +
      'Covers VPC-to-VPC, to/from internet, VPN and Direct Connect traffic. AWS runs the appliances for you.',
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
      { name: 'Security group / NACL', serviceId: 'vpc', diff: 'Basic IP/port filters on an instance or subnet. Network Firewall = deep inspection, domains, IPS, whole VPC.' },
      { name: 'AWS WAF', serviceId: 'waf', diff: 'HTTP only, on CloudFront/ALB/API Gateway. Network Firewall = any protocol, whole VPC.' },
      { name: 'Gateway Load Balancer', serviceId: 'elb', diff: 'You run third-party firewall appliances behind it. Network Firewall = AWS-managed.' },
    ],
    numbers: [
      { label: 'Layers', value: '3 to 7' },
      { label: 'Log destinations', value: 'S3, CloudWatch Logs, Data Firehose' },
    ],
    tips: [
      'Filter all VPC traffic by domain, protocol or IP, with intrusion prevention -> Network Firewall.',
      'Allow outbound only to approved domains -> Network Firewall domain rules.',
      'Manage Network Firewall across accounts -> Firewall Manager.',
    ],
    diagrams: ['network-firewall-inspection'],
    links: [
      { to: 'vpc', kind: 'protects', label: 'whole VPC' },
      { to: 'elb', kind: 'alternative', label: 'GWLB + appliances' },
    ],
    aliases: ['IPS', 'intrusion prevention', 'Suricata', 'firewall endpoint'],
  },
];
