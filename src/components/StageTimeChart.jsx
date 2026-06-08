import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList,
} from 'recharts';

function buildData(items, categories) {
  const catMap = {};
  if (categories) {
    for (const c of categories) catMap[c.id] = c.name;
  }

  const now = Date.now();
  const map = {};
  for (const item of items) {
    if (item.isClosed) continue;
    if (!item.createdTs) continue;
    const days = (now - item.createdTs) / 86400000;
    if (days <= 0) continue;
    const stageName = item.stage ?? item.status ?? '—';
    const catName = (categories && item.categoryId !== undefined)
      ? (catMap[item.categoryId] ?? `Воронка ${item.categoryId}`)
      : null;
    const key = catName ? `${item.categoryId}::${stageName}` : stageName;
    if (!map[key]) map[key] = { total: 0, count: 0, stageName, catName };
    map[key].total += days;
    map[key].count += 1;
  }
  return Object.entries(map)
    .map(([, { stageName, catName, total, count }]) => {
      const fullStage = catName ? `${catName} · ${stageName}` : stageName;
      const stage = fullStage.length > 34 ? fullStage.slice(0, 33) + '…' : fullStage;
      return {
        stage,
        fullStage,
        days: Math.round(total / count * 10) / 10,
        count,
      };
    })
    .filter(d => d.days > 0)
    .sort((a, b) => b.days - a.days)
    .slice(0, 12);
}


function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div style={{ background: '#fff', border: '1px solid #bfdbfe', borderRadius: 8, padding: '6px 12px', fontSize: 12 }}>
      <div style={{ color: '#1d4ed8', fontWeight: 600, marginBottom: 3 }}>{d.fullStage}</div>
      <div style={{ color: '#334155' }}>Среднее время: <strong>{d.days} дн.</strong></div>
      <div style={{ color: '#64748b' }}>Записей: {d.count}</div>
    </div>
  );
}

function formatDaysLabel(value) {
  return `${value} дн.`;
}

export default function StageTimeChart({ items, title = 'Среднее время в стадии', categories }) {
  const data = useMemo(() => buildData(items, categories), [items, categories]);

  const height = Math.max(180, data.length * 36 + 40);

  return (
    <div className="table-card">
      <div className="table-title">{title}</div>
      {data.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📊</div>
          Недостаточно данных для отображения
        </div>
      ) : (
        <div style={{ padding: '12px 16px 16px' }}>
          <ResponsiveContainer width="100%" height={height}>
            <BarChart layout="vertical" data={data} margin={{ top: 4, right: 64, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={v => `${v}д`} />
              <YAxis type="category" dataKey="stage" width={210} tick={{ fontSize: 11, fill: '#334155' }} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#dbeafe' }} />
              <Bar dataKey="days" fill="#2563eb" radius={[0, 4, 4, 0]} maxBarSize={22}>
                <LabelList dataKey="days" position="right" formatter={formatDaysLabel}
                  style={{ fontSize: 11, fill: '#64748b' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 11, color: '#64748b' }}>
            <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#2563eb', marginRight: 4 }} />В работе</span>
            <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#16a34a', marginRight: 4 }} />Успешно закрыта</span>
            <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#dc2626', marginRight: 4 }} />Закрыта</span>
          </div>
        </div>
      )}
    </div>
  );
}
