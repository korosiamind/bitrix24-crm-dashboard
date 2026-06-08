import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const MONTHS_RU = ['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'];

function getMondayKey(dateStr) {
  const d = new Date(dateStr);
  const day = d.getDay();
  d.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
  return d.toISOString().slice(0, 10);
}

function buildData(leads, groupBy) {
  const counts = {};
  for (const lead of leads) {
    if (!lead.dateRaw) continue;
    const key = groupBy === 'week'  ? getMondayKey(lead.dateRaw)
              : groupBy === 'month' ? lead.dateRaw.slice(0, 7)
              : lead.dateRaw;
    counts[key] = (counts[key] || 0) + 1;
  }
  return Object.entries(counts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, count]) => {
      let label;
      if (groupBy === 'month') {
        const [y, m] = key.split('-');
        label = `${MONTHS_RU[Number(m) - 1]} ${y}`;
      } else {
        label = key.slice(8) + '.' + key.slice(5, 7);
      }
      return { label, count };
    });
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#fff', border: '1px solid #bfdbfe', borderRadius: 8, padding: '6px 12px', fontSize: 12 }}>
      <div style={{ color: '#1d4ed8', fontWeight: 600, marginBottom: 2 }}>{label}</div>
      <div style={{ color: '#334155' }}>Лидов: <strong>{payload[0].value}</strong></div>
    </div>
  );
}

const GROUPS = [
  { key: 'day',   label: 'День'   },
  { key: 'week',  label: 'Неделя' },
  { key: 'month', label: 'Месяц'  },
];

export default function LeadsDayChart({ leads }) {
  const [groupBy, setGroupBy] = useState('day');
  const data = useMemo(() => buildData(leads, groupBy), [leads, groupBy]);

  if (!data.length) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8', fontSize: 13 }}>
      Нет данных
    </div>
  );

  const angled  = groupBy === 'day' && data.length > 20;
  const interval = data.length > 60 ? Math.ceil(data.length / 20) : data.length > 30 ? 2 : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span className="leads-chart-title" style={{ marginBottom: 0 }}>Лидогенерация по дням</span>
        <div className="tab-group" style={{ padding: '1px 2px' }}>
          {GROUPS.map(g => (
            <button key={g.key} className={`tab-btn${groupBy === g.key ? ' active' : ''}`} onClick={() => setGroupBy(g.key)}>
              {g.label}
            </button>
          ))}
        </div>
      </div>
      <div style={{ flex: 1 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 8, left: -8, bottom: angled ? 36 : 16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }}
              angle={angled ? -45 : 0} textAnchor={angled ? 'end' : 'middle'} interval={interval} />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} allowDecimals={false} width={28} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#dbeafe' }} />
            <Bar dataKey="count" fill="#0ea5e9" radius={[3, 3, 0, 0]} maxBarSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
