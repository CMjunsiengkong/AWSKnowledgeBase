import { useCallback, useEffect, useState } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { DIAGRAM_BY_ID, SERVICE_BY_ID, dataProblems } from './data';
import { MapView } from './components/MapView';
import { SidePanel } from './components/SidePanel';
import { DiagramCanvas } from './components/DiagramCanvas';
import { SelectContext } from './components/SelectContext';
import { Search } from './components/Search';
import { GlossaryPage, ComparePage } from './components/Pages';
import { T, TermTip } from './components/Term';

const MAP = 'map';
const GLOSSARY_TAB = 'glossary';
const COMPARE_TAB = 'compare';
const FIXED = [
  { id: MAP, label: 'Map' },
  { id: GLOSSARY_TAB, label: 'Glossary' },
  { id: COMPARE_TAB, label: 'Look-alikes' },
];
const problems = dataProblems();
// For scripts/diagram-shots.mjs.
(window as unknown as { __DIAGRAM_IDS__: string[] }).__DIAGRAM_IDS__ = [...DIAGRAM_BY_ID.keys()];

export function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tabs, setTabs] = useState<string[]>([]); // open diagram ids
  const [active, setActive] = useState<string>(MAP);
  const [focusVariant, setFocusVariant] = useState<string | undefined>();
  const [glossQuery, setGlossQuery] = useState('');

  // Open a service panel on the map; optionally highlight one variant row.
  const select = useCallback((id: string | null, variant?: string) => {
    setSelectedId(id);
    setFocusVariant(variant);
    if (id) setActive(MAP);
  }, []);

  const openDiagram = useCallback((id: string) => {
    setTabs((t) => (t.includes(id) ? t : [...t, id]));
    setActive(id);
  }, []);

  const closeTab = (id: string) => {
    const i = tabs.indexOf(id);
    const next = tabs.filter((x) => x !== id);
    setTabs(next);
    if (active === id) setActive(next[Math.max(0, i - 1)] ?? MAP);
  };

  // "#d=<diagram id>" in the address opens that diagram (used by scripts/diagram-shots.mjs).
  useEffect(() => {
    const id = new URLSearchParams(window.location.hash.slice(1)).get('d');
    if (id && DIAGRAM_BY_ID.has(id)) openDiagram(id);
  }, [openDiagram]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && active === MAP) setSelectedId(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  const diagram = DIAGRAM_BY_ID.get(active);

  return (
    <SelectContext.Provider value={select}>
      <div className="app">
        <header className="topbar">
          <div className="brand">AWS Revision Map <span className="brand-sub">SAA-C03</span></div>
          <nav className="tabs" role="tablist">
            {FIXED.map((f) => (
              <button key={f.id} role="tab" aria-selected={active === f.id} className={`tab${active === f.id ? ' is-active' : ''}`} onClick={() => setActive(f.id)}>
                {f.label}
              </button>
            ))}
            {tabs.length > 0 && <span className="tab-sep" />}
            {tabs.map((id) => {
              const d = DIAGRAM_BY_ID.get(id);
              const svc = d ? SERVICE_BY_ID.get(d.serviceId) : undefined;
              return (
                <span key={id} role="tab" aria-selected={active === id} className={`tab${active === id ? ' is-active' : ''}`}>
                  <button className="tab-main" onClick={() => setActive(id)} title={d?.title}>
                    <span className="tab-svc">{svc?.short ?? svc?.name.replace(/^(Amazon|AWS) /, '')}</span> {d?.title}
                  </button>
                  <button className="tab-x" onClick={() => closeTab(id)} aria-label="Close tab">×</button>
                </span>
              );
            })}
          </nav>
          <Search
            onPick={(id, variant) => select(id, variant)}
            onTerm={(term) => { setGlossQuery(term); setActive(GLOSSARY_TAB); }}
          />
        </header>

        {problems.length > 0 && (
          <div className="problems">Data problems: {problems.join(' · ')}</div>
        )}

        <main className="stage">
          <div className={`map-layer${active === MAP ? '' : ' is-hidden'}`}>
            <div className="map-canvas">
              <ReactFlowProvider>
                <MapView selectedId={selectedId} />
              </ReactFlowProvider>
              {!selectedId && <div className="hint">Click a service card, or a box header (Region, VPC, AZ, Edge), to open its panel. Press / to search.</div>}
            </div>
            {selectedId && <SidePanel key={selectedId} serviceId={selectedId} focusVariant={focusVariant} onOpenDiagram={openDiagram} />}
          </div>

          {active === GLOSSARY_TAB && <div className="page-layer"><GlossaryPage query={glossQuery} setQuery={setGlossQuery} /></div>}
          {active === COMPARE_TAB && <div className="page-layer"><ComparePage /></div>}

          {diagram && (
            <div className="diagram-layer">
              <div className="diagram-head">
                <h2>{diagram.title}</h2>
                <p><T>{diagram.caption}</T></p>
                <button className="link" onClick={() => select(diagram.serviceId)}>
                  ← back to {SERVICE_BY_ID.get(diagram.serviceId)?.short ?? SERVICE_BY_ID.get(diagram.serviceId)?.name.replace(/^(Amazon|AWS) /, '')} on the map
                </button>
              </div>
              <div className="diagram-canvas">
                <ReactFlowProvider key={diagram.id}>
                  <DiagramCanvas diagram={diagram} interactive />
                </ReactFlowProvider>
              </div>
            </div>
          )}
        </main>
        <TermTip />
      </div>
    </SelectContext.Provider>
  );
}
