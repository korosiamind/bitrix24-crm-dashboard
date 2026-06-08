import { useState, useEffect, useMemo } from 'react';
import { fetchAllUsers } from '../api/bitrix';

function bx24getPerms() {
  return new Promise((resolve) => {
    if (!window.BX24) {
      const raw = localStorage.getItem('dev_dashboard_perms');
      resolve(raw ? JSON.parse(raw) : {});
      return;
    }
    window.BX24.callMethod('app.option.get', {}, (res) => {
      if (res.error()) { resolve({}); return; }
      const raw = res.data()?.dashboard_permissions;
      resolve(raw ? JSON.parse(raw) : {});
    });
  });
}

function bx24setPerms(perms) {
  return new Promise((resolve, reject) => {
    if (!window.BX24) {
      localStorage.setItem('dev_dashboard_perms', JSON.stringify(perms));
      resolve();
      return;
    }
    window.BX24.callMethod(
      'app.option.set',
      { options: { dashboard_permissions: JSON.stringify(perms) } },
      (res) => {
        if (res.error()) { reject(new Error(String(res.error()))); return; }
        resolve();
      }
    );
  });
}

const LockSvg = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);

export default function AccessRights({ sections = [], adminIds = [] }) {
  const [users,      setUsers]      = useState([]);
  const [perms,      setPerms]      = useState({});
  const [selectedId, setSelectedId] = useState(null);
  const [search,     setSearch]     = useState('');
  const [saving,     setSaving]     = useState(false);
  const [saveStatus, setSaveStatus] = useState(null); // 'ok' | 'error' | null
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    Promise.all([fetchAllUsers(), bx24getPerms()]).then(([u, p]) => {
      setUsers(u);
      setPerms(p);
      setLoading(false);
    });
  }, []);

  const filteredUsers = useMemo(() => {
    const q = search.toLowerCase();
    return users.filter(u =>
      !adminIds.includes(Number(u.id)) &&
      (u.name.toLowerCase().includes(q) || (u.position ?? '').toLowerCase().includes(q))
    );
  }, [users, search, adminIds]);

  const selectedUser     = users.find(u => u.id === selectedId) ?? null;
  const selectedSections = selectedId ? (perms[selectedId] ?? []) : [];
  const allChecked       = sections.length > 0 && sections.every(s => selectedSections.includes(s));

  const toggleSection = (label) => {
    if (!selectedId) return;
    setSaveStatus(null);
    setPerms(prev => {
      const cur     = prev[selectedId] ?? [];
      const updated = cur.includes(label) ? cur.filter(s => s !== label) : [...cur, label];
      if (!updated.length) { const { [selectedId]: _, ...rest } = prev; return rest; }
      return { ...prev, [selectedId]: updated };
    });
  };

  const toggleAll = () => {
    if (!selectedId) return;
    setSaveStatus(null);
    setPerms(prev => ({
      ...prev,
      [selectedId]: allChecked ? [] : [...sections],
    }));
  };

  const revokeAccess = () => {
    if (!selectedId) return;
    setSaveStatus(null);
    setPerms(prev => { const { [selectedId]: _, ...rest } = prev; return rest; });
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveStatus(null);
    try {
      await bx24setPerms(perms);
      setSaveStatus('ok');
      setTimeout(() => setSaveStatus(null), 3000);
    } catch {
      setSaveStatus('error');
    } finally {
      setSaving(false);
    }
  };

  const usersWithAccess = users.filter(u => perms[u.id]?.length > 0 && !adminIds.includes(Number(u.id)));

  if (loading) return (
    <div className="loading-state"><div className="spinner" /><p>Загрузка пользователей…</p></div>
  );

  return (
    <div className="access-rights">
      <div className="access-rights-layout">

        {/* Левая колонка — список пользователей */}
        <div className="access-card">
          <div className="access-card-title">Пользователь</div>
          <input
            className="access-search"
            placeholder="Поиск по имени или должности…"
            value={search}
            onChange={e => { setSearch(e.target.value); setSelectedId(null); }}
          />
          <div className="access-user-list">
            {filteredUsers.length === 0 && (
              <div className="access-empty">Пользователи не найдены</div>
            )}
            {filteredUsers.map(u => (
              <button
                key={u.id}
                className={`access-user-item${selectedId === u.id ? ' selected' : ''}`}
                onClick={() => { setSelectedId(u.id); setSaveStatus(null); }}
              >
                <div className="access-user-avatar">
                  {u.photo
                    ? <img src={u.photo} alt={u.name} />
                    : <span>{(u.name[0] ?? '?').toUpperCase()}</span>
                  }
                </div>
                <div className="access-user-info">
                  <div className="access-user-name">{u.name}</div>
                  {u.position && <div className="access-user-pos">{u.position}</div>}
                </div>
                {perms[u.id]?.length > 0 && (
                  <div className="access-user-badge">{perms[u.id].length}</div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Правая колонка — права выбранного пользователя */}
        <div className="access-card">
          {!selectedUser ? (
            <div className="access-empty-state">
              <div className="access-empty-icon"><LockSvg /></div>
              <div className="access-empty-text">Выберите пользователя слева,<br/>чтобы настроить права доступа</div>
            </div>
          ) : (
            <>
              <div className="access-card-title">
                Доступ: <span className="access-card-user">{selectedUser.name}</span>
              </div>
              <div className="access-sections-list">
                {sections.map(label => (
                  <label key={label} className="access-section-row">
                    <input
                      type="checkbox"
                      checked={selectedSections.includes(label)}
                      onChange={() => toggleSection(label)}
                    />
                    <span className="access-section-label">{label}</span>
                  </label>
                ))}
              </div>
              <div className="access-actions">
                <div className="access-actions-left">
                  <button className="access-btn-link" onClick={toggleAll}>
                    {allChecked ? 'Снять все' : 'Выбрать все'}
                  </button>
                  {perms[selectedId] && (
                    <button className="access-btn-link access-btn-revoke" onClick={revokeAccess}>
                      Отозвать доступ
                    </button>
                  )}
                </div>
                <button className="access-btn-save" onClick={handleSave} disabled={saving}>
                  {saving ? 'Сохранение…' : 'Сохранить'}
                </button>
              </div>
              {saveStatus === 'ok'    && <div className="access-status access-status--ok">Сохранено</div>}
              {saveStatus === 'error' && <div className="access-status access-status--err">Ошибка сохранения</div>}
            </>
          )}
        </div>
      </div>

      {/* Таблица пользователей с доступами */}
      {usersWithAccess.length > 0 && (
        <div className="access-card access-overview">
          <div className="access-card-title">Текущие права доступа</div>
          <div className="access-overview-scroll">
            <table className="access-overview-table">
              <thead>
                <tr>
                  <th>Пользователь</th>
                  {sections.map(s => <th key={s}>{s}</th>)}
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {usersWithAccess.map(u => (
                  <tr key={u.id} className={selectedId === u.id ? 'row-selected' : ''}>
                    <td>
                      <button className="access-overview-user" onClick={() => { setSelectedId(u.id); setSaveStatus(null); }}>
                        {u.name}
                      </button>
                    </td>
                    {sections.map(s => (
                      <td key={s} className="access-overview-cell">
                        {perms[u.id]?.includes(s)
                          ? <span className="access-check">✓</span>
                          : <span className="access-dash">—</span>}
                      </td>
                    ))}
                    <td>
                      <button className="access-btn-link access-btn-revoke"
                        onClick={() => { setSelectedId(u.id); revokeAccess(); }}>
                        Отозвать
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
