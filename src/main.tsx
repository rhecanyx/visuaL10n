import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import './module.css';
import { ModuleView, type ModuleName } from './ModuleView';

type Section = 'Overview' | 'Translations' | 'Issues' | 'Source Scan' | 'AI Translate' | 'Memory' | 'Glossary' | 'Compare' | 'History' | 'Git' | 'Reports' | 'Settings';

const sections: { label: Section; icon: string; group: string }[] = [
  { label: 'Overview', icon: '◫', group: 'WORKSPACE' },
  { label: 'Translations', icon: '▦', group: 'WORKSPACE' },
  { label: 'Issues', icon: '◇', group: 'WORKSPACE' },
  { label: 'Source Scan', icon: '⌕', group: 'WORKSPACE' },
  { label: 'AI Translate', icon: '✦', group: 'TOOLS' },
  { label: 'Memory', icon: '▤', group: 'TOOLS' },
  { label: 'Glossary', icon: '≡', group: 'TOOLS' },
  { label: 'Compare', icon: '◧', group: 'TOOLS' },
  { label: 'History', icon: '◷', group: 'TOOLS' },
  { label: 'Git', icon: '⑂', group: 'TOOLS' },
  { label: 'Reports', icon: '▥', group: 'TOOLS' },
  { label: 'Settings', icon: '⚙', group: 'OTHER' },
];

const moduleCards = [
  { icon: '▦', name: 'Translation matrix', description: 'Review every language and key in one visual workspace.' },
  { icon: '◇', name: 'Quality checks', description: 'Find missing strings, broken placeholders, and inconsistencies.' },
  { icon: '⌕', name: 'Source scan', description: 'Trace translation keys back to their usage in source code.' },
  { icon: '✦', name: 'AI suggestions', description: 'Generate optional suggestions and review them before applying.' },
];

function App() {
  const [section, setSection] = useState<Section>('Overview');
  const [light, setLight] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  function navigate(next: Section) {
    setSection(next);
    setMenuOpen(false);
  }

  return (
    <div className={`app ${light ? 'light' : ''}`}>
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand"><div className="brand-mark" aria-hidden="true">V<span>L</span></div><div><strong>Visua<span>L10n</span></strong><small>LOCALIZATION STUDIO</small></div></div>
        <div className="workspace-card"><span className="workspace-glyph">⌘</span><div><strong>No workspace open</strong><small>Project setup is planned</small></div><span className="workspace-chevron">⌄</span></div>
        <nav aria-label="Main navigation">
          {['WORKSPACE', 'TOOLS', 'OTHER'].map(group => <div className="nav-group" key={group}><div className="nav-heading">{group}</div>{sections.filter(item => item.group === group).map(item => <button type="button" key={item.label} className={`nav-item ${section === item.label ? 'active' : ''}`} onClick={() => navigate(item.label)} aria-current={section === item.label ? 'page' : undefined}><span className="nav-icon" aria-hidden="true">{item.icon}</span><span>{item.label}</span>{item.label !== 'Overview' && <span className="nav-dot" aria-label="Planned" />}</button>)}</div>)}
        </nav>
        <div className="sidebar-bottom"><div className="sidebar-note"><span className="pulse" /> In development <small>Product features are planned</small></div><div className="sidebar-version">RHECANYX OPEN SOURCE <span>v0.0.0</span></div></div>
      </aside>
      {menuOpen && <button className="backdrop" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
      <div className="main-area">
        <header className="topbar"><button className="menu-toggle" aria-label="Open menu" onClick={() => setMenuOpen(true)}>☰</button><div className="breadcrumb">Workspace <span>/</span> <strong>{section}</strong></div><div className="topbar-right"><span className="preview-label"><span className="pulse" /> PREVIEW</span><button type="button" className="theme-button" aria-label={light ? 'Switch to dark theme' : 'Switch to light theme'} onClick={() => setLight(!light)}>{light ? '☾' : '☼'}</button><div className="avatar" title="Rhecanyx">R</div></div></header>
        {section === 'Overview' ? <div className="content overview"><div className="eyebrow"><span className="eyebrow-line" /> YOUR WORKSPACE</div><div className="hero"><div className="hero-text"><div className="hero-kicker">VISUAL LOCALIZATION, REIMAGINED</div><h1>Every language.<br /><em>One workspace.</em></h1><p>A focused home for your localization workflow. Explore the interface while the project tools are being built.</p><div className="hero-actions"><span className="coming-soon">PROJECT OPENING · COMING SOON</span><span className="hero-phase">PHASE 0 / FOUNDATION</span></div></div><div className="hero-art" aria-hidden="true"><div className="art-grid"/><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-symbol">V<span>L</span></div><div className="art-caption">VISUAL  /  LOCALIZATION</div></div></div><div className="section-head"><div><span className="section-kicker">THE STUDIO</span><h2>Tools for every translation task</h2><p>These modules are on the roadmap. Their controls and data will appear as development progresses.</p></div><span className="planned-count">4 MODULES PLANNED</span></div><div className="module-grid">{moduleCards.map(card => <div className="module-card" key={card.name}><div className="module-top"><span className="module-icon">{card.icon}</span><span className="planned-tag">PLANNED</span></div><h3>{card.name}</h3><p>{card.description}</p><span className="card-arrow" aria-hidden="true">↗</span></div>)}</div><div className="principles"><span>LOCAL FIRST</span><i/><span>OPEN SOURCE</span><i/><span>BUILT FOR DEVELOPERS</span></div></div> : <ModuleView name={section as ModuleName} />}
        <footer className="statusbar"><div><span className="status-light" /> No project open <span className="status-separator">·</span> No scan data</div><div>VisuaL10n <span className="status-separator">·</span> Development preview</div></footer>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
