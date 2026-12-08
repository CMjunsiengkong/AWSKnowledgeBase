import { useEffect, useMemo, useRef, useState } from 'react';
import { GLOSSARY, SERVICES, SERVICE_BY_ID } from '../data';
import { Icon } from './common';

interface Entry {
  serviceId: string;
  icon: string;
  title: string; // what matched, as shown
  hint: string; // where it lives in the site
  words: string; // lower-case text searched
  variant?: string; // a variant row name to scroll to in the panel
  term?: string; // a general term with no service: open it in the glossary
  rank: number; // lower = better kind of match
}

function buildIndex(): Entry[] {
  const out: Entry[] = [];
  for (const s of SERVICES) {
    const label = s.short ? `${s.short} · ${s.name}` : s.name;
    out.push({ serviceId: s.id, icon: s.icon, title: label, hint: 'service', words: [s.name, s.short ?? '', ...(s.aliases ?? [])].join(' | ').toLowerCase(), rank: 0 });
    for (const g of s.variants ?? [])
      for (const r of g.rows)
        out.push({
          serviceId: s.id,
          icon: s.icon,
          title: r.short ? `${r.short} · ${r.name}` : r.name,
          hint: `in ${s.short ?? s.name} › ${g.title}`,
          words: `${r.name} | ${r.short ?? ''}`.toLowerCase(),
          variant: r.name,
          rank: 1,
        });
  }
  // General terms (IOPS, NFS, CIDR...) that are not a service or a variant short name.
  const have = new Set(out.map((e) => e.title));
  for (const t of GLOSSARY) {
    const title = `${t.term} · ${t.full}`;
    if (have.has(title)) continue;
    if (t.serviceId && !t.variant && SERVICE_BY_ID.get(t.serviceId)?.name === t.full) continue; // the service itself
    const svc = t.serviceId ? SERVICE_BY_ID.get(t.serviceId) : undefined;
    out.push({
      serviceId: svc?.id ?? '',
      icon: svc?.icon ?? '',
      title,
      hint: svc ? `term › ${svc.short ?? svc.name}` : 'term › glossary',
      words: `${t.term} | ${t.full}`.toLowerCase(),
      variant: t.variant,
      term: svc ? undefined : t.term,
      rank: 1,
    });
  }
  return out;
}

function score(e: Entry, q: string): number {
  const parts = e.words.split(' | ').map((w) => w.trim()).filter(Boolean);
  if (parts.some((w) => w === q)) return e.rank * 10 + 0;
  if (parts.some((w) => w.split(/[\s,()/-]+/).includes(q))) return e.rank * 10 + 1;
  if (parts.some((w) => w.startsWith(q))) return e.rank * 10 + 2;
  if (e.words.includes(q)) return e.rank * 10 + 4;
  return -1;
}

export function Search({ onPick, onTerm }: { onPick: (serviceId: string, variant?: string) => void; onTerm: (term: string) => void }) {
  const index = useMemo(buildIndex, []);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const hits = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return index
      .map((e) => ({ e, sc: score(e, t) }))
      .filter((x) => x.sc >= 0)
      .sort((a, b) => a.sc - b.sc || a.e.title.length - b.e.title.length)
      .slice(0, 12)
      .map((x) => x.e);
  }, [q, index]);

  // "/" focuses the search box from anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') { e.preventDefault(); input.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const pick = (e: Entry) => {
    if (e.term) onTerm(e.term);
    else onPick(e.serviceId, e.variant);
    setQ('');
    setOpen(false);
    input.current?.blur();
  };

  return (
    <div className="search">
      <input
        ref={input}
        value={q}
        placeholder="Search a service or short name (press /)"
        onChange={(e) => { setQ(e.target.value); setOpen(true); setCursor(0); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setCursor((c) => Math.min(c + 1, hits.length - 1)); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)); }
          else if (e.key === 'Enter' && hits[cursor]) pick(hits[cursor]);
          else if (e.key === 'Escape') { setQ(''); input.current?.blur(); }
          e.stopPropagation();
        }}
        aria-label="Search services"
      />
      {open && q.trim() && (
        <ul className="search-hits" role="listbox">
          {hits.length === 0 && <li className="search-empty">No match on the map.</li>}
          {hits.map((h, i) => (
            <li
              key={`${h.serviceId}-${h.title}-${i}`}
              role="option"
              aria-selected={i === cursor}
              className={i === cursor ? 'is-cursor' : ''}
              onMouseDown={(e) => { e.preventDefault(); pick(h); }}
              onMouseEnter={() => setCursor(i)}
            >
              <Icon k={h.icon} size={20} />
              <span className="hit-title">{h.title}</span>
              <span className="hit-hint">{h.hint}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
