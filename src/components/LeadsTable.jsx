import { useSort } from '../hooks/useSort';

function statusColor(lead) {
  if (lead.isWon)    return { color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0" };
  if (lead.isClosed) return { color: "#dc2626", bg: "#fef2f2", border: "#fecaca" };
  return { color: "#1d4ed8", bg: "#dbeafe", border: "#bfdbfe" };
}

function Truncated({ text, maxWidth }) {
  return (
    <div title={text} style={{ maxWidth, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
      {text}
    </div>
  );
}

function SortIcon({ active, dir }) {
  if (!active) return <span className="sort-icon sort-icon--idle">↕</span>;
  return <span className="sort-icon sort-icon--active">{dir === 'asc' ? '↑' : '↓'}</span>;
}

const COLS = [
  { key: 'id',          label: '#',             width: 48  },
  { key: 'name',        label: 'Имя',           width: 220 },
  { key: 'phone',       label: 'Телефон',       width: 160 },
  { key: 'status',      label: 'Статус',        width: 150 },
  { key: 'source',      label: 'Источник',      width: 140 },
  { key: 'responsible', label: 'Ответственный', width: 160 },
  { key: 'date',        label: 'Дата создания', width: 110 },
];

export default function LeadsTable({ leads }) {
  const { sorted, sortKey, sortDir, toggle } = useSort(leads);

  return (
    <div className="table-card">
      <div className="table-title">
        Лиды <span className="badge">{leads.length}</span>
      </div>
      {leads.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          Нет лидов по выбранным фильтрам
        </div>
      ) : (
        <div className="table-scroll">
          <table className="table" style={{ tableLayout: "fixed", width: "100%" }}>
            <colgroup>
              {COLS.map(c => <col key={c.key} style={{ width: c.width }} />)}
            </colgroup>
            <thead>
              <tr>
                {COLS.map(c => (
                  <th key={c.key} className="sortable-th" onClick={() => toggle(c.key)}>
                    <span className="th-inner">
                      {c.label}
                      <SortIcon active={sortKey === c.key} dir={sortDir} />
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map(lead => {
                const c = statusColor(lead);
                return (
                  <tr key={lead.id}>
                    <td className="muted">{lead.id}</td>
                    <td style={{ fontWeight: 600 }}>
                      <Truncated text={lead.name} maxWidth={175} />
                    </td>
                    <td className="muted">{lead.phone}</td>
                    <td>
                      <span className="status-badge" style={{
                        color: c.color, background: c.bg, borderColor: c.border,
                        display: "inline-block", maxWidth: 128,
                        overflow: "hidden", textOverflow: "ellipsis",
                        whiteSpace: "nowrap", verticalAlign: "middle",
                      }}>
                        {lead.status}
                      </span>
                    </td>
                    <td><Truncated text={lead.source} maxWidth={115} /></td>
                    <td><Truncated text={lead.responsible} maxWidth={135} /></td>
                    <td className="muted">{lead.date}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
