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
    { scope: 'onprem', why: 'A VPC joins your data center through Site-to-Site VPN or Direct Connect' },
  ],
  oneLine: 'A VPC is your own private network inside one AWS region. You split the VPC into subnets and decide what can talk to what.',
  where:
    'A VPC belongs to one region and spans all AZs in that region. Each subnet sits in exactly one AZ. ' +
    'A subnet is "public" only when the subnet route table sends 0.0.0.0/0 (all internet traffic) to an internet gateway.',
  builtOn: {
    text:
      'A public NAT gateway is a managed box in one public subnet. The NAT gateway gets a network card (ENI) and an Elastic IP, and sends traffic to the internet gateway. ' +
      'An interface endpoint is also just an ENI with a private IP. ' +
      'A gateway endpoint is only a line in the route table. That line has the S3 or DynamoDB prefix list (the service IP ranges) as its destination.',
    parts: [
      { name: 'Network card (ENI)' },
      { name: 'Elastic IP' },
      { name: 'Internet gateway' },
      { name: 'Route table + prefix list' },
      { name: 'PrivateLink', serviceId: 'privatelink' },
    ],
    diagrams: ['built-vpc-nat-gateway', 'built-vpc-endpoints'],
  },
  variants: [
    {
      title: 'Parts inside a VPC',
      rows: [
        { name: 'Subnet', pick: 'A slice of the VPC IP range in one AZ', note: '5 IPs reserved per subnet. Make public subnets small (load balancers) and private subnets big (everything else)' },
        { name: 'Route table', pick: 'Decides where traffic leaves the subnet', note: 'Default route sends the VPC range to local. To make the subnet public, add a route that sends 0.0.0.0/0 to the IGW' },
        { name: 'Internet gateway', short: 'IGW', pick: 'Let the VPC reach the internet (both ways)', note: 'One IGW per VPC. Managed and highly available. The IGW also needs a route table entry' },
        { name: 'NAT gateway', short: 'NAT GW', pick: 'Private subnets reach out to the internet, nothing can reach in', note: 'Sits in a public subnet in one AZ, uses an Elastic IP, needs an IGW. For HA, make one NAT gateway per AZ' },
        { name: 'Regional NAT gateway', pick: 'One NAT for the whole VPC, no public subnet needed', note: 'Newer. Attached at VPC level, spans all AZs on its own' },
        { name: 'NAT instance', pick: 'Exam history only, or need port forwarding / bastion on the NAT box', note: 'An EC2 instance doing NAT (AMI name amzn-ami-vpc-nat). Turn off source/destination check. You handle HA. Takes security groups, can do port forwarding, can double as a bastion' },
        { name: 'Egress-only internet gateway', pick: 'Outbound-only for IPv6', note: 'The IPv6 version of a NAT gateway' },
        { name: 'Bastion host', pick: 'SSH into private instances', note: 'EC2 in a public subnet. Allow port 22 only from your company IP range' },
      ],
    },
    {
      title: 'Firewalls: security group vs NACL',
      rows: [
        { name: 'Security group', short: 'SG', pick: 'Normal choice: protect each instance / ENI', note: 'Allow rules only. Stateful (the reply is allowed automatically). All rules are checked. A rule can point at another SG' },
        { name: 'Network ACL', short: 'NACL', pick: 'Block a specific IP for a whole subnet', note: 'Allow and deny. Stateless (the reply needs its own rule, so allow the ephemeral ports). Lowest rule number wins' },
      ],
    },
    {
      title: 'Ways to connect a VPC',
      rows: [
        { name: 'VPC peering', pick: 'Two VPCs talk privately', note: 'Not transitive (A-B plus B-C does not give A-C). IP ranges must not overlap. Update both route tables' },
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
        { name: 'VPC Flow Logs', pick: 'See which IP traffic was accepted or rejected', note: 'At VPC, subnet or ENI level. Metadata only, no payload. Send to S3, CloudWatch Logs or Data Firehose. Query with Athena (S3) or Logs Insights' },
        { name: 'Traffic Mirroring', pick: 'Copy real packets to security appliances, without touching the instance', note: 'Copies from a source ENI to a target ENI or NLB. Works in the same VPC or in peered VPCs. Optional filter' },
        { name: 'IPv6 (dual-stack)', pick: 'Give instances public IPv6 addresses too', note: 'Every IPv6 address is public. IPv4 cannot be turned off. Add an IPv6 range to the VPC and subnets' },
        { name: 'Egress-only internet gateway', pick: 'IPv6 outbound only (private subnets)', note: 'IPv6 version of NAT. Route ::/0 (all IPv6 traffic) to the egress-only gateway. Free' },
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
    { name: 'Security group vs NACL', diff: 'A SG works on an instance, has allow rules only, and is stateful. A NACL works on a subnet, has allow + deny rules, and is stateless.' },
    { name: 'NAT gateway vs NAT instance', diff: 'A NAT gateway is managed, scales, and is HA in its AZ, but has no security groups, no port forwarding and no bastion. A NAT instance is an EC2 you run, and a NAT instance can do all three.' },
    { name: 'NAT gateway vs internet gateway', diff: 'An IGW works both ways, for public subnets. A NAT gateway is outbound only, for private subnets (and the NAT gateway needs the IGW).' },
    { name: 'Gateway vs interface endpoint', diff: 'A gateway endpoint is a free route entry, for S3/DynamoDB only. An interface endpoint is a paid ENI for almost any service, and is reachable from on-premises.' },
    { name: 'VPC peering vs Transit Gateway', serviceId: 'transit-gateway', diff: 'Peering is one-to-one and not transitive. A TGW is a transitive hub for thousands of VPCs.' },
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
    'A subnet is public only with both an attached IGW and a route that sends 0.0.0.0/0 to the IGW.',
    'If the question needs 29 IPs, pick /26 (because /27 gives 32 - 5 = 27 IPs, too few).',
    'If the question says NAT gateway high availability, pick one NAT gateway per AZ. Each NAT gateway needs an IGW.',
    'If the question says private access to S3 or DynamoDB, pick a gateway endpoint (free).',
    'If the question says block one IP address, pick a NACL (because security groups cannot deny).',
    'Plan IP ranges that never overlap, so you can peer or VPN later.',
    'If Flow Logs show inbound ACCEPT but outbound REJECT, the cause is the NACL (because security groups would allow the reply).',
    'If you cannot launch an instance in an IPv6 VPC, the subnet ran out of IPv4 addresses. Add an IPv4 range.',
    'If the question says IPv4 outbound only, pick a NAT gateway. If the question says IPv6 outbound only, pick an egress-only internet gateway.',
    'If the question says inspect copies of traffic without disturbing the instance, pick Traffic Mirroring.',
    'If the question needs security groups, port forwarding or a bastion on the NAT, pick a NAT instance. A NAT gateway can do none of these.',
    'When Lambda is attached to a VPC, Lambda follows the VPC routes. To reach the internet, the function needs a private subnet with a route to a NAT gateway (in a public subnet).',
    'If the question says share one VPC with other accounts in your Organization, pick VPC sharing (share subnets with RAM).',
  ],
  diagrams: ['vpc-public-private', 'vpc-bastion', 'vpc-gateway-endpoint'],
  links: [
    { to: 's3', kind: 'connects', label: 'gateway endpoint' },
    { to: 'dynamodb', kind: 'connects', label: 'gateway endpoint' },
    { to: 'cloudwatch', kind: 'sends', label: 'Flow Logs' },
    { to: 'ram', kind: 'uses', label: 'VPC sharing' },
  ],
};
