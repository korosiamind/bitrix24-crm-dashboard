import { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const COLORS = [
  '#2563eb', '#0ea5e9', '#7c3aed', '#059669', '#d97706',
  '#dc2626', '#db2777', '#0891b2', '#65a30d', '#9333ea',
];

function buildData(leads) {
  const counts = {};
  for (const lead of leads) {
    const src = lead.source || '—';
    counts[src] = (counts[src] || 0) + 1;
  }
  return Object.entries(counts)
    .sort(([, a], [, b]) => b - a)
    .map(([name, value]) => ({ name, value }));
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0].payload;
  return (
    <div style={{
      background: '#fff', border: '1px solid #bfdbfe', borderRadius: 8,
      padding: '5px 10px', fontSize: 12,
    }}>
      <div style={{ color: '#1d4ed8', fontWeight: 600 }}>{name}</div>
      <div style={{ color: '#334155' }}>Лидов: <strong>{value}</strong></div>
    </div>
  );
}

export default function LeadsChart({ leads }) {
  const data = useMemo(() => buildData(leads), [leads]);
  const total = leads.length;

  if (!data.length) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8', fontSize: 13 }}>
        Нет данных
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 8 }}>
      <div style={{ height: 140, flexShrink: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={38} outerRadius={60} paddingAngle={2} dataKey="value">
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px 12px', alignContent: 'start' }}>
        {data.map((entry, i) => (
          <div key={entry.name} style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: COLORS[i % COLORS.length], flexShrink: 0 }} />
            <span style={{ fontSize: 11, color: '#334155', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={entry.name}>
              {entry.name}
            </span>
            <span style={{ fontSize: 11, color: '#64748b', flexShrink: 0, marginLeft: 2 }}>
              {total ? `${Math.round(entry.value / total * 100)}%` : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
