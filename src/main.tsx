import { languages, label, tr } from './locales'
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import './module.css';
import { Studio } from './Studio';

type Section = 'Projects' | 'Overview' | 'Translations' | 'Issues' | 'Source Scan' | 'AI Translate' | 'Memory' | 'Glossary' | 'Compare' | 'History' | 'Git' | 'Reports' | 'Settings';

const sections: { label: Section; icon: string; group: string }[] = [
  { label: 'Projects', icon: '▱', group: 'WORKSPACE' },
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

function App() {
  const [language,setLanguage]=useState(localStorage.getItem('navigation') || 'en')
  const [section, setSection] = useState<Section>('Projects');
  const [light, setLight] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  React.useEffect(()=>{document.documentElement.lang=language},[language])
  function navigate(next: Section) {
    setSection(next);
    setMenuOpen(false);
  }

  return (
    <div className={`app ${light ? 'light' : ''}`}>
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand"><div className="brand-mark" aria-hidden="true">V<span>L</span></div><div><strong>Visua<span>L10n</span></strong><small>LOCALIZATION STUDIO</small></div></div>
        <nav aria-label={tr('Main navigation')}>
          {['WORKSPACE', 'TOOLS', 'OTHER'].map(group => <div className="nav-group" key={group}><div className="nav-heading">{group}</div>{sections.filter(item => item.group === group).map(item => <button type="button" key={item.label} className={`nav-item ${section === item.label ? 'active' : ''}`} onClick={() => navigate(item.label)} aria-current={section === item.label ? 'page' : undefined}><span className="nav-icon" aria-hidden="true">{item.icon}</span><span>{label(language,item.label)}</span></button>)}</div>)}
        </nav>
        <div className="sidebar-bottom"><div className="sidebar-note"><span className="pulse" /> In development <small>{tr('Unverified development build')}</small></div><div className="sidebar-version">RHECANYX OPEN SOURCE <span>v0.0.0</span></div></div>
      </aside>
      {menuOpen && <button className="backdrop" aria-label={tr('Close menu')} onClick={() => setMenuOpen(false)} />}
      <div className="main-area">
        <header className="topbar"><button className="menu-toggle" aria-label={tr('Open menu')} onClick={() => setMenuOpen(true)}>☰</button><div className="breadcrumb">{tr('Workspace')} <span>/</span> <strong>{label(language,section)}</strong></div><div className="topbar-right"><select name="navigation" aria-label={tr('Navigation language')} value={language} onChange={e=>{
          setLanguage(e.target.value)
          localStorage.setItem('navigation',e.target.value)
        }}>{Object.keys(languages).map(x=><option key={x} value={x}>{x.toUpperCase()}</option>)}</select><span className="preview-label"><span className="pulse" /> PREVIEW</span><button type="button" className="theme-button" aria-label={light ? 'Switch to dark theme' : 'Switch to light theme'} onClick={() => setLight(!light)}>{light ? '☾' : '☼'}</button><div className="avatar" title="Rhecanyx">R</div></div></header>
        <Studio page={section} go={navigate} light={light} theme={()=>setLight(!light)} />
        <footer className="statusbar"><div>{tr('Session drafts · Export before closing')}</div><div>VisuaL10n</div></footer>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
