// ---------- Big map ----------

/** Where a service lives. Each one is a box on the map. */
export type ScopeId =
  | 'onprem'
  | 'global'
  | 'edge'
  | 'region'
  | 'vpc'
  | 'az'
  | 'subnet-public'
  | 'subnet-private';

/** What a service does. Shown as the card colour. */
export type Job =
  | 'compute'
  | 'containers'
  | 'storage'
  | 'database'
  | 'network'
  | 'security'
  | 'integration'
  | 'management'
  | 'analytics'
  | 'ml'
  | 'migration'
  | 'cost';

export type LinkKind = 'front' | 'uses' | 'protects' | 'stores' | 'sends' | 'alternative' | 'connects';

export interface Link {
  to: string; // service id
  kind: LinkKind;
  label: string; // shown on the line, e.g. "spreads traffic to"
}

export interface Touch {
  scope: ScopeId;
  why: string; // e.g. "private hosted zones answer only inside a VPC"
}

export interface VariantRow {
  name: string;
  short?: string;
  pick: string; // when to pick it
  note?: string;
}

export interface VariantGroup {
  title: string;
  rows: VariantRow[];
}

export interface LookAlike {
  name: string;
  serviceId?: string; // click to open, when it is a service on the map
  diff: string;
}

/** What a service is made of underneath. Helps you picture how it works. */
export interface BuiltOnPart {
  name: string;
  serviceId?: string; // click to open, when it is a service on the map
}

export interface BuiltOn {
  text: string; // one or two plain lines
  parts: BuiltOnPart[];
  diagrams?: string[]; // diagram ids; shown in this section, not under Design diagrams
}

export interface KeyNumber {
  label: string;
  value: string;
}

/**
 * full = from your notes.
 * grey = in the exam guide (or asked for) but not in your notes; short panel from AWS docs.
 */
export type Status = 'full' | 'grey';

export interface Service {
  id: string;
  name: string; // full name, e.g. "Amazon Elastic Compute Cloud"
  short?: string; // short name, e.g. "EC2"
  icon: string; // icon key, e.g. "Arch_Amazon-EC2"
  job: Job;
  home: ScopeId;
  touches?: Touch[];
  status: Status;
  /** Title of your note in notes/by-service, e.g. "RDS & Aurora" opens rds-and-aurora.md. Opens in Obsidian. */
  notes?: string;
  /** Extra search words (old names, other spellings). Names and variant short names are searched anyway. */
  aliases?: string[];
  /** Drawn as the scope box itself (VPC), not as a card. */
  isScope?: ScopeId;
  oneLine?: string;
  where?: string;
  variants?: VariantGroup[];
  lookAlikes?: LookAlike[];
  builtOn?: BuiltOn;
  numbers?: KeyNumber[];
  tips?: string[];
  diagrams?: string[]; // diagram ids
  links?: Link[];
}

// ---------- Design diagrams ----------

export type GroupStyle =
  | 'cloud'
  | 'region'
  | 'vpc'
  | 'az'
  | 'public'
  | 'private'
  | 'onprem'
  | 'asg'
  | 'plain'
  | 'edge';

export type Side = 'l' | 'r' | 't' | 'b';

/** All x/y are absolute (top-left corner). Groups are drawn behind icons. */
export interface DNode {
  id: string;
  kind: 'icon' | 'group' | 'note';
  x: number;
  y: number;
  w?: number;
  h?: number;
  icon?: string;
  label: string;
  sub?: string;
  group?: GroupStyle;
  tone?: 'good' | 'bad' | 'muted';
  /** Drawn across group borders on purpose (an IGW on the VPC edge, an ALB or ASG spanning AZs). */
  spans?: boolean;
}

export interface DEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
  tone?: 'good' | 'bad' | 'muted';
  fromSide?: Side;
  toSide?: Side;
  /** Arrowheads: 'end' (default), 'both' (two-way), 'none' (a plain line, e.g. a blocked path). */
  heads?: 'end' | 'both' | 'none';
}

export interface Diagram {
  id: string;
  serviceId: string;
  title: string;
  caption: string; // one-paragraph explanation in plain words
  nodes: DNode[];
  edges: DEdge[];
}
