import { buildGlossary, type Term } from './glossary';
import { COMPARE, type CompareGroup } from './compare';
import type { Diagram, Job, ScopeId, Service } from '../types';
import { ec2 } from './services/ec2';
import { elb } from './services/elb';
import { vpc } from './services/vpc';
import { s3 } from './services/s3';
import { route53 } from './services/route53';
import { globalInfra } from './services/globalInfra';
import { computeServices } from './services/compute';
import { storageServices } from './services/storage';
import { databaseServices } from './services/database';
import { networkServices } from './services/network';
import { securityServices } from './services/security';
import { integrationServices } from './services/integration';
import { analyticsServices } from './services/analytics';
import { mlServices } from './services/ml';
import { managementServices } from './services/management';
import { ec2Diagrams } from './diagrams/ec2';
import { elbDiagrams } from './diagrams/elb';
import { vpcDiagrams } from './diagrams/vpc';
import { s3Diagrams } from './diagrams/s3';
import { route53Diagrams } from './diagrams/route53';
import { computeDiagrams } from './diagrams/compute';
import { storageDiagrams } from './diagrams/storage';
import { databaseDiagrams } from './diagrams/database';
import { networkDiagrams } from './diagrams/network';
import { securityDiagrams } from './diagrams/security';
import { integrationDiagrams } from './diagrams/integration';
import { analyticsDiagrams } from './diagrams/analytics';
import { mlDiagrams } from './diagrams/ml';
import { managementDiagrams } from './diagrams/management';

export const SERVICES: Service[] = [
  ec2, elb, vpc, s3, route53, globalInfra,
  ...computeServices, ...storageServices, ...databaseServices, ...networkServices, ...securityServices,
  ...integrationServices, ...analyticsServices, ...mlServices, ...managementServices,
];
export const SERVICE_BY_ID = new Map(SERVICES.map((s) => [s.id, s]));

export const DIAGRAMS: Diagram[] = [
  ...ec2Diagrams, ...elbDiagrams, ...vpcDiagrams, ...s3Diagrams, ...route53Diagrams,
  ...computeDiagrams, ...storageDiagrams, ...databaseDiagrams, ...networkDiagrams, ...securityDiagrams, ...integrationDiagrams, ...analyticsDiagrams, ...mlDiagrams, ...managementDiagrams,
];
export const DIAGRAM_BY_ID = new Map(DIAGRAMS.map((d) => [d.id, d]));

export const GLOSSARY: Term[] = buildGlossary(SERVICES);
export { COMPARE };
export type { Term, CompareGroup };

export const JOBS: Record<Job, { label: string; color: string }> = {
  compute: { label: 'Compute', color: '#ED7100' },
  containers: { label: 'Containers', color: '#D45B07' },
  storage: { label: 'Storage', color: '#3F8624' },
  database: { label: 'Database', color: '#C925D1' },
  network: { label: 'Networking', color: '#8C4FFF' },
  security: { label: 'Security & identity', color: '#DD344C' },
  integration: { label: 'App integration', color: '#E7157B' },
  management: { label: 'Management & monitoring', color: '#2E73B8' },
  analytics: { label: 'Analytics', color: '#6B48C9' },
  ml: { label: 'Machine learning', color: '#01A88D' },
  migration: { label: 'Migration & transfer', color: '#078F73' },
  cost: { label: 'Cost', color: '#7AA116' },
};

export const SCOPE_LABEL: Record<ScopeId, string> = {
  onprem: 'Your side (on-premises)',
  global: 'Global',
  edge: 'Edge locations',
  region: 'Region',
  vpc: 'VPC',
  az: 'Availability Zone',
  'subnet-public': 'Public subnet',
  'subnet-private': 'Private subnet',
};


/** Problems in the data (bad ids). Shown as a red bar so mistakes are seen at once. */
export function dataProblems(): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const s of SERVICES) {
    if (ids.has(s.id)) out.push(`duplicate service id ${s.id}`);
    ids.add(s.id);
  }
  for (const s of SERVICES) {
    for (const l of s.links ?? []) if (!SERVICE_BY_ID.has(l.to)) out.push(`${s.id}: link to unknown service ${l.to}`);
    for (const d of s.diagrams ?? []) if (!DIAGRAM_BY_ID.has(d)) out.push(`${s.id}: unknown diagram ${d}`);
    for (const la of s.lookAlikes ?? []) if (la.serviceId && !SERVICE_BY_ID.has(la.serviceId)) out.push(`${s.id}: look-alike ${la.serviceId} unknown`);
    for (const p of s.builtOn?.parts ?? []) if (p.serviceId && !SERVICE_BY_ID.has(p.serviceId)) out.push(`${s.id}: built-on part ${p.serviceId} unknown`);
    for (const d of s.builtOn?.diagrams ?? []) if (!DIAGRAM_BY_ID.has(d)) out.push(`${s.id}: built-on unknown diagram ${d}`);
  }
  // A link to a service, and maybe to one of its variant rows.
  const checkRef = (where: string, serviceId?: string, variant?: string) => {
    if (!serviceId) return;
    const svc = SERVICE_BY_ID.get(serviceId);
    if (!svc) out.push(`${where}: unknown service ${serviceId}`);
    else if (variant && !svc.variants?.some((g) => g.rows.some((r) => r.name === variant)))
      out.push(`${where}: ${serviceId} has no variant "${variant}"`);
  };
  for (const t of GLOSSARY) checkRef(`glossary ${t.term}`, t.serviceId, t.variant);
  for (const g of COMPARE) for (const i of g.items) checkRef(`look-alikes ${g.id} ${i.name}`, i.serviceId, i.variant);
  for (const d of DIAGRAMS) {
    if (!SERVICE_BY_ID.has(d.serviceId)) out.push(`diagram ${d.id}: unknown service ${d.serviceId}`);
    const nodeIds = new Set(d.nodes.map((n) => n.id));
    if (nodeIds.size !== d.nodes.length) out.push(`diagram ${d.id}: duplicate node id`);
    for (const e of d.edges) {
      if (!nodeIds.has(e.from)) out.push(`diagram ${d.id}: edge from unknown ${e.from}`);
      if (!nodeIds.has(e.to)) out.push(`diagram ${d.id}: edge to unknown ${e.to}`);
    }
  }
  return out;
}
