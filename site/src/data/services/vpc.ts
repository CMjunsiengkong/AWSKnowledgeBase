import type { Service } from '../../types';

export const vpc: Service = {
  id: 'vpc',
  name: 'Amazon Virtual Private Cloud',
  short: 'VPC',
  icon: 'Arch_Amazon-Virtual-Private-Cloud',
  job: 'network',
  home: 'region',
  isScope: 'vpc',
  status: 'full',
  notes: 'VPC',
  aliases: ['flow logs', 'traffic mirroring', 'ipv6', 'egress-only', 'subnet', 'internet gateway', 'nat gateway', 'nacl', 'route table', 'bastion', 'peering', 'endpoint', 'cidr'],
  touches: [
    { scope: 'onprem', why: 'Joins your data center through Site-to-Site VPN or Direct Connect' },
  ],
  oneLine: 'Your own private network inside one AWS region. You split it into subnets and decide what can talk to what.',
  where:
    'A VPC belongs to one region and spans all its AZs. Each subnet sits in exactly one AZ. ' +
    'A subnet is "public" only when its route table sends 0.0.0.0/0 to an internet gateway.',
  builtOn: {
    text:
      'A public NAT gateway is a managed box in one public subnet. It gets a network card (ENI) and an Elastic IP, and sends traffic to the internet gateway. ' +
      'An interface endpoint is also just an ENI with a private IP. A gateway endpoint is only a route table line to the S3 or DynamoDB prefix list.',
    parts: [
      { name: 'Network card (ENI)' },
      { name: 'Elastic IP' },
      { name: 'Internet gateway' },
      { name: 'Route table + prefix list' },
      { name: 'PrivateLink', serviceId: 'privatelink' },
    ],
    diagrams: ['vpc-public-private', 'built-vpc-endpoints'],
  },
  variants: [
    {
      title: 'Parts inside a VPC',
      rows: [
        { name: 'Subnet', pick: 'A slice of the VPC IP range in one AZ', note: '5 IPs reserved per subnet. Public = small (load balancers), private = big (the rest)' },
        { name: 'Route table', pick: 'Decides where traffic leaves the subnet', note: 'Default route: VPC range -> local. Add 0.0.0.0/0 -> IGW to make it public' },
        { name: 'Internet gateway', short: 'IGW', pick: 'Let the VPC reach the internet (both ways)', note: 'One per VPC. Managed and highly available. Needs a route table entry too' },
        { name: 'NAT gateway', short: 'NAT GW', pick: 'Private subnets reach out to the internet, nothing can reach in', note: 'Sits in a public subnet in one AZ, uses an Elastic IP, needs an IGW. Make one per AZ for HA' },
        { name: 'Regional NAT gateway', pick: 'One NAT for the whole VPC, no public subnet needed', note: 'Newer. Attached at VPC level, spans all AZs on its own' },
        { name: 'NAT instance', pick: 'Exam history only, or need port forwarding / bastion on the NAT box', note: 'An EC2 instance doing NAT (AMI name amzn-ami-vpc-nat). Turn off source/destination check. You handle HA. Takes security groups, can do port forwarding, can double as a bastion' },
        { name: 'Egress-only internet gateway', pick: 'Outbound-only for IPv6', note: 'The IPv6 version of a NAT gateway' },
        { name: 'Bastion host', pick: 'SSH into private instances', note: 'EC2 in a public subnet. Allow port 22 only from your company IP range' },
      ],
    },
    {
      title: 'Firewalls: security group vs NACL',
      rows: [
        { name: 'Security group', short: 'SG', pick: 'Normal choice: protect each instance / ENI', note: 'Allow rules only. Stateful (reply auto-allowed). All rules checked. Can point at another SG' },
        { name: 'Network ACL', short: 'NACL', pick: 'Block a specific IP for a whole subnet', note: 'Allow and deny. Stateless (reply needs its own rule, mind ephemeral ports). Lowest rule number wins' },
      ],
    },
    {
      title: 'Ways to connect a VPC',
      rows: [
        { name: 'VPC peering', pick: 'Two VPCs talk privately', note: 'Not transitive (A-B, B-C does not give A-C). IP ranges must not overlap. Update both route tables' },
        { name: 'Gateway endpoint', pick: 'Private access to S3 or DynamoDB', note: 'Free. Just a route table entry. Only S3 and DynamoDB' },
        { name: 'Interface endpoint (PrivateLink)', pick: 'Private access to any other AWS service, or from on-premises', note: 'An ENI with a private IP in your subnet. Paid per hour + per GB' },
        { name: 'Site-to-Site VPN', pick: 'Quick encrypted link to your data center', note: 'IPsec over the internet. Virtual private gateway (AWS side) + customer gateway (your side)' },
        { name: 'Direct Connect', short: 'DX', pick: 'Private, steady, high-bandwidth line to your data center', note: 'Takes over a month to set up. Not encrypted on its own' },
        { name: 'Transit Gateway', short: 'TGW', pick: 'Many VPCs + on-premises, all talking to each other', note: 'Regional hub. Transitive. Supports IP multicast' },
        { name: 'VPC sharing (RAM)', pick: 'Many accounts put resources in one central VPC', note: 'Shares subnets, not the whole VPC. Accounts must be in the same AWS Organization. Each account sees and changes only its own resources' },
      ],
    },
    {
      title: 'Monitoring and IPv6',
      rows: [
        { name: 'VPC Flow Logs', pick: 'See which IP traffic was accepted or rejected', note: 'At VPC, subnet or ENI level. Metadata only, no payload. To S3, CloudWatch Logs or Data Firehose. Query with Athena (S3) or Logs Insights' },
        { name: 'Traffic Mirroring', pick: 'Copy real packets to security appliances, without touching the instance', note: 'Source ENI -> target ENI or NLB. Same VPC, or peered VPCs. Optional filter' },
        { name: 'IPv6 (dual-stack)', pick: 'Give instances public IPv6 addresses too', note: 'Every IPv6 address is public. IPv4 cannot be turned off. Add an IPv6 range to the VPC and subnets' },
        { name: 'Egress-only internet gateway', pick: 'IPv6 outbound only (private subnets)', note: 'IPv6 version of NAT. Route ::/0 -> egress-only gateway. Free' },
      ],
    },
    {
      title: 'Network costs (rough, US, per GB)',
      rows: [
        { name: 'Into AWS (ingress)', pick: 'Free' },
        { name: 'Same AZ, private IP', pick: 'Free', note: 'Cheapest: keep chatty servers in one AZ (but less HA)' },
        { name: 'Other AZ, private IP', pick: 'About $0.01', note: 'Public / Elastic IP between AZs costs about double' },
        { name: 'Other region', pick: 'About $0.02' },
        { name: 'NAT gateway to S3', pick: 'About $0.045 per hour + per GB', note: 'A gateway endpoint to S3 is free instead' },
      ],
    },
  ],
  lookAlikes: [
    { name: 'Security group vs NACL', diff: 'SG = instance, allow only, stateful. NACL = subnet, allow + deny, stateless.' },
    { name: 'NAT gateway vs NAT instance', diff: 'NAT gateway = managed, scales, HA in its AZ, but no security groups, no port forwarding, no bastion. NAT instance = EC2 you run; can do all three.' },
    { name: 'NAT gateway vs internet gateway', diff: 'IGW = both ways, for public subnets. NAT = outbound only, for private subnets (and it needs the IGW).' },
    { name: 'Gateway vs interface endpoint', diff: 'Gateway = free route entry, S3/DynamoDB only. Interface = paid ENI, almost any service, reachable from on-premises.' },
    { name: 'VPC peering vs Transit Gateway', serviceId: 'transit-gateway', diff: 'Peering = one-to-one, not transitive. TGW = hub for thousands of VPCs, transitive.' },
  ],
  numbers: [
    { label: 'VPCs per region', value: '5 (soft limit)' },
    { label: 'IPv4 ranges per VPC', value: '5 (can raise)' },
    { label: 'VPC / subnet size', value: '/28 (16 IPs) to /16 (65,536 IPs)' },
    { label: 'Reserved per subnet', value: '5 IPs (first 4 + last 1)' },
    { label: 'NAT gateway speed', value: 'scales up to 100 Gbps' },
    { label: 'NACL rule numbers', value: '1 to 32,766, lowest wins' },
    { label: 'Private IPv4 ranges', value: '10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16' },
    { label: 'Ephemeral ports', value: 'Linux 32,768-60,999; Windows 49,152-65,535' },
  ],
  tips: [
    'Public subnet = IGW attached + route 0.0.0.0/0 -> IGW. Both needed.',
    'Need 29 IPs? /27 gives 32 - 5 = 27, too few. Pick /26.',
    'NAT gateway: one per AZ for high availability; it needs an IGW.',
    'Private access to S3/DynamoDB = gateway endpoint (free).',
    'Block one IP address = NACL. Security groups cannot deny.',
    'Plan IP ranges that never overlap, so you can peer or VPN later.',
    'Flow Logs: inbound ACCEPT but outbound REJECT = the NACL (security groups would allow the reply).',
    'Cannot launch in an IPv6 VPC? The subnet ran out of IPv4 addresses. Add an IPv4 range.',
    'IPv4 outbound only = NAT gateway. IPv6 outbound only = egress-only internet gateway.',
    'Inspect copies of traffic without disturbing the instance = Traffic Mirroring.',
    'Security groups, port forwarding or bastion on the NAT = NAT instance. NAT gateway can do none of these.',
    'Lambda attached to a VPC follows VPC routes. To reach the internet it needs a private subnet with a route to a NAT gateway (in a public subnet).',
    'Share one VPC with other accounts in your Organization = VPC sharing (share subnets with RAM).',
  ],
  diagrams: ['vpc-public-private', 'vpc-bastion', 'vpc-gateway-endpoint'],
  links: [
    { to: 's3', kind: 'connects', label: 'gateway endpoint' },
    { to: 'dynamodb', kind: 'connects', label: 'gateway endpoint' },
    { to: 'cloudwatch', kind: 'sends', label: 'Flow Logs' },
    { to: 'ram', kind: 'uses', label: 'VPC sharing' },
  ],
};
