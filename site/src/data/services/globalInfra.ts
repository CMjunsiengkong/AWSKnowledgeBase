import type { Service } from '../../types';

// Opened from the Region, Availability Zone and Edge box headers on the map.
export const globalInfra: Service = {
  id: 'global-infra',
  name: 'AWS Global Infrastructure',
  icon: 'Grp_Region',
  job: 'management',
  home: 'global',
  isScope: 'region',
  status: 'full',
  notes: 'AWS Global Infrastructure',
  aliases: ['region', 'availability zone', 'az', 'edge location', 'point of presence', 'pop'],
  oneLine: 'The physical layout of AWS: Regions, made of Availability Zones, plus edge locations near users.',
  where:
    'A Region is a cluster of data centers in one area (e.g. ap-southeast-1 = Singapore). Each Region has 3 or more AZs. ' +
    'An AZ is one or more data centers with its own power and network, far enough from the others to survive their disasters. ' +
    'Edge locations (points of presence) sit in many more cities, close to users.',
  variants: [
    {
      title: 'The building blocks',
      rows: [
        { name: 'Region', pick: 'Where your resources live', note: 'Named like us-east-1, eu-west-3. Linked by the AWS private network. Most services are per Region' },
        { name: 'Availability Zone', short: 'AZ', pick: 'Spread across 2+ AZs for high availability', note: 'At least 3 per Region. e.g. ap-southeast-2a, 2b, 2c. Fast, low-latency links between them' },
        { name: 'Edge location (point of presence)', short: 'PoP', pick: 'Deliver content close to users', note: 'Used by CloudFront, Route 53, Global Accelerator, S3 Transfer Acceleration. 750+ today' },
      ],
    },
    {
      title: 'Global vs regional services',
      rows: [
        { name: 'Global', pick: 'Same view from every Region', note: 'IAM, Route 53, CloudFront, WAF' },
        { name: 'Regional', pick: 'Resources exist only in the Region you pick', note: 'EC2, Elastic Beanstalk, Lambda, Rekognition and most others' },
      ],
    },
  ],
  numbers: [
    { label: 'AZs per Region', value: '3 or more' },
    { label: 'Regions / AZs (AWS page)', value: '39 Regions, 124 AZs' },
    { label: 'Edge locations', value: '750+ CloudFront points of presence' },
  ],
  tips: [
    'Pick a Region by: compliance (data must stay in a country), latency to users, which services exist there, price.',
    'High availability = run in at least 2 AZs.',
    'Global services: IAM, Route 53, CloudFront, WAF. Most others are regional.',
  ],
};
