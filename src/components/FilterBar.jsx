export default function FilterBar({ filters, onChange, managers, categories }) {
  function set(key, value) {
    onChange({ ...filters, [key]: value });
  }

  const hasActive = filters.status !== "all" || filters.manager ||
                    filters.dateFrom || filters.dateTo ||
                    (filters.category !== undefined && filters.category !== "");

  return (
    <div className="filter-bar">
      <div className="filter-bar-left">
        <span className="filter-label">Статус:</span>
        <div className="tab-group">
          {[
            { value: "all",    label: "Все" },
            { value: "active", label: "В работе" },
            { value: "closed", label: "Закрытые" },
          ].map(opt => (
            <button
              key={opt.value}
              className={`tab-btn${filters.status === opt.value ? " active" : ""}`}
              onClick={() => set("status", opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-bar-right">
        {categories && (
          <div className="filter-group">
            <span className="filter-label">Воронка:</span>
            <select className="filter-select" value={filters.category ?? ""}
              onChange={e => set("category", e.target.value)}>
              <option value="">Все воронки</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        )}

        <div className="filter-group">
          <span className="filter-label">Менеджер:</span>
          <select className="filter-select" value={filters.manager}
            onChange={e => set("manager", e.target.value)}>
            <option value="">Все</option>
            {managers.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        <div className="filter-group">
          <span className="filter-label">с</span>
          <input type="date" className="filter-input" value={filters.dateFrom}
            onChange={e => set("dateFrom", e.target.value)} />
        </div>

        <div className="filter-group">
          <span className="filter-label">по</span>
          <input type="date" className="filter-input" value={filters.dateTo}
            onChange={e => set("dateTo", e.target.value)} />
        </div>

        {hasActive && (
          <button className="filter-reset"
            onClick={() => onChange({ status: "all", manager: "", dateFrom: "", dateTo: "", category: "" })}>
            Сбросить
          </button>
        )}
      </div>
    </div>
  );
}
