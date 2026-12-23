# AWS Revision Map

An offline page to revise SAA-C03: one big map of AWS services, grouped by where each one lives. Click a service to open its side panel. Click a design diagram to open it in a tab.

## Open it

Double-click `site/index.html`. It is one self-contained file, with no internet and no server needed.

## Change it

Content lives in `src/data/`:

| File | What |
|---|---|
| `services/<name>.ts` | one service: names, where it lives, variants, look-alikes, key numbers, exam tips, diagram ids, links |
| `services/<group>.ts` | the other services, one file per group (compute, storage, database, network, security, integration, analytics, ml, management) |
| `diagrams/<name>.ts` | design diagrams (150 in all), one file per group; x/y are absolute top-left positions, groups are drawn behind cards. Edge options: `dashed`, `tone`, forced sides `from`/`to`, `heads: 'both' \| 'none'`. `spans: true` = crosses group borders on purpose |
| `glossary.ts` | general short names (IOPS, NFS, CIDR...). Service and variant short names are added on their own |
| `compare.ts` | the look-alikes page: groups, a rule each, and rows with exam hint words |
| `index.ts` | the list of services and diagrams, job colours, and the data check |

If a link or diagram id is wrong, a red bar at the top of the page names it.

Build (needs Node.js):

```
cd site
npm ci
npm run build   # icons -> type-check -> single-file build -> copies to site/index.html
node scripts/shots.mjs /some/folder   # optional: headless Chrome screenshots, fails on console errors
node scripts/check-diagrams.mjs [id-prefix ...]   # layout check, no build needed: overlaps, labels on borders, text that does not fit...
node scripts/diagram-shots.mjs /some/folder [id-prefix ...]   # one screenshot per diagram
```

Open one diagram directly: `index.html#d=<diagram id>`, e.g. `#d=rds-multi-az`.

Icons come from the official AWS Architecture Icons pack (July 2026), unzipped to `site/vendor-icons/pkg` (git-ignored). `npm run icons` copies only the icons the data uses into `src/icons.generated.ts`. To get the pack again, download it from https://aws.amazon.com/architecture/icons/.

## Decisions

- Stack: React 18, React Flow 12, Vite 5 with `vite-plugin-singlefile`, TypeScript 5. These are the same versions as the MMM wireframe; newer major versions were skipped on purpose.
- Map layout: a small row packer (`src/mapLayout.ts`), not ELK. Each box lays out its children in rows, in the order given, so the picture stays stable as services are added. ELK was planned, but it wasn't needed for boxes inside boxes with no lines.
- Nesting: AWS Cloud > Global / Edge / Region > VPC > Availability Zone > public / private subnet. Your data center sits beside the cloud. Regional services are grouped by job inside the region.
- Lines show only for the selected service, coloured by kind. The view zooms to fit the service, its partners, and any scope it also touches.
- "Also here" chips mark the other scopes a service touches. Hover a chip for the reason; the panel lists them too.
- Every service on the map has a panel. Some services are in the exam guide but not in the notes (e.g. Bedrock; `status: 'grey'` in the data). Their card looks normal; their panel is short, from AWS docs, and says so at the top.
- "Built on (behind the scenes)" panel section, after "Where it lives": what a service is made of underneath (e.g. Beanstalk = a CloudFormation stack). Only facts AWS documents. Data field `builtOn`. Diagrams drawn for it have ids starting `built-` and show only here; it can also reuse an existing design diagram.
- Current AWS names are shown, with old names in brackets.
- Writing style: the reader may have no background. Sentences stay short (about 10 words), but never by cutting meaning:
  - Name the thing: "the ENI", not "one" or "it" pointing back to an earlier sentence.
  - State facts as facts: "When you attach X, Y happens", not "Attach X and Y happens".
  - Keep linking words (because, so, when, instead) and the contrast ("one per subnet + security group, not one per function").
  - Paragraphs (one-liner, where it lives, built on, diagram captions) use full sentences.
  - Table notes, look-alike lines and tips may stay short, with the same fixes. Tips follow "If the question says X, pick Y (because Z)".
- "Open my notes" opens the service's note in Obsidian by its full file path. Any registered vault that holds the file works. The path is worked out from where `index.html` is opened (`notes/by-service` next to `site/`), so moving the whole repo needs no change. To point somewhere else, set `VITE_NOTES_DIR=/full/path/to/notes` in `site/.env.local` (git-ignored) and rebuild; note the path then ends up inside the built `index.html`.
- The Region, AZ and Edge box headers open the AWS Global Infrastructure panel. The VPC header opens the VPC panel.
- Search (press `/`) finds services, short names, other names, and variant rows. A variant hit opens its service and highlights the row.
- Only one line is drawn between two services, even if both list the link.
- Short names in panel text, look-alikes and diagram captions get a dotted underline. Hover shows the full name; click opens the panel it belongs to. Everyday words (GB, API, HTTP...) are not underlined.
- Glossary tab: every short name A–Z, filter by word start, click a row to open its panel. Search also finds general terms.
- The colour legend hides while a side panel is open, so it does not cover map cards.
- Diagrams: up to 3 per main service, 1 for small ones, none for console-only tools and most services not in the notes (Bedrock has 1). Every diagram passed `check-diagrams.mjs` and two rounds of review by eye.
- Look-alikes tab: hand-written groups of things the exam mixes up, each with a one-line rule. Click a name to open its panel and highlight its row.

## Build steps

1. Done: site shell + EC2, ELB, VPC, S3, Route 53 (full panels, 3 diagrams each).
2. Done: all 125 services on the map, each with a panel; search; notes links.
3. Done: glossary tab, look-alikes tab, hover for short names.
4. Done: the rest of the diagrams, one group at a time.
