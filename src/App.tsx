import { currentLanguage, label, tr } from './locales'
import React, { useState } from 'react';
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

export function App() {
  const [language,setLanguage]=useState(currentLanguage)
  const [section, setSection] = useState<Section>('Projects');
  const [light, setLight] = useState(()=>localStorage.getItem('theme')==='light');
  const [menuOpen, setMenuOpen] = useState(false);

  React.useEffect(()=>{document.documentElement.lang=language},[language])
  React.useEffect(()=>{localStorage.setItem('theme',light?'light':'dark')},[light])
  React.useEffect(()=>{
    if(!menuOpen)return
    const close=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){
        setMenuOpen(false)
        document.querySelector<HTMLButtonElement>('.menu-toggle')?.focus()
      }
    }
    document.querySelector<HTMLButtonElement>('nav [aria-current]')?.focus()
    document.addEventListener('keydown',close)
    return ()=>document.removeEventListener('keydown',close)
  },[menuOpen])
  function navigate(next: Section) {
    setSection(next);
    setMenuOpen(false);
  }

  return (
    <div className={`app ${light ? 'light' : ''}`}>
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand"><img src="/icon.png" alt="" width="42" height="42"/><strong>Visua<span>L10n</span></strong></div>
        <nav aria-label={tr('Main navigation')}>
          {['WORKSPACE', 'TOOLS', 'OTHER'].map(group => <div className="nav-group" key={group}><div className="nav-heading">{tr(group)}</div>{sections.filter(item => item.group === group).map(item => <button type="button" key={item.label} className={`nav-item ${section === item.label ? 'active' : ''}`} onClick={() => navigate(item.label)} aria-current={section === item.label ? 'page' : undefined}><span className="nav-icon" aria-hidden="true">{item.icon}</span><span>{label(language,item.label)}</span></button>)}</div>)}
        </nav>
      </aside>
      {menuOpen && <button className="backdrop" aria-label={tr('Close menu')} onClick={() => setMenuOpen(false)} />}
      <div className="main-area">
        <header className="topbar"><button className="menu-toggle" aria-expanded={menuOpen} aria-label={tr('Open menu')} onClick={() => setMenuOpen(true)}>☰</button><div className="breadcrumb">{tr('Workspace')} <span>/</span> <strong>{label(language,section)}</strong></div></header>
        <Studio page={section} go={navigate} light={light} setLight={setLight} language={language} setLanguage={value=>{localStorage.setItem("navigation",value);setLanguage(value)}} />
        <footer className="statusbar"><div>{tr('Session drafts · Export before closing')}</div><div>VisuaL10n</div></footer>
      </div>
    </div>
  );
}
