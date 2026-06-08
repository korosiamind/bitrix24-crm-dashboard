import { useState } from 'react';

export default function ChartsPanel({ children, title = 'Аналитика' }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="section">
      <div className="section-header" onClick={() => setOpen(o => !o)}>
        <div className="section-header-left">
          <span className="section-header-title">{title}</span>
        </div>
        <button className={`collapse-btn${open ? ' open' : ''}`} aria-label={open ? 'Свернуть' : 'Развернуть'}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M2 5l5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
      {open && <div className="charts-panel-body">{children}</div>}
    </section>
  );
}
