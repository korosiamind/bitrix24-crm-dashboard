import { useSort } from '../hooks/useSort';

function stageColor(item) {
  if (item.isWon)    return { color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0" };
  if (item.isClosed) return { color: "#dc2626", bg: "#fef2f2", border: "#fecaca" };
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
  { key: 'id',          label: '#',              width: 60  },
  { key: 'title',       label: 'Название',       width: 320 },
  { key: 'stageOrder',  label: 'Стадия',         width: 200 },
  { key: 'responsible', label: 'Ответственный',  width: 160 },
  { key: 'date',        label: 'Дата создания',  width: 120 },
];

export default function SmartTable({ items, name }) {
  const { sorted, sortKey, sortDir, toggle } = useSort(items);

  return (
    <div className="table-card">
      <div className="table-title">
        {name} <span className="badge">{items.length}</span>
      </div>
      {items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          Нет записей по выбранным фильтрам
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
              {sorted.map(item => {
                const c = stageColor(item);
                return (
                  <tr key={item.id}>
                    <td className="muted">{item.id}</td>
                    <td style={{ fontWeight: 600 }}>
                      <Truncated text={item.title} maxWidth={315} />
                    </td>
                    <td>
                      <span className="status-badge" style={{
                        color: c.color, background: c.bg, borderColor: c.border,
                        display: "inline-block", maxWidth: 188,
                        overflow: "hidden", textOverflow: "ellipsis",
                        whiteSpace: "nowrap", verticalAlign: "middle",
                      }}>
                        {item.stage}
                      </span>
                    </td>
                    <td><Truncated text={item.responsible} maxWidth={155} /></td>
                    <td className="muted">{item.date}</td>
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
