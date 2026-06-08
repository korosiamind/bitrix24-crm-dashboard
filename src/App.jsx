import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { fetchLeads, fetchDeals, fetchDealCategories, fetchSmartProcessTypes, fetchSmartItems, fetchDiaryItems } from "./api/bitrix";
import { version } from "../package.json";
import StatCard from "./components/StatCard";
import LeadsTable from "./components/LeadsTable";
import DealsTable from "./components/DealsTable";
import SmartTable from "./components/SmartTable";
import FilterBar from "./components/FilterBar";
import LeadsChart from "./components/LeadsChart";
import LeadsDayChart from "./components/LeadsDayChart";
import StageTimeChart from "./components/StageTimeChart";
import ChartsPanel from "./components/ChartsPanel";
import DiaryTable from "./components/DiaryTable";
import AccessRights from "./components/AccessRights";
import Changelog from "./components/Changelog";
import "./App.css";

const LIST_NAMES = {};

// Укажите ID пользователей-администраторов вашего портала Bitrix24
const ALLOWED_USER_IDS = [];
const PERMISSION_SECTIONS = ['CRM', 'Воронка 1', 'Воронка 2', 'Воронка 3', 'Программы', 'HR', 'Документооборот'];

function AccessDenied() {
  return (
    <div className="loading-screen">
      <div className="loading-screen-inner">
        <div className="loading-logo-badge">CRM</div>
        <div className="loading-org-name">CRM Dashboard</div>
        <div className="access-denied-title">Нет доступа</div>
        <div className="access-denied-msg">У вас нет прав для просмотра этого приложения.<br/>Обратитесь к администратору.</div>
      </div>
    </div>
  );
}

const LOADING_MESSAGES = [
  'О, вижу что-то новое — сейчас покажу!',
  'Минутку, я тут дорисую…',
  'А это откуда взялось…',
  'Хм, интересные цифры тут…',
  'Так, что у нас сегодня?',
  'Рисую графики, не мешайте',
  'Выстраиваю колонки по линеечке',
  'Добавляю всякие штуки',
  'Считаю сделки… одна, две, три…',
  'Раскладываю всё по полочкам',
  'Секундочку, нашёл кое-что важное',
  'Почти! Осталось чуть-чуть…',
  'Проверяю, всё ли на месте',
  'Не уходите, уже загружаю!',
];

function shuffled(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function LoadingScreen() {
  const [msgs] = useState(() => shuffled(LOADING_MESSAGES));
  const [msgIdx, setMsgIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const id = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setMsgIdx(i => (i + 1) % msgs.length);
        setVisible(true);
      }, 280);
    }, 1600);
    return () => clearInterval(id);
  }, [msgs.length]);

  return (
    <div className="loading-screen">
      <div className="loading-screen-inner">
        <div className="loading-logo-badge">CRM</div>
        <div className="loading-org-name">CRM Dashboard</div>
        <div className="loading-bar-wrap">
          <div className="loading-bar" />
        </div>
        <div className={`loading-msg${visible ? '' : ' loading-msg--hidden'}`}>
          {msgs[msgIdx]}
        </div>
        <div className="loading-version">
          {Number(version.split('.')[0]) === 0 ? 'beta' : 'version'} {version}
        </div>
      </div>
    </div>
  );
}

function Icon({ name, size = 18 }) {
  const p = {
    home:          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>,
    lock:          <><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></>,
    grid:          <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></>,
    users:         <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></>,
    target:        <><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></>,
    trending:      <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></>,
    heart:         <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>,
    calendar:      <><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>,
    key:           <><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></>,
    'map-pin':     <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></>,
    star:          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>,
    briefcase:     <><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></>,
    book:          <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></>,
    user:          <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
    plane:         <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>,
    'file-text':   <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></>,
    file:          <><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></>,
    'file-plus':   <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></>,
    'credit-card': <><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></>,
    chevron:       <polyline points="6 9 12 15 18 9"/>,
    'chevron-l':   <polyline points="15 18 9 12 15 6"/>,
    'chevron-r':   <polyline points="9 18 15 12 9 6"/>,
    'chevron-u':   <polyline points="18 15 12 9 6 15"/>,
    refresh:       <><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></>,
    sun:           <><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></>,
    moon:          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>,
    handshake:     <><path d="M2 9h4l3-3h6l3 3h4"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9"/><path d="M9 6l-1 3 4 2 4-2-1-3"/></>,
    bell:          <><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {p[name] ?? p.grid}
    </svg>
  );
}

// Настройте разделы под ваш портал Bitrix24:
// - type: 'tab'           — встроенные разделы (leads, deals)
// - type: 'deals_pipeline'— воронка сделок по имени категории (catName)
// - type: 'smart'         — смарт-процесс по имени (name)
// - type: 'list'          — универсальный список по ID (listId)
const NAV_CONFIG = [
  {
    type: 'group', label: 'CRM', icon: 'users',
    items: [
      { type: 'tab', label: 'Лиды',   view: 'leads', icon: 'target'   },
      { type: 'tab', label: 'Сделки', view: 'deals', icon: 'trending' },
    ],
  },
  {
    type: 'group', label: 'Воронка 1', icon: 'heart',
    items: [
      { type: 'deals_pipeline', label: 'Подраздел 1', catName: 'Название категории 1', icon: 'calendar' },
      { type: 'deals_pipeline', label: 'Подраздел 2', catName: 'Название категории 2', icon: 'key'      },
    ],
  },
  {
    type: 'group', label: 'Воронка 2', icon: 'map-pin',
    items: [
      { type: 'deals_pipeline', label: 'Подраздел 1', catName: 'Название категории 3', icon: 'trending' },
    ],
  },
  {
    type: 'group', label: 'Воронка 3', icon: 'star',
    items: [
      { type: 'deals_pipeline', label: 'Подраздел 1', catName: 'Название категории 4', icon: 'handshake' },
    ],
  },
  {
    type: 'group', label: 'Программы', icon: 'star',
    items: [
      { type: 'smart', name: 'Смарт-процесс 1', icon: 'briefcase' },
      { type: 'smart', name: 'Смарт-процесс 2', icon: 'book'      },
      { type: 'smart', name: 'Смарт-процесс 3', icon: 'users'     },
    ],
  },
  {
    type: 'group', label: 'HR', icon: 'user',
    items: [
      { type: 'smart',          name: 'Отпуск / командировки / обучение', icon: 'plane' },
      { type: 'deals_pipeline', label: 'Волонтеры', catName: 'Волонтеры', icon: 'heart' },
    ],
  },
  {
    type: 'group', label: 'Документооборот', icon: 'file-text',
    items: [
      { type: 'smart', name: 'Документооборот',      icon: 'file'         },
      { type: 'smart', name: 'Генератор документов', icon: 'file-plus'    },
      { type: 'smart', name: 'Счет на оплату',       icon: 'credit-card'  },
    ],
  },
];

const EMPTY_LEAD_FILTERS     = { status: "all", manager: "", dateFrom: "", dateTo: "" };
const EMPTY_DEAL_FILTERS     = { status: "all", manager: "", dateFrom: "", dateTo: "", category: "" };
const EMPTY_PIPELINE_FILTERS = { status: "all", manager: "", dateFrom: "", dateTo: "" };
const EMPTY_SMART_FILTERS    = { status: "all", manager: "", dateFrom: "", dateTo: "" };

function applyFilters(rows, filters) {
  return rows.filter(row => {
    if (filters.status === "active" && !row.isActive)  return false;
    if (filters.status === "closed" && !row.isClosed)  return false;
    if (filters.manager && row.responsible !== filters.manager) return false;
    if (filters.dateFrom && row.dateRaw < filters.dateFrom) return false;
    if (filters.dateTo   && row.dateRaw > filters.dateTo)   return false;
    if (filters.category !== undefined && filters.category !== "" &&
        Number(row.categoryId) !== Number(filters.category)) return false;
    return true;
  });
}

function formatDays(days) {
  if (days === null) return '—';
  if (days < 1) return `${Math.round(days * 24)} ч.`;
  if (days < 30) return `${Math.round(days)} дн.`;
  return `${(days / 30).toFixed(1)} мес.`;
}

function unique(arr) {
  return [...new Set(arr)].filter(Boolean).sort();
}

function resolveItemView(item, smartTypes, categories) {
  if (item.type === 'tab')            return item.view;
  if (item.type === 'list')           return `list_${item.listId}`;
  if (item.type === 'smart')          { const t = smartTypes.find(x => x.name === item.name);    return t ? `smart_${t.id}` : null; }
  if (item.type === 'deals_pipeline') { const c = categories.find(x => x.name === item.catName); return c ? `deals_pipeline_${c.id}` : null; }
  return null;
}

export default function App() {
  const [view, setView]                       = useState('leads');
  const [leads, setLeads]                     = useState([]);
  const [deals, setDeals]                     = useState([]);
  const [categories, setCategories]           = useState([]);
  const [smartTypes, setSmartTypes]           = useState([]);
  const [smartData, setSmartData]             = useState({});
  const [smartFilters, setSmartFilters]       = useState({});
  const [pipelineFilters, setPipelineFilters] = useState({});
  const [loading, setLoading]                 = useState(true);
  const [error, setError]                     = useState(null);
  const [lastUpdated, setLastUpdated]         = useState(null);
  const [leadFilters, setLeadFilters]         = useState(EMPTY_LEAD_FILTERS);
  const [dealFilters, setDealFilters]         = useState(EMPTY_DEAL_FILTERS);
  const [sidebarOpen, setSidebarOpen]         = useState(true);
  const [theme, setTheme]                     = useState(() => {
    const t = localStorage.getItem('theme') ?? 'light';
    document.documentElement.setAttribute('data-theme', t);
    return t;
  });
  const [openGroups, setOpenGroups]           = useState(new Set());
  const [listData, setListData]               = useState({});
  const loadedListIds                         = useRef(new Set());
  const loadedIds                             = useRef(new Set());
  const viewRef                               = useRef('leads');
  const [showScrollBtn, setShowScrollBtn]     = useState(false);
  const [showLoadingScreen, setShowLoadingScreen] = useState(true);
  const loadStartRef                          = useRef(Date.now());
  const [authState, setAuthState]             = useState('checking');
  const [currentUserId, setCurrentUserId]     = useState(null);
  const [currentUserSections, setCurrentUserSections] = useState('all');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    if (import.meta.env.DEV) {
      setCurrentUserId(1);
      setCurrentUserSections('all');
      setAuthState('allowed');
      return;
    }

    const fallback = setTimeout(() => {
      setAuthState(prev => prev === 'checking' ? 'denied' : prev);
    }, 10000);

    const doCheck = () => {
      if (!window.BX24) {
        clearTimeout(fallback);
        setAuthState('denied');
        return;
      }
      window.BX24.init(() => {
        window.BX24.callMethod('profile', {}, (profileRes) => {
          if (profileRes.error()) { clearTimeout(fallback); setAuthState('denied'); return; }
          const id = Number(profileRes.data()?.ID ?? 0);
          setCurrentUserId(id);
          if (ALLOWED_USER_IDS.includes(id)) {
            clearTimeout(fallback);
            setCurrentUserSections('all');
            setAuthState('allowed');
            return;
          }
          window.BX24.callMethod('app.option.get', {}, (optRes) => {
            clearTimeout(fallback);
            try {
              const raw      = optRes.error() ? null : optRes.data()?.dashboard_permissions;
              const perms    = raw ? JSON.parse(raw) : {};
              const sections = perms[String(id)];
              if (sections?.length > 0) {
                setCurrentUserSections(sections);
                setAuthState('allowed');
              } else {
                setAuthState('denied');
              }
            } catch {
              setAuthState('denied');
            }
          });
        });
      });
    };

    if (window.BX24) {
      doCheck();
      return () => clearTimeout(fallback);
    } else {
      const t = setTimeout(doCheck, 500);
      return () => { clearTimeout(t); clearTimeout(fallback); };
    }
  }, []);

  function toggleTheme() {
    setTheme(t => t === 'light' ? 'dark' : 'light');
  }

  useEffect(() => {
    const onScroll = () => setShowScrollBtn(window.scrollY > 200);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const loadListItems = useCallback(async (listId) => {
    if (loadedListIds.current.has(listId)) return;
    loadedListIds.current.add(listId);
    setListData(prev => ({ ...prev, [listId]: { items: null, loading: true, error: null } }));
    try {
      const items = await fetchDiaryItems(listId);
      setListData(prev => ({ ...prev, [listId]: { items, loading: false, error: null } }));
    } catch (e) {
      loadedListIds.current.delete(listId);
      setListData(prev => ({ ...prev, [listId]: { items: [], loading: false, error: e.message } }));
    }
  }, []);

  const loadSmartItems = useCallback(async (entityTypeId) => {
    if (loadedIds.current.has(entityTypeId)) return;
    loadedIds.current.add(entityTypeId);
    setSmartData(prev => ({ ...prev, [entityTypeId]: { items: null, loading: true, error: null } }));
    try {
      const items = await fetchSmartItems(entityTypeId);
      setSmartData(prev => ({ ...prev, [entityTypeId]: { items, loading: false, error: null } }));
    } catch (e) {
      loadedIds.current.delete(entityTypeId);
      setSmartData(prev => ({ ...prev, [entityTypeId]: { items: [], loading: false, error: e.message } }));
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    loadedIds.current.clear();
    loadedListIds.current.clear();
    setSmartData({});
    setListData({});
    try {
      const [l, d, cats, types] = await Promise.all([
        fetchLeads(), fetchDeals(), fetchDealCategories(), fetchSmartProcessTypes(),
      ]);
      setLeads(l);
      setDeals(d);
      setCategories(cats);
      setSmartTypes(types);
      setLastUpdated(new Date());
    } catch (e) {
      setError(e.message ?? "Неизвестная ошибка");
    } finally {
      setLoading(false);
      if (viewRef.current.startsWith('smart_')) {
        loadSmartItems(Number(viewRef.current.replace('smart_', '')));
      }
      if (viewRef.current.startsWith('list_')) {
        loadListItems(Number(viewRef.current.replace('list_', '')));
      }
    }
  }, [loadSmartItems]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!loading && authState !== 'checking' && showLoadingScreen) {
      const elapsed = Date.now() - loadStartRef.current;
      const remaining = Math.max(0, 5000 - elapsed);
      const id = setTimeout(() => setShowLoadingScreen(false), remaining);
      return () => clearTimeout(id);
    }
  }, [loading, authState]); // eslint-disable-line react-hooks/exhaustive-deps

  function findGroupForView(viewStr) {
    for (const item of NAV_CONFIG) {
      if (item.type !== 'group') continue;
      for (const sub of item.items) {
        if (resolveItemView(sub, smartTypes, categories) === viewStr) return item.label;
      }
    }
    return null;
  }

  useEffect(() => {
    const label = findGroupForView(view);
    if (label) setOpenGroups(prev => prev.has(label) ? prev : new Set([...prev, label]));
  }, [smartTypes, categories]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleViewChange = (newView) => {
    viewRef.current = newView;
    setView(newView);
    const label = findGroupForView(newView);
    if (label) setOpenGroups(prev => prev.has(label) ? prev : new Set([...prev, label]));
    if (newView.startsWith('smart_')) {
      loadSmartItems(Number(newView.replace('smart_', '')));
    }
    if (newView.startsWith('list_')) {
      loadListItems(Number(newView.replace('list_', '')));
    }
  };

  function toggleGroup(label) {
    setOpenGroups(prev => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label); else next.add(label);
      return next;
    });
  }

  const getSmartFilters    = (id) => smartFilters[id]    ?? EMPTY_SMART_FILTERS;
  const setSmartFilter     = (id, f) => setSmartFilters(prev    => ({ ...prev, [id]: f }));
  const getPipelineFilters = (id) => pipelineFilters[id] ?? EMPTY_PIPELINE_FILTERS;
  const setPipelineFilter  = (id, f) => setPipelineFilters(prev => ({ ...prev, [id]: f }));

  const filteredLeads = useMemo(() => applyFilters(leads, leadFilters), [leads, leadFilters]);
  const filteredDeals = useMemo(() => applyFilters(deals, dealFilters), [deals, dealFilters]);

  const avgLeadDays = useMemo(() => {
    const closed = filteredLeads.filter(l => l.isClosed && l.createdTs && l.closedTs && l.closedTs > l.createdTs);
    if (!closed.length) return null;
    const avgMs = closed.reduce((s, l) => s + (l.closedTs - l.createdTs), 0) / closed.length;
    return avgMs / 86400000;
  }, [filteredLeads]);

  const leadManagers = useMemo(() =>
    unique(applyFilters(leads, { ...leadFilters, manager: "" }).map(r => r.responsible)),
  [leads, leadFilters]);

  const dealManagers = useMemo(() =>
    unique(applyFilters(deals, { ...dealFilters, manager: "" }).map(r => r.responsible)),
  [deals, dealFilters]);

  const today = new Date().toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });

  const currentSmartId    = view.startsWith('smart_')           ? Number(view.replace('smart_', ''))           : null;
  const currentSmartType  = currentSmartId ? smartTypes.find(t => t.id === currentSmartId) : null;
  const currentSmartEntry = currentSmartId ? (smartData[currentSmartId] ?? { items: null, loading: true, error: null }) : null;
  const currentSmartItems = currentSmartEntry?.items
    ? applyFilters(currentSmartEntry.items, getSmartFilters(currentSmartId))
    : [];

  const currentPipelineCatId = view.startsWith('deals_pipeline_') ? Number(view.replace('deals_pipeline_', '')) : null;
  const currentPipelineCat   = useMemo(
    () => currentPipelineCatId ? categories.find(c => c.id === currentPipelineCatId) : null,
    [currentPipelineCatId, categories],
  );
  const currentPipelineDeals = useMemo(() => {
    if (!currentPipelineCatId) return [];
    const pipDeals = deals.filter(d => d.categoryId === currentPipelineCatId);
    return applyFilters(pipDeals, pipelineFilters[currentPipelineCatId] ?? EMPTY_PIPELINE_FILTERS);
  }, [currentPipelineCatId, deals, pipelineFilters]);

  const currentPipelineManagers = useMemo(() => {
    if (!currentPipelineCatId) return [];
    const f = { ...(pipelineFilters[currentPipelineCatId] ?? EMPTY_PIPELINE_FILTERS), manager: "" };
    return unique(applyFilters(deals.filter(d => d.categoryId === currentPipelineCatId), f).map(r => r.responsible));
  }, [currentPipelineCatId, deals, pipelineFilters]);

  const currentSmartManagers = useMemo(() => {
    if (!currentSmartEntry?.items) return [];
    const f = { ...(smartFilters[currentSmartId] ?? EMPTY_SMART_FILTERS), manager: "" };
    return unique(applyFilters(currentSmartEntry.items, f).map(r => r.responsible));
  }, [currentSmartId, currentSmartEntry, smartFilters]);

  const currentListId    = view.startsWith('list_') ? Number(view.replace('list_', '')) : null;
  const currentListEntry = currentListId ? (listData[currentListId] ?? { items: null, loading: true, error: null }) : null;
  const currentListItems = currentListEntry?.items ?? [];

  const currentPageTitle = useMemo(() => {
    if (view === 'access')    return 'Права доступа';
    if (view === 'changelog') return 'Что нового';
    if (view === 'leads') return 'Лиды';
    if (view === 'deals') return 'Сделки';
    if (currentPipelineCat) return currentPipelineCat.name;
    if (currentSmartType)   return currentSmartType.name;
    if (currentListId)      return LIST_NAMES[currentListId] ?? `Список ${currentListId}`;
    return 'Дашборд';
  }, [view, currentPipelineCat, currentSmartType, currentListId]);

  function renderSidebarItem(item) {
    if (item.type === 'tab') {
      const isActive = view === item.view;
      return (
        <button key={item.view}
          className={`sidebar-item${isActive ? ' active' : ''}`}
          onClick={() => handleViewChange(item.view)}
          title={!sidebarOpen ? item.label : undefined}
        >
          <span className="sidebar-item-icon"><Icon name={item.icon ?? 'grid'} size={16} /></span>
          {sidebarOpen && <span className="sidebar-item-label">{item.label}</span>}
        </button>
      );
    }

    if (item.type === 'list') {
      const v = `list_${item.listId}`;
      const isActive = view === v;
      return (
        <button key={v}
          className={`sidebar-item${isActive ? ' active' : ''}`}
          onClick={() => handleViewChange(v)}
          title={!sidebarOpen ? item.label : undefined}
        >
          <span className="sidebar-item-icon"><Icon name={item.icon ?? 'file'} size={16} /></span>
          {sidebarOpen && <span className="sidebar-item-label">{item.label}</span>}
        </button>
      );
    }

    if (item.type === 'smart') {
      const t = smartTypes.find(x => x.name === item.name);
      if (!t) return null;
      const v = `smart_${t.id}`;
      const isActive = view === v;
      return (
        <button key={v}
          className={`sidebar-item${isActive ? ' active' : ''}`}
          onClick={() => handleViewChange(v)}
          title={!sidebarOpen ? item.name : undefined}
        >
          <span className="sidebar-item-icon"><Icon name={item.icon ?? 'file'} size={16} /></span>
          {sidebarOpen && <span className="sidebar-item-label">{item.name}</span>}
        </button>
      );
    }

    if (item.type === 'deals_pipeline') {
      const cat = categories.find(c => c.name === item.catName);
      if (!cat) return null;
      const v = `deals_pipeline_${cat.id}`;
      const isActive = view === v;
      return (
        <button key={v}
          className={`sidebar-item${isActive ? ' active' : ''}`}
          onClick={() => handleViewChange(v)}
          title={!sidebarOpen ? item.label : undefined}
        >
          <span className="sidebar-item-icon"><Icon name={item.icon ?? 'trending'} size={16} /></span>
          {sidebarOpen && <span className="sidebar-item-label">{item.label}</span>}
        </button>
      );
    }

    if (item.type === 'group') {
      const resolved = item.items
        .map(sub => {
          const v = resolveItemView(sub, smartTypes, categories);
          return v ? { sub, v } : null;
        })
        .filter(Boolean);
      if (!resolved.length) return null;

      const hasAccess     = currentUserSections === 'all' || currentUserSections.includes(item.label);
      const isGroupActive = resolved.some(({ v }) => view === v);
      const isGroupOpen   = openGroups.has(item.label);

      if (!hasAccess) {
        return (
          <div key={item.label} className="sidebar-group sidebar-group--locked">
            <button
              className="sidebar-group-header sidebar-group-header--locked"
              onClick={() => {}}
              title="Недостаточно прав"
              aria-disabled="true"
            >
              <span className="sidebar-item-icon"><Icon name={item.icon ?? 'grid'} size={16} /></span>
              {sidebarOpen && (
                <>
                  <span className="sidebar-item-label">{item.label}</span>
                  <span className="sidebar-lock-badge"><Icon name="lock" size={11} /></span>
                </>
              )}
            </button>
          </div>
        );
      }

      return (
        <div key={item.label} className={`sidebar-group${isGroupActive ? ' sidebar-group--active' : ''}`}>
          <button
            className={`sidebar-group-header${isGroupActive ? ' active' : ''}`}
            onClick={() => sidebarOpen ? toggleGroup(item.label) : setSidebarOpen(true)}
            title={!sidebarOpen ? item.label : undefined}
          >
            <span className="sidebar-item-icon"><Icon name={item.icon ?? 'grid'} size={16} /></span>
            {sidebarOpen && (
              <>
                <span className="sidebar-item-label">{item.label}</span>
                <span className={`sidebar-chevron${isGroupOpen ? ' open' : ''}`}>
                  <Icon name="chevron" size={13} />
                </span>
              </>
            )}
          </button>
          {sidebarOpen && isGroupOpen && (
            <div className="sidebar-group-items">
              {resolved.map(({ sub }) => renderSidebarItem(sub))}
            </div>
          )}
        </div>
      );
    }
    return null;
  }

  if (!showLoadingScreen && authState !== 'allowed') return <AccessDenied />;

  return (
    <div className="app-shell">
      {showLoadingScreen && <LoadingScreen />}
      <aside className={`sidebar${sidebarOpen ? '' : ' sidebar--collapsed'}`}>
        <div className="sidebar-top">
          <div className="sidebar-logo-badge">CRM</div>
          {sidebarOpen && (
            <div className="sidebar-logo-text">
              <span className="sidebar-org-name">CRM Dashboard</span>
              <span className="sidebar-org-sub">Bitrix24</span>
            </div>
          )}
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section">
            <button
              className="sidebar-item sidebar-item--dashboard active"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              title={!sidebarOpen ? 'Дашборд' : undefined}
            >
              <span className="sidebar-item-icon"><Icon name="grid" size={16} /></span>
              {sidebarOpen && <span className="sidebar-item-label">Дашборд</span>}
            </button>
            {currentUserSections === 'all' && (
              <button
                className={`sidebar-item${view === 'access' ? ' active' : ''}`}
                onClick={() => handleViewChange('access')}
                title={!sidebarOpen ? 'Права доступа' : undefined}
              >
                <span className="sidebar-item-icon"><Icon name="lock" size={16} /></span>
                {sidebarOpen && <span className="sidebar-item-label">Права доступа</span>}
              </button>
            )}
          </div>

          <div className="sidebar-divider" />

          <div className="sidebar-section">
            {NAV_CONFIG.map(item => renderSidebarItem(item))}
          </div>
        </nav>

        <button
          className={`sidebar-changelog-btn${view === 'changelog' ? ' active' : ''}`}
          onClick={() => handleViewChange('changelog')}
          title={!sidebarOpen ? 'Что нового' : undefined}
        >
          <span className="sidebar-item-icon"><Icon name="bell" size={13} /></span>
          {sidebarOpen && <span>Что нового</span>}
        </button>

        <div className="sidebar-version">
          <span className="sidebar-version-dot">β</span>
          {sidebarOpen && (
            <span className="sidebar-version-label">
              {Number(version.split('.')[0]) === 0 ? 'beta' : 'version'} {version}
            </span>
          )}
        </div>
      </aside>

      <button
        className="sidebar-toggle"
        onClick={() => setSidebarOpen(o => !o)}
        title={sidebarOpen ? 'Свернуть меню' : 'Развернуть меню'}
      >
        <Icon name={sidebarOpen ? 'chevron-l' : 'chevron-r'} size={13} />
      </button>

      <div className="app-body">
        {showScrollBtn && (
          <button
            className="scroll-top-btn"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            title="Наверх"
          >
            <Icon name="chevron-u" size={18} />
          </button>
        )}

        <header className="header">
          <div className="header-inner">
            <h1 className="page-title">{currentPageTitle}</h1>
            <div className="header-meta">
              <span className="header-date">{today}</span>
              {lastUpdated && (
                <span className="header-updated">
                  Обновлено: {lastUpdated.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}
                </span>
              )}
              <button className="refresh-btn" onClick={load} disabled={loading} title="Обновить данные">
                <span className={loading ? "spin" : ""}><Icon name="refresh" size={15} /></span>
              </button>
              <button className="theme-toggle-btn" onClick={toggleTheme}
                title={theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}>
                <Icon name={theme === 'light' ? 'moon' : 'sun'} size={15} />
              </button>
            </div>
          </div>
        </header>

        <main className="main">
          {error && (
            <div className="error-banner">
              <strong>Ошибка загрузки:</strong> {error}
              <button className="error-retry" onClick={load}>Повторить</button>
            </div>
          )}

          {view === 'access' && (
            <AccessRights sections={PERMISSION_SECTIONS} adminIds={ALLOWED_USER_IDS} />
          )}

          {view === 'changelog' && <Changelog />}

          {view !== 'access' && view !== 'changelog' && (loading && !leads.length && !deals.length ? (
            <div className="loading-state">
              <div className="spinner" />
              <p>Загрузка данных из Битрикс24…</p>
            </div>
          ) : (
            <>
              {view === 'leads' && (
                <>
                  <ChartsPanel title="Аналитика">
                    <div className="leads-analytics-top">
                      <div className="leads-stats-col">
                        <StatCard title="Всего лидов"             value={filteredLeads.length}                         sub={`Активных: ${filteredLeads.filter(l => l.isActive).length}`}  color="#6366f1" />
                        <StatCard title="Активных лидов"          value={filteredLeads.filter(l => l.isActive).length}  sub={`Закрытых: ${filteredLeads.filter(l => l.isClosed).length}`} color="#818cf8" />
                        <StatCard title="Среднее время обработки" value={formatDays(avgLeadDays)}                       sub={avgLeadDays !== null ? `По ${filteredLeads.filter(l => l.isClosed).length} закрытым` : 'Нет закрытых лидов'} color="#7c3aed" />
                      </div>
                      <div className="leads-chart-wrap">
                        <LeadsDayChart leads={filteredLeads} />
                      </div>
                      <div className="leads-chart-wrap leads-chart-wrap--source">
                        <div className="leads-chart-title">По источникам</div>
                        <LeadsChart leads={filteredLeads} />
                      </div>
                    </div>
                    <div className="leads-stage-row">
                      <div className="leads-stage-inner">
                        <StageTimeChart items={filteredLeads} title="Среднее время в статусе" />
                      </div>
                    </div>
                  </ChartsPanel>
                  <section className="section">
                    <FilterBar filters={leadFilters} onChange={setLeadFilters} managers={leadManagers} />
                    <LeadsTable leads={filteredLeads} />
                  </section>
                </>
              )}

              {view === 'deals' && (
                <>
                  <section className="section">
                    <div className="stats-section">
                      <div className="stats-grid">
                        <StatCard title="Всего сделок"    value={filteredDeals.length}                        sub={`Активных: ${filteredDeals.filter(d => d.isActive).length}`}  color="#6366f1" />
                        <StatCard title="Активных сделок" value={filteredDeals.filter(d => d.isActive).length} sub={`Закрытых: ${filteredDeals.filter(d => d.isClosed).length}`} color="#818cf8" />
                      </div>
                    </div>
                  </section>
                  <section className="section">
                    <FilterBar filters={dealFilters} onChange={setDealFilters} managers={dealManagers} categories={categories} />
                    <DealsTable deals={filteredDeals} />
                  </section>
                </>
              )}

              {currentPipelineCatId && (
                <>
                  <section className="section">
                    <div className="stats-section">
                      <div className="stats-grid">
                        <StatCard title="Всего сделок"    value={currentPipelineDeals.length}                              sub={`Активных: ${currentPipelineDeals.filter(d => d.isActive).length}`}  color="#6366f1" />
                        <StatCard title="Активных сделок" value={currentPipelineDeals.filter(d => d.isActive).length}       sub={`Закрытых: ${currentPipelineDeals.filter(d => d.isClosed).length}`} color="#818cf8" />
                      </div>
                    </div>
                  </section>
                  <section className="section">
                    <FilterBar
                      filters={getPipelineFilters(currentPipelineCatId)}
                      onChange={f => setPipelineFilter(currentPipelineCatId, f)}
                      managers={currentPipelineManagers}
                    />
                    <DealsTable deals={currentPipelineDeals} />
                  </section>
                </>
              )}

              {currentSmartId && (
                <>
                  {currentSmartEntry?.loading && (
                    <div className="loading-state">
                      <div className="spinner" />
                      <p>Загрузка…</p>
                    </div>
                  )}
                  {currentSmartEntry?.error && (
                    <div className="error-banner">
                      <strong>Ошибка:</strong> {currentSmartEntry.error}
                    </div>
                  )}
                  {currentSmartEntry?.items && (
                    <>
                      <section className="section">
                        <div className="stats-section">
                          <div className="stats-grid">
                            <StatCard title="Всего записей"    value={currentSmartItems.length}                          sub={`Активных: ${currentSmartItems.filter(i => i.isActive).length}`}  color="#6366f1" />
                            <StatCard title="Активных записей" value={currentSmartItems.filter(i => i.isActive).length}   sub={`Закрытых: ${currentSmartItems.filter(i => i.isClosed).length}`} color="#818cf8" />
                          </div>
                        </div>
                      </section>
                      <section className="section">
                        <FilterBar
                          filters={getSmartFilters(currentSmartId)}
                          onChange={f => setSmartFilter(currentSmartId, f)}
                          managers={currentSmartManagers}
                        />
                        <SmartTable items={currentSmartItems} name={currentSmartType?.name ?? 'Записи'} />
                      </section>
                    </>
                  )}
                </>
              )}

              {currentListId && (
                <>
                  {currentListEntry?.loading && (
                    <div className="loading-state">
                      <div className="spinner" />
                      <p>Загрузка данных списка…</p>
                    </div>
                  )}
                  {currentListEntry?.error && (
                    <div className="error-banner">
                      <strong>Ошибка:</strong> {currentListEntry.error}
                    </div>
                  )}
                  {currentListEntry?.items && (
                    <DiaryTable items={currentListItems} />
                  )}
                </>
              )}
            </>
          ))}
        </main>
      </div>
    </div>
  );
}
