import { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList,
} from 'recharts';
import StatCard from './StatCard';
import ChartsPanel from './ChartsPanel';

// ── Chart helpers ──────────────────────────────────────────────────────────

function buildChartData(items, period) {
  if (!items.length) return [];
  const buckets = {};
  for (const item of items) {
    if (!item.dateRaw) continue;
    let key;
    if (period === 'day') {
      key = item.dateRaw;
    } else if (period === 'week') {
      const d = new Date(item.dateRaw + 'T00:00:00');
      if (isNaN(d.getTime())) continue;
      const dow = d.getDay();
      const diff = dow === 0 ? -6 : 1 - dow;
      const mon = new Date(d);
      mon.setDate(d.getDate() + diff);
      key = mon.toISOString().slice(0, 10);
    } else {
      key = item.dateRaw.slice(0, 7); // YYYY-MM
    }
    buckets[key] = (buckets[key] || 0) + 1;
  }
  return Object.entries(buckets)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, count]) => {
      // month → MM.YY, day/week → DD.MM
      const label = period === 'month'
        ? key.slice(5) + '.' + key.slice(2, 4)
        : key.slice(8) + '.' + key.slice(5, 7);
      return { key, label, count };
    });
}

function DynamicsChart({ items, period }) {
  const data = useMemo(() => buildChartData(items, period), [items, period]);
  if (!data.length) {
    return <div style={{ color: 'var(--text-dim)', fontSize: 12, padding: '20px 0' }}>Нет данных</div>;
  }
  return (
    <ResponsiveContainer width="100%" height={140}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94a3b8' }} />
        <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} allowDecimals={false} />
        <Tooltip
          formatter={(v) => [v, 'Записей']}
          contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #bfdbfe', padding: '4px 10px' }}
        />
        <Bar dataKey="count" fill="#6366f1" radius={[3, 3, 0, 0]} maxBarSize={36} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function SpecialistChart({ items }) {
  const data = useMemo(() => {
    const counts = {};
    for (const item of items) {
      if (item.specialist && item.specialist !== '—') {
        counts[item.specialist] = (counts[item.specialist] || 0) + 1;
      }
    }
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [items]);

  if (!data.length) {
    return <div style={{ color: 'var(--text-dim)', fontSize: 12, padding: '20px 0' }}>Нет данных</div>;
  }

  const height = Math.max(80, data.length * 30 + 20);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart layout="vertical" data={data} margin={{ top: 2, right: 36, left: 0, bottom: 2 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 10, fill: '#94a3b8' }} allowDecimals={false} />
        <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 10, fill: '#334155' }} />
        <Tooltip
          formatter={(v) => [v, 'Записей']}
          contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #bfdbfe', padding: '4px 10px' }}
        />
        <Bar dataKey="count" fill="#818cf8" radius={[0, 3, 3, 0]} maxBarSize={18}>
          <LabelList dataKey="count" position="right" style={{ fontSize: 10, fill: '#64748b' }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ── Constants ──────────────────────────────────────────────────────────────

const PERIODS = [
  { value: 'day',   label: 'По дням' },
  { value: 'week',  label: 'По неделям' },
  { value: 'month', label: 'По месяцам' },
];

// ── Main component ─────────────────────────────────────────────────────────

export default function DiaryTable({ items }) {
  const [contact,    setContact]    = useState('');
  const [specialist, setSpecialist] = useState('');
  const [dateFrom,   setDateFrom]   = useState('');
  const [dateTo,     setDateTo]     = useState('');
  const [period,     setPeriod]     = useState('day');
  const [expanded,   setExpanded]   = useState(new Set());
  const [viewMode,   setViewMode]   = useState('contact'); // 'contact' | 'date'

  const contactOptions = useMemo(
    () => [...new Set(items.map(i => i.contact).filter(Boolean))].sort(),
    [items],
  );
  const specialistOptions = useMemo(
    () => [...new Set(items.map(i => i.specialist).filter(s => s && s !== '—'))].sort(),
    [items],
  );

  const filtered = useMemo(() => items.filter(i => {
    if (contact    && i.contact    !== contact)    return false;
    if (specialist && i.specialist !== specialist) return false;
    if (dateFrom   && i.dateRaw    <  dateFrom)    return false;
    if (dateTo     && i.dateRaw    >  dateTo)      return false;
    return true;
  }), [items, contact, specialist, dateFrom, dateTo]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const item of filtered) {
      const key = item.contactId ?? item.contact;
      if (!map.has(key)) {
        map.set(key, { contact: item.contact, contactId: key, specialist: item.specialist, entries: [] });
      }
      map.get(key).entries.push(item);
    }
    for (const g of map.values()) {
      g.entries.sort((a, b) => (b.dateRaw ?? '') > (a.dateRaw ?? '') ? 1 : -1);
    }
    return [...map.values()].sort((a, b) => b.entries.length - a.entries.length);
  }, [filtered]);

  const sortedByDate = useMemo(
    () => [...filtered].sort((a, b) => (b.dateRaw ?? '') > (a.dateRaw ?? '') ? 1 : -1),
    [filtered],
  );

  function toggle(key) {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }

  function reset() { setContact(''); setSpecialist(''); setDateFrom(''); setDateTo(''); }
  const hasFilters = contact || specialist || dateFrom || dateTo;

  return (
    <>
      <ChartsPanel title="Аналитика">
        <div className="diary-analytics-row">
          <div className="diary-analytics-stat">
            <StatCard
              title="Всего записей"
              value={filtered.length}
              sub={`Контактов: ${grouped.length}`}
              color="#6366f1"
            />
          </div>
          <div className="diary-analytics-chart">
            <div className="diary-chart-header">
              <span className="diary-chart-label">Динамика добавления записей</span>
              <div className="tab-group">
                {PERIODS.map(p => (
                  <button
                    key={p.value}
                    className={`tab-btn${period === p.value ? ' active' : ''}`}
                    onClick={() => setPeriod(p.value)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <DynamicsChart items={filtered} period={period} />
          </div>
          <div className="diary-analytics-specialists">
            <span className="diary-chart-label">По специалистам</span>
            <SpecialistChart items={filtered} />
          </div>
        </div>
      </ChartsPanel>

      <section className="section">
        <div className="filter-bar">
          <div className="filter-bar-left">
            <div className="tab-group">
              <button
                className={`tab-btn${viewMode === 'contact' ? ' active' : ''}`}
                onClick={() => setViewMode('contact')}
              >По контактам</button>
              <button
                className={`tab-btn${viewMode === 'date' ? ' active' : ''}`}
                onClick={() => setViewMode('date')}
              >По дате</button>
            </div>
          </div>
          <div className="filter-bar-right">
            <div className="filter-group">
              <span className="filter-label">Контакт:</span>
              <select className="filter-select" value={contact} onChange={e => setContact(e.target.value)}>
                <option value="">Все</option>
                {contactOptions.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="filter-group">
              <span className="filter-label">Специалист:</span>
              <select className="filter-select" value={specialist} onChange={e => setSpecialist(e.target.value)}>
                <option value="">Все</option>
                {specialistOptions.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="filter-group">
              <span className="filter-label">с</span>
              <input type="date" className="filter-input" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
            </div>
            <div className="filter-group">
              <span className="filter-label">по</span>
              <input type="date" className="filter-input" value={dateTo} onChange={e => setDateTo(e.target.value)} />
            </div>
            {hasFilters && <button className="filter-reset" onClick={reset}>Сбросить</button>}
          </div>
        </div>

        {!filtered.length ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            Нет записей
          </div>
        ) : viewMode === 'date' ? (
          <DateView items={sortedByDate} />
        ) : (
          <ContactView grouped={grouped} total={filtered.length} expanded={expanded} toggle={toggle} />
        )}
      </section>
    </>
  );
}

// ── Sub-views ──────────────────────────────────────────────────────────────

function ContactView({ grouped, total, expanded, toggle }) {
  return (
    <div className="table-card">
      <div className="table-title">
        Дневник ведения случая
        <span className="badge">{grouped.length}</span>
        <span style={{ fontWeight: 400, color: 'var(--text-dim)', marginLeft: 4 }}>
          контактов, {total} записей
        </span>
      </div>
      <div className="table-scroll">
        <table className="table diary-table">
          <thead>
            <tr>
              <th style={{ width: '38%' }}>Контакт</th>
              <th style={{ width: '14%' }}>Записей</th>
              <th>Специалист</th>
            </tr>
          </thead>
          <tbody>
            {grouped.map(group => (
              <GroupRows
                key={group.contactId}
                group={group}
                isOpen={expanded.has(group.contactId)}
                onToggle={() => toggle(group.contactId)}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DateView({ items }) {
  return (
    <div className="table-card">
      <div className="table-title">
        Записи по дате
        <span className="badge">{items.length}</span>
      </div>
      <div className="table-scroll">
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: '90px' }}>Дата</th>
              <th>Контакт</th>
              <th>Услуга</th>
              <th>Другая услуга</th>
              <th>Результат</th>
              <th>Специалист</th>
            </tr>
          </thead>
          <tbody>
            {items.map(entry => (
              <tr key={entry.id}>
                <td className="muted" style={{ whiteSpace: 'nowrap' }}>{entry.date}</td>
                <td>{entry.contact}</td>
                <td>
                  {entry.service && entry.service !== '—'
                    ? <span className="diary-tag">{entry.service}</span>
                    : <span className="muted">—</span>}
                </td>
                <td>
                  {entry.otherService
                    ? <span className="diary-tag diary-tag--other">{entry.otherService}</span>
                    : <span className="muted">—</span>}
                </td>
                <td>{entry.result}</td>
                <td>{entry.specialist}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function isFamilyChecked(val) {
  if (!val) return false;
  const s = String(val).trim().toUpperCase();
  return s === 'Y' || s === '1' || s === 'TRUE' || s === 'ДА' || s === 'YES';
}

function GroupRows({ group, isOpen, onToggle }) {
  return (
    <>
      <tr className={`diary-group-row${isOpen ? ' open' : ''}`} onClick={onToggle}>
        <td>
          <div className="diary-expand-cell">
            <span className={`diary-chevron${isOpen ? ' open' : ''}`}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </span>
            <span className="diary-contact-name">{group.contact}</span>
          </div>
        </td>
        <td><span className="badge">{group.entries.length}</span></td>
        <td>{group.specialist}</td>
      </tr>

      {isOpen && group.entries.map((entry, i) => (
        <tr key={`${group.contactId}-e-${i}`} className="diary-entry-row">
          <td colSpan={3}>
            <div className="diary-entry-body">
              <span className="diary-entry-date">{entry.date}</span>
              {entry.result && entry.result !== '—' && (
                <span className="diary-entry-result">{entry.result}</span>
              )}
              <div className="diary-entry-tags">
                {entry.service && entry.service !== '—' && (
                  <span className="diary-tag">{entry.service}</span>
                )}
                {entry.otherService && (
                  <span className="diary-tag diary-tag--other">{entry.otherService}</span>
                )}
                {isFamilyChecked(entry.forFamily) && (
                  <span className="diary-tag diary-tag--family">Для всей семьи</span>
                )}
              </div>
            </div>
          </td>
        </tr>
      ))}
    </>
  );
}
