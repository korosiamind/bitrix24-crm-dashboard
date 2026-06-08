import { useSort } from '../hooks/useSort';

function stageColor(deal) {
  if (deal.isWon)    return { color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0" };
  if (deal.isClosed) return { color: "#dc2626", bg: "#fef2f2", border: "#fecaca" };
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
  { key: 'id',          label: '#',              width: 48  },
  { key: 'title',       label: 'Название',       width: 220 },
  { key: 'company',     label: 'Компания',       width: 150 },
  { key: 'contact',     label: 'Контакт',        width: 150 },
  { key: 'stageOrder',  label: 'Стадия',         width: 170 },
  { key: 'responsible', label: 'Ответственный',  width: 130 },
  { key: 'date',        label: 'Дата создания',  width: 110 },
];

export default function DealsTable({ deals }) {
  const { sorted, sortKey, sortDir, toggle } = useSort(deals);

  return (
    <div className="table-card">
      <div className="table-title">
        Сделки <span className="badge">{deals.length}</span>
      </div>
      {deals.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          Нет сделок по выбранным фильтрам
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
              {sorted.map(deal => {
                const c = stageColor(deal);
                return (
                  <tr key={deal.id}>
                    <td className="muted">{deal.id}</td>
                    <td style={{ fontWeight: 600 }}>
                      <Truncated text={deal.title} maxWidth={215} />
                    </td>
                    <td><Truncated text={deal.company} maxWidth={145} /></td>
                    <td><Truncated text={deal.contact} maxWidth={145} /></td>
                    <td>
                      <span className="status-badge" style={{
                        color: c.color, background: c.bg, borderColor: c.border,
                        display: "inline-block", maxWidth: 158,
                        overflow: "hidden", textOverflow: "ellipsis",
                        whiteSpace: "nowrap", verticalAlign: "middle",
                      }}>
                        {deal.stage}
                      </span>
                    </td>
                    <td><Truncated text={deal.responsible} maxWidth={125} /></td>
                    <td className="muted">{deal.date}</td>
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
