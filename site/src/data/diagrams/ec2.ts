import type { Diagram } from '../../types';
import { E, G, I, N } from './h';

export const ec2Diagrams: Diagram[] = [
  {
    id: 'ec2-sg-tiers',
    serviceId: 'ec2',
    title: 'Three tiers, security groups chained',
    caption:
      'Each tier\'s security group allows traffic only from the security group of the tier before it, not from an IP range. ' +
      'So when a new server joins web-sg, the new server can reach the database at once. Anything else that tries to reach the web or database servers directly gets a timeout.',
    nodes: [
      I('users', 0, 200, 'Res_Users', 'Users', 'internet'),
      G('vpc', 'vpc', 270, 60, 820, 290, 'VPC'),
      I('alb', 300, 150, 'Res_Elastic-Load-Balancing_Application-Load-Balancer', 'Load balancer', 'lb-sg: allow 443 from 0.0.0.0/0', { w: 200 }),
      I('web', 590, 150, 'Res_Amazon-EC2_Instances', 'Web servers', 'web-sg: allow 80 from lb-sg', { w: 170 }),
      I('db', 860, 150, 'Res_Amazon-Aurora_Amazon-RDS-Instance', 'Database', 'db-sg: allow 3306 from web-sg', { w: 200 }),
      N('n1', 300, 390, 740, 'Timeout = a security group blocked it. "Connection refused" = traffic got through, the app said no.'),
    ],
    edges: [
      E('users', 'alb', 'HTTPS 443'),
      E('alb', 'web', 'port 80'),
      E('web', 'db', 'port 3306'),
      E('users', 'web', 'direct = timeout', { dashed: true, tone: 'bad', from: 'b', to: 'b' }),
    ],
  },
  {
    id: 'ec2-eni-failover',
    serviceId: 'ec2',
    title: 'Move an ENI for failover',
    caption:
      'A second network interface (ENI) holds a private IP and security groups. When instance A fails, you detach the ENI and attach the ENI to instance B. ' +
      'Clients keep using the same IP. This ENI failover only works inside one AZ, because an ENI is bound to its AZ.',
    nodes: [
      I('users', 0, 170, 'Res_Client', 'Clients', 'connect to 10.0.1.50'),
      G('az', 'az', 190, 40, 620, 330, 'Availability Zone a'),
      G('sub', 'private', 210, 80, 580, 270, 'Private subnet'),
      I('eni', 270, 170, 'Res_Amazon-VPC_Elastic-Network-Interface', 'Secondary ENI', 'private IP 10.0.1.50 + SG', { w: 170 }),
      I('a', 580, 105, 'Res_Amazon-EC2_Instance', 'Instance A', 'primary, fails', { tone: 'bad' }),
      I('b', 580, 235, 'Res_Amazon-EC2_Instance', 'Instance B', 'standby'),
    ],
    edges: [
      E('users', 'eni'),
      E('eni', 'a', '1. attached', { dashed: true, tone: 'muted' }),
      E('eni', 'b', '2. detach + attach', { tone: 'good' }),
    ],
  },
  {
    id: 'ec2-placement',
    serviceId: 'ec2',
    title: 'Placement groups: cluster, spread, partition',
    caption:
      'A cluster group packs instances on one rack in one AZ. Cluster gives the fastest network, but one failure hits all instances. ' +
      'A spread group puts each instance on its own hardware. Spread allows max 7 running instances per AZ, so spread suits a few critical instances. ' +
      'A partition group splits instances into partitions on separate racks. Partition holds hundreds of instances, and a rack failure hits only one partition (Kafka, Cassandra, HDFS).',
    nodes: [
      G('cl', 'az', 0, 0, 300, 330, 'Cluster', 'one AZ'),
      G('rack', 'plain', 20, 55, 260, 255, 'One rack, fast network'),
      I('c1', 35, 100, 'Res_Amazon-EC2_Instance', 'EC2', undefined, { w: 110, h: 80 }),
      I('c2', 155, 100, 'Res_Amazon-EC2_Instance', 'EC2', undefined, { w: 110, h: 80 }),
      I('c3', 35, 205, 'Res_Amazon-EC2_Instance', 'EC2', undefined, { w: 110, h: 80 }),
      I('c4', 155, 205, 'Res_Amazon-EC2_Instance', 'EC2', undefined, { w: 110, h: 80 }),

      G('sp', 'az', 330, 0, 300, 330, 'Spread', 'max 7 per AZ'),
      I('s1', 410, 55, 'Res_Amazon-EC2_Instance', 'EC2', 'own hardware', { w: 140, h: 80 }),
      I('s2', 410, 145, 'Res_Amazon-EC2_Instance', 'EC2', 'own hardware', { w: 140, h: 80 }),
      I('s3', 410, 235, 'Res_Amazon-EC2_Instance', 'EC2', 'own hardware', { w: 140, h: 80 }),

      G('pa', 'az', 660, 0, 330, 330, 'Partition', 'up to 7 partitions per AZ'),
      G('p1', 'plain', 680, 50, 290, 125, 'Partition 1 = rack 1'),
      I('p1a', 695, 85, 'Res_Amazon-EC2_Instance', 'EC2', undefined, { w: 110, h: 80 }),
      I('p1b', 815, 85, 'Res_Amazon-EC2_Instance', 'EC2', undefined, { w: 110, h: 80 }),
      G('p2', 'plain', 680, 190, 290, 125, 'Partition 2 = rack 2'),
      I('p2a', 695, 225, 'Res_Amazon-EC2_Instance', 'EC2', undefined, { w: 110, h: 80 }),
      I('p2b', 815, 225, 'Res_Amazon-EC2_Instance', 'EC2', undefined, { w: 110, h: 80 }),
    ],
    edges: [],
  },

  // ---------------- Built on (behind the scenes) ----------------
  {
    id: 'built-ec2-nitro',
    serviceId: 'ec2',
    title: 'Under EC2: the AWS Nitro System on each server',
    caption:
      'Most current instance types run on the AWS Nitro System. Nitro moves the heavy work off the main CPU onto dedicated Nitro cards. ' +
      'There is one Nitro card for VPC networking, one for EBS, and one for local NVMe instance storage. The Nitro Controller handles management, monitoring and security. ' +
      'The light Nitro hypervisor (the layer that splits the server into VMs) only hands out CPU and memory. So nearly all of the server goes to your instances, and speed is close to bare metal. ' +
      'A Nitro Security Chip on the board guards the hardware and firmware. Exam hint: Nitro Enclaves need Nitro-based instances. EBS volumes shown as NVMe also need Nitro-based instances.',
    nodes: [
      G('host', 'plain', 0, 0, 1040, 480, 'One Nitro-based server', 'physical host in an AWS data center'),
      I('iA', 300, 50, 'Res_Amazon-EC2_Instance', 'Your instance A'),
      I('iB', 590, 50, 'Res_Amazon-EC2_Instance', 'Your instance B'),
      I('hyp', 300, 200, 'Res_Server', 'Nitro hypervisor', 'only splits CPU + memory', { w: 440 }),
      I('ctl', 30, 350, 'Res_Generic-Application', 'Nitro Controller', 'manage, monitor, secure', { w: 220 }),
      I('nvme', 280, 350, 'Res_Disk', 'Card: instance storage', 'local NVMe disks', { w: 220 }),
      I('vpcCard', 530, 350, 'Res_Amazon-VPC_Elastic-Network-Adapter', 'Card: VPC networking', 'ENA, security groups', { w: 220 }),
      I('ebsCard', 790, 350, 'Res_Amazon-Elastic-Block-Store_Volume', 'Card: EBS', 'EBS shows as NVMe', { w: 220 }),
      I('ebs', 815, 560, 'Res_Amazon-Elastic-Block-Store_Multiple-Volumes', 'EBS volumes', 'over the network', { w: 170 }),
      N('chip', 30, 590, 700, 'Nitro Security Chip on the board guards hardware and firmware. No one, not even AWS staff, can log in to a Nitro host.'),
    ],
    edges: [
      E('iA', 'hyp', 'CPU + memory', { from: 'b', to: 't' }),
      E('iB', 'hyp', undefined, { from: 'b', to: 't' }),
      E('ebsCard', 'ebs', 'storage traffic', { from: 'b', to: 't' }),
    ],
  },
];
