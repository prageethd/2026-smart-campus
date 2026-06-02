import React, { useState, useMemo } from 'react';
import { CalendarX2 } from 'lucide-react';

// Sri Lanka Poya days 2025–2026
const POYA_DAYS = new Set([
  '2025-01-13','2025-02-12','2025-03-13','2025-04-12','2025-05-12',
  '2025-06-11','2025-07-10','2025-08-09','2025-09-07','2025-10-06',
  '2025-11-05','2025-12-04',
  '2026-01-03','2026-02-01','2026-03-03','2026-04-01','2026-05-01',
  '2026-05-31','2026-06-29','2026-07-29','2026-08-27','2026-09-26',
  '2026-10-25','2026-11-24','2026-12-23',
]);

const pad = (n) => String(n).padStart(2, '0');
const toKey = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const fmt12 = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  return `${((h % 12) || 12).toString().padStart(2,'0')}:${pad(m)} ${h >= 12 ? 'PM' : 'AM'}`;
};
const fmtDate = (key) =>
  new Date(key + 'T00:00:00').toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric', year:'numeric' });

const DAY_HEADERS = ['Su','Mo','Tu','We','Th','Fr','Sa'];

export default function BlockedDatesCalendar({ blockedEntries = [], onChange }) {
  const today = new Date(); today.setHours(0,0,0,0);

  const [open, setOpen]             = useState(false);
  const [viewYear, setViewYear]     = useState(today.getFullYear());
  const [viewMonth, setViewMonth]   = useState(today.getMonth());
  const [selDate, setSelDate]       = useState(null);
  const [blockFrom, setBlockFrom]   = useState('');
  const [blockUntil, setBlockUntil] = useState('');

  const blockedKeys = useMemo(() => new Set(blockedEntries.map(e => e.date)), [blockedEntries]);

  const cells = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1).getDay();
    const days  = new Date(viewYear, viewMonth + 1, 0).getDate();
    const grid  = [];
    for (let i = 0; i < first; i++) grid.push(null);
    for (let d = 1; d <= days; d++) grid.push(d);
    return grid;
  }, [viewYear, viewMonth]);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
  };

  const handleDayClick = (d) => {
    const key  = toKey(viewYear, viewMonth, d);
    const date = new Date(viewYear, viewMonth, d);
    if (date < today || POYA_DAYS.has(key) || blockedKeys.has(key)) return;
    setSelDate(prev => prev === key ? null : key);
    setBlockFrom(''); setBlockUntil('');
  };

  const canBlock = selDate && blockFrom && blockUntil && blockUntil > blockFrom;

  const handleAddBlock = () => {
    if (!canBlock) return;
    onChange([...blockedEntries, { date: selDate, from: blockFrom, until: blockUntil }]);
    setSelDate(null); setBlockFrom(''); setBlockUntil('');
  };

  const handleRemove = (idx) => onChange(blockedEntries.filter((_, i) => i !== idx));

  const monthName = new Date(viewYear, viewMonth).toLocaleString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="bdc-wrapper">

      {/* Toggle row */}
      <div className="bdc-header-row">
        <span className="bdc-header-label">Block specific dates <span className="bdc-optional">(optional)</span></span>
        <button type="button" className="bdc-pick-btn" onClick={() => { setOpen(o => !o); setSelDate(null); }}>
          <CalendarX2 size={15} strokeWidth={2} /> {open ? 'Close' : 'Block a date'}
        </button>
      </div>

      {/* Confirmed blocked tags — always visible */}
      {blockedEntries.length > 0 && (
        <div className="bdc-tags">
          {blockedEntries.map((e, i) => (
            <span key={i} className="bdc-tag">
              {fmtDate(e.date)} · {fmt12(e.from)} – {fmt12(e.until)}
              <button type="button" className="bdc-tag-remove" onClick={() => handleRemove(i)}>×</button>
            </span>
          ))}
        </div>
      )}

      {/* Inline calendar — only when open */}
      {open && (
        <div className="bdc-calendar">

          {/* Month nav */}
          <div className="bdc-month-nav">
            <button type="button" className="bdc-nav-btn" onClick={prevMonth}>‹</button>
            <span className="bdc-month-label">{monthName}</span>
            <button type="button" className="bdc-nav-btn" onClick={nextMonth}>›</button>
          </div>

          {/* Grid */}
          <div className="bdc-grid">
            {DAY_HEADERS.map(d => <div key={d} className="bdc-day-hdr">{d}</div>)}
            {cells.map((d, i) => {
              if (!d) return <div key={`e${i}`} />;
              const key  = toKey(viewYear, viewMonth, d);
              const date = new Date(viewYear, viewMonth, d);
              const past    = date < today;
              const isPoya  = POYA_DAYS.has(key);
              const blocked = blockedKeys.has(key);
              const sel     = selDate === key;
              let cls = 'bdc-day';
              if (past)         cls += ' bdc-past';
              else if (sel)     cls += ' bdc-sel';
              else if (isPoya)  cls += ' bdc-poya';
              else if (blocked) cls += ' bdc-blocked';
              else              cls += ' bdc-avail';
              return (
                <div key={key} className={cls}
                  onClick={() => !past && !isPoya && !blocked && handleDayClick(d)}>
                  {d}
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="bdc-legend">
            <span className="bdc-legend-dot bdc-poya-dot" /> Poya — auto blocked
            <span style={{ marginLeft: 12 }} className="bdc-legend-dot" style={{ background:'#ef4444', marginLeft:12 }} /> Manually blocked
          </div>

          {/* Inline time panel — appears only when a date is selected */}
          {selDate && (
            <div className="bdc-time-panel">
              <p className="bdc-time-hint">
                <strong>{fmtDate(selDate)}</strong> — pick a time range to block
              </p>
              <div className="bdc-time-row">
                <div className="bdc-time-field">
                  <label>Block from</label>
                  <input type="time" className="ar-input"
                    value={blockFrom} onChange={e => setBlockFrom(e.target.value)} />
                </div>
                <div className="bdc-time-field">
                  <label>Block until</label>
                  <input type="time" className="ar-input"
                    value={blockUntil} onChange={e => setBlockUntil(e.target.value)} />
                </div>
                <button type="button" className="bdc-add-btn"
                  disabled={!canBlock} onClick={handleAddBlock}>
                  + Block
                </button>
              </div>
            </div>
          )}

          {!selDate && (
            <p className="bdc-select-hint">Click an available date to set a blocked time range</p>
          )}
        </div>
      )}
    </div>
  );
}
