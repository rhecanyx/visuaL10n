import React from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <main>
      <img src="/visual10n.png" alt="VisuaL10n" />
      <h1>VisuaL10n</h1>
      <p>Every language. One workspace.</p>
      <p className="status">Development foundation · Features planned</p>
    </main>
  </React.StrictMode>,
);
