import { useEffect, useRef } from 'react';
import { DIAGRAM_BY_ID, JOBS, SCOPE_LABEL, SERVICE_BY_ID } from '../data';
import { DiagramCanvas } from './DiagramCanvas';
import { Icon } from './common';
import { useSelect } from './SelectContext';
import { T } from './Term';

// Link by full file path: Obsidian opens it in whichever registered vault holds it.
// Default: notes/by-service next to site/, worked out from where index.html is opened
// (file:///.../aws-knowledge-base/site/index.html). Override at build time with
// VITE_NOTES_DIR in site/.env.local (git-ignored). No path is stored in the code.
const NOTES_DIR: string =
  import.meta.env.VITE_NOTES_DIR ||
  (location.protocol === 'file:'
    ? decodeURIComponent(location.pathname).replace(/\/site\/[^/]*$/, '') + '/notes/by-service'
    : '');
// Note files are kebab-case: 'RDS & Aurora' -> rds-and-aurora.md
const noteFile = (note: string) => note.replace(/&/g, 'and').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
const notesUrl = (note: string) => `obsidian://open?path=${encodeURIComponent(`${NOTES_DIR}/${noteFile(note)}.md`)}`;

export function SidePanel({ serviceId, focusVariant, onOpenDiagram }: { serviceId: string; focusVariant?: string; onOpenDiagram: (id: string) => void }) {
  const select = useSelect();
  const body = useRef<HTMLDivElement>(null);
  // Search picked a variant row: scroll to it.
  useEffect(() => {
    if (!focusVariant) return;
    body.current?.querySelector('tr.is-focus')?.scrollIntoView({ block: 'center' });
  }, [focusVariant]);
  const s = SERVICE_BY_ID.get(serviceId);
  if (!s) return null;
  const job = JOBS[s.job];

  return (
    <aside className="panel" aria-label={`${s.name} details`}>
      <header className="panel-head">
        <Icon k={s.icon} size={44} />
        <div className="panel-title">
          <div className="panel-kicker">
            <span className="tag" style={{ background: job.color }}>{job.label}</span>
            <span className="tag tag-scope">lives in: {SCOPE_LABEL[s.home]}</span>
          </div>
          <h2>{s.short ?? s.name}</h2>
          {s.short && <div className="panel-full">{s.name}</div>}
        </div>
        <button className="close" onClick={() => select(null)} aria-label="Close panel">×</button>
      </header>

      <div className="panel-body" ref={body}>
        {s.notes && NOTES_DIR && (
          <a className="notes-link" href={notesUrl(s.notes)} title="Opens this note in Obsidian">
            Open my notes: {s.notes} ↗
          </a>
        )}
        {s.status === 'grey' && (
          <p className="grey-note">Not in your notes. This short panel is from AWS docs.</p>
        )}
        <>
            {s.oneLine && (
              <section>
                <h3>What it does</h3>
                <p className="one-line"><T skip={s.short}>{s.oneLine}</T></p>
              </section>
            )}

            <section>
              <h3>Where it lives</h3>
              {s.where && <p><T skip={s.short}>{s.where}</T></p>}
              {s.touches && s.touches.length > 0 && (
                <ul className="touches">
                  {s.touches.map((t) => (
                    <li key={t.scope}><b>{SCOPE_LABEL[t.scope]}:</b> <T skip={s.short}>{t.why}</T></li>
                  ))}
                </ul>
              )}
            </section>

            {s.builtOn && (
              <section>
                <h3>Built on (behind the scenes)</h3>
                <p><T skip={s.short}>{s.builtOn.text}</T></p>
                {s.builtOn.parts.length > 0 && (
                  <div className="built-parts">
                    {s.builtOn.parts.map((p) =>
                      p.serviceId ? (
                        <button key={p.name} className="built-chip is-link" onClick={() => select(p.serviceId!)}>{p.name}</button>
                      ) : (
                        <span key={p.name} className="built-chip">{p.name}</span>
                      ),
                    )}
                  </div>
                )}
                {s.builtOn.diagrams && s.builtOn.diagrams.length > 0 && (
                  <div className="thumbs built-thumbs">
                  {s.builtOn.diagrams.map((id) => {
                    const d = DIAGRAM_BY_ID.get(id);
                    if (!d) return null;
                    return (
                      <button key={id} className="thumb" onClick={() => onOpenDiagram(id)} title="Open in a new tab">
                        <div className="thumb-canvas"><DiagramCanvas diagram={d} interactive={false} /></div>
                        <div className="thumb-title">{d.title}<span className="thumb-open">open in tab ↗</span></div>
                      </button>
                    );
                  })}
                  </div>
                )}
              </section>
            )}

            {s.variants && s.variants.length > 0 && (
              <section>
                <h3>Variants</h3>
                {s.variants.map((g) => (
                  <div key={g.title} className="variant-group">
                    <h4>{g.title}</h4>
                    <table className="vt">
                      <thead><tr><th>Option</th><th>Pick it when</th><th>Good to know</th></tr></thead>
                      <tbody>
                        {g.rows.map((r) => (
                          <tr key={r.name} className={r.name === focusVariant ? 'is-focus' : undefined}>
                            <td className="vt-name">{r.name}{r.short && <span className="short">{r.short}</span>}</td>
                            <td><T skip={s.short}>{r.pick}</T></td>
                            <td className="vt-note"><T skip={s.short}>{r.note}</T></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </section>
            )}

            {s.lookAlikes && s.lookAlikes.length > 0 && (
              <section>
                <h3>Look-alikes</h3>
                <ul className="lookalikes">
                  {s.lookAlikes.map((l) => (
                    <li key={l.name}>
                      {l.serviceId ? (
                        <button className="link" onClick={() => select(l.serviceId!)}>{l.name}</button>
                      ) : (
                        <b>{l.name}</b>
                      )}
                      <span> — <T skip={s.short}>{l.diff}</T></span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {s.numbers && s.numbers.length > 0 && (
              <section>
                <h3>Key numbers</h3>
                <table className="numbers">
                  <tbody>
                    {s.numbers.map((n) => (
                      <tr key={n.label}><td><T skip={s.short}>{n.label}</T></td><td><T skip={s.short}>{n.value}</T></td></tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}

            {s.tips && s.tips.length > 0 && (
              <section>
                <h3>Exam tips</h3>
                <ul className="tips">
                  {s.tips.map((t) => <li key={t}><T skip={s.short}>{t}</T></li>)}
                </ul>
              </section>
            )}

            {s.diagrams && s.diagrams.length > 0 && (
              <section>
                <h3>Design diagrams</h3>
                <div className="thumbs">
                  {s.diagrams.map((id) => {
                    const d = DIAGRAM_BY_ID.get(id);
                    if (!d) return null;
                    return (
                      <button key={id} className="thumb" onClick={() => onOpenDiagram(id)} title="Open in a new tab">
                        <div className="thumb-canvas"><DiagramCanvas diagram={d} interactive={false} /></div>
                        <div className="thumb-title">{d.title}<span className="thumb-open">open in tab ↗</span></div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
        </>
      </div>
    </aside>
  );
}
