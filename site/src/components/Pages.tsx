import { useMemo, useState } from 'react';
import { COMPARE, GLOSSARY, SERVICE_BY_ID } from '../data';
import { Icon } from './common';
import { useSelect } from './SelectContext';
import { T } from './Term';

/** A–Z list of every short name, with a filter. */
export function GlossaryPage({ query, setQuery }: { query: string; setQuery: (q: string) => void }) {
  const select = useSelect();
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOSSARY;
    // Exact short-name hits first, then anything that mentions the words.
    const exact = GLOSSARY.filter((t) => t.term.toLowerCase() === q);
    // Match at the start of a word, so "efa" does not hit "default".
    const re = new RegExp(`(^|[^a-z0-9])${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
    const rest = GLOSSARY.filter((t) => !exact.includes(t) && re.test(`${t.term} ${t.full} ${t.meaning ?? ''}`.toLowerCase()));
    return [...exact, ...rest];
  }, [query]);
  const letters = useMemo(() => [...new Set(GLOSSARY.map((t) => t.term[0].toUpperCase()))], []);

  return (
    <div className="page">
      <div className="page-head">
        <h2>Glossary</h2>
        <p>Every short name on this site: services, options inside a service, and general terms. Click a row to open where it lives.</p>
        <div className="page-tools">
          <input className="page-filter" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter, e.g. EFA or file system" autoFocus />
          {!query && (
            <nav className="letters">
              {letters.map((l) => <a key={l} href={`#g-${l}`} onClick={(e) => { e.preventDefault(); document.getElementById(`g-${l}`)?.scrollIntoView({ block: 'start' }); }}>{l}</a>)}
            </nav>
          )}
          <span className="page-count">{rows.length} terms</span>
        </div>
      </div>
      <div className="page-body">
        <table className="gloss">
          <thead><tr><th>Short</th><th>Stands for</th><th>What it is</th><th>Where</th></tr></thead>
          <tbody>
            {rows.map((t, i) => {
              const svc = t.serviceId ? SERVICE_BY_ID.get(t.serviceId) : undefined;
              const letter = t.term[0].toUpperCase();
              const firstOfLetter = !query && (i === 0 || rows[i - 1].term[0].toUpperCase() !== letter);
              return (
                <tr
                  key={`${t.term}|${t.full}`}
                  id={firstOfLetter ? `g-${letter}` : undefined}
                  className={svc ? 'is-link' : undefined}
                  onClick={svc ? () => select(svc.id, t.variant) : undefined}
                >
                  <td className="gloss-term">{t.term}</td>
                  <td className="gloss-full">{t.full}</td>
                  <td>{t.meaning}</td>
                  <td className="gloss-where">
                    {svc && (
                      <span className="where-chip">
                        <Icon k={svc.icon} size={16} />
                        {svc.short ?? svc.name.replace(/^(Amazon|AWS) /, '')}
                        {t.variant && <span className="where-var"> › {t.variant}</span>}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && <tr><td colSpan={4} className="empty">No term matches.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Groups of things the exam likes to mix up. */
export function ComparePage() {
  const select = useSelect();
  const areas = useMemo(() => ['All', ...new Set(COMPARE.map((g) => g.area))], []);
  const [area, setArea] = useState('All');
  const [q, setQ] = useState('');
  const groups = useMemo(() => {
    const t = q.trim().toLowerCase();
    return COMPARE.filter((g) => area === 'All' || g.area === area).filter(
      (g) => !t || `${g.title} ${g.rule ?? ''} ${g.items.map((i) => `${i.name} ${i.what} ${i.pick}`).join(' ')}`.toLowerCase().includes(t),
    );
  }, [area, q]);

  return (
    <div className="page">
      <div className="page-head">
        <h2>Look-alikes</h2>
        <p>Things that sound the same but are picked for different reasons. Read the rule first, then the hint words.</p>
        <div className="page-tools">
          <input className="page-filter" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter, e.g. Kinesis or cache" />
          <div className="chips">
            {areas.map((a) => (
              <button key={a} className={`chip${a === area ? ' is-on' : ''}`} onClick={() => setArea(a)}>{a}</button>
            ))}
          </div>
          <span className="page-count">{groups.length} groups</span>
        </div>
      </div>
      <div className="page-body cmp-grid">
        {groups.map((g) => (
          <section key={g.id} className="cmp" id={`cmp-${g.id}`}>
            <h3>{g.title}<span className="cmp-area">{g.area}</span></h3>
            {g.rule && <p className="cmp-rule"><T>{g.rule}</T></p>}
            <table className="vt">
              <thead><tr><th>Name</th><th>What it is</th><th>Exam hint</th></tr></thead>
              <tbody>
                {g.items.map((i) => {
                  const svc = i.serviceId ? SERVICE_BY_ID.get(i.serviceId) : undefined;
                  return (
                    <tr key={i.name}>
                      <td className="vt-name">
                        {svc ? (
                          <button className="cmp-name" onClick={() => select(svc.id, i.variant)} title={`Open ${svc.name}${i.variant ? ` › ${i.variant}` : ''}`}>
                            <Icon k={svc.icon} size={18} />{i.name}
                          </button>
                        ) : i.name}
                      </td>
                      <td><T>{i.what}</T></td>
                      <td className="vt-note"><T>{i.pick}</T></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        ))}
        {groups.length === 0 && <p className="empty">No group matches.</p>}
      </div>
    </div>
  );
}
