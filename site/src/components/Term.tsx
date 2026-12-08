import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { GLOSSARY, SERVICE_BY_ID, type Term } from '../data';
import { useSelect } from './SelectContext';

// Everyday words: in the glossary, but not underlined (too much noise).
const PLAIN = new Set(['KB', 'MB', 'GB', 'TB', 'PB', 'AI', 'OS', 'DB', 'URL', 'CPU', 'API', 'HTTP', 'HTTPS', 'IP', 'JSON', 'CSV', 'SQL']);
// Short names that can be underlined in text: one word, 2+ characters.
const BY_TERM = new Map<string, Term[]>();
for (const t of GLOSSARY) {
  if (PLAIN.has(t.term) || !/^[A-Za-z0-9][A-Za-z0-9_-]*[A-Za-z0-9]$/.test(t.term)) continue;
  BY_TERM.set(t.term, [...(BY_TERM.get(t.term) ?? []), t]);
}
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
// Longest first, so "Standard-IA" wins over "IA". Plural "AZs" also matches "AZ".
const PATTERN = new RegExp(
  `(?<![A-Za-z0-9_])(${[...BY_TERM.keys()].sort((a, b) => b.length - a.length).map(esc).join('|')})(s?)(?![A-Za-z0-9_])`,
  'g',
);

/** Text with every known short name underlined; hover shows what it stands for. */
export function T({ children, skip }: { children?: string; skip?: string }) {
  const select = useSelect();
  if (!children) return null;
  const parts: ReactNode[] = [];
  let last = 0;
  for (const m of children.matchAll(PATTERN)) {
    const term = m[1];
    if (term === skip) continue;
    const at = m.index!;
    if (at > last) parts.push(children.slice(last, at));
    const first = BY_TERM.get(term)![0];
    parts.push(
      <abbr
        key={at}
        className={`term${first.serviceId ? ' is-link' : ''}`}
        data-term={term}
        onClick={first.serviceId ? (e) => { e.stopPropagation(); select(first.serviceId!, first.variant); } : undefined}
      >
        {term}
      </abbr>,
    );
    if (m[2]) parts.push(m[2]);
    last = at + m[0].length;
  }
  if (last === 0) return <>{children}</>;
  if (last < children.length) parts.push(children.slice(last));
  return <>{parts.map((p, i) => <Fragment key={i}>{p}</Fragment>)}</>;
}

/** One floating tip for the whole page. Shows for any element with data-term. */
export function TermTip() {
  const [tip, setTip] = useState<{ term: string; x: number; y: number; below: boolean } | null>(null);
  useEffect(() => {
    const over = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest?.('[data-term]') as HTMLElement | null;
      if (!el) return setTip(null);
      const r = el.getBoundingClientRect();
      const below = r.bottom + 140 < window.innerHeight;
      setTip({ term: el.dataset.term!, x: Math.min(Math.max(8, r.left), window.innerWidth - 348), y: below ? r.bottom + 6 : r.top - 6, below });
    };
    const hide = () => setTip(null);
    document.addEventListener('mouseover', over);
    document.addEventListener('scroll', hide, true);
    return () => { document.removeEventListener('mouseover', over); document.removeEventListener('scroll', hide, true); };
  }, []);
  if (!tip) return null;
  const terms = BY_TERM.get(tip.term) ?? [];
  if (!terms.length) return null;
  return (
    <div className={`term-tip${tip.below ? '' : ' is-above'}`} style={{ left: tip.x, top: tip.y }} role="tooltip">
      {terms.slice(0, 3).map((t, i) => {
        const svc = t.serviceId ? SERVICE_BY_ID.get(t.serviceId) : undefined;
        return (
          <div key={i} className="tip-row">
            <div><b>{t.term}</b> = {t.full}</div>
            {t.meaning && <div className="tip-meaning">{t.meaning}</div>}
            {svc && <div className="tip-where">{i === 0 ? 'click: ' : 'see: '}{svc.short ?? svc.name}{t.variant ? ` › ${t.variant}` : ''}</div>}
          </div>
        );
      })}
    </div>
  );
}
