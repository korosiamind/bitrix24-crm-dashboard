import { mockLeads, mockDeals, mockCategories, mockSmartTypes, mockSmartItems, mockUsers } from '../data/mockData.js';

const BASE = import.meta.env.VITE_B24_WEBHOOK ?? '/api/b24';
const USE_MOCK = !import.meta.env.VITE_B24_WEBHOOK;

// ---------------------------------------------------------------------------
// Low-level helpers
// ---------------------------------------------------------------------------

function flattenParams(obj, prefix = '') {
  const pairs = [];
  for (const [key, value] of Object.entries(obj)) {
    const k = prefix ? `${prefix}[${key}]` : key;
    if (Array.isArray(value)) {
      value.forEach((v, i) => pairs.push([`${k}[${i}]`, v]));
    } else if (value !== null && typeof value === 'object') {
      pairs.push(...flattenParams(value, k));
    } else if (value !== undefined && value !== null) {
      pairs.push([k, value]);
    }
  }
  return pairs;
}

async function call(method, params = {}) {
  const url = BASE.startsWith('http')
    ? `${BASE.replace(/\/$/, '')}/${method}`
    : `${BASE}/${method}`;
  const body = new URLSearchParams(flattenParams(params));
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} — ${method}`);
  const data = await res.json();
  if (data.error) throw new Error(data.error_description ?? data.error);
  return data;
}

async function fetchAll(method, params = {}, resultKey = null) {
  const items = [];
  let start = 0;
  while (true) {
    const data = await call(method, { ...params, start });
    const raw = resultKey ? (data.result?.[resultKey] ?? []) : data.result;
    const batch = Array.isArray(raw) ? raw : [];
    items.push(...batch);
    if (data.next == null || items.length >= (data.total ?? items.length)) break;
    start = data.next;
  }
  return items;
}

// ---------------------------------------------------------------------------
// Reference data
// ---------------------------------------------------------------------------

let _cache = {};

async function getStatusInfo(entityId) {
  if (_cache[entityId]) return _cache[entityId];
  const items = await fetchAll('crm.status.list', { filter: { ENTITY_ID: entityId } });
  const map = {};
  for (const s of items) {
    const semantics = s.SEMANTICS ?? '';
    map[s.STATUS_ID] = {
      name:     s.NAME,
      sort:     Number(s.SORT ?? 0),
      isActive: semantics === '',
      isWon:    semantics === 'S',
      isLost:   semantics === 'F',
    };
  }
  _cache[entityId] = map;
  return map;
}

function buildStageMap(stages, idField, nameField, sortField, semanticsField) {
  const map = {};
  for (const s of stages) {
    const semantics = s[semanticsField] ?? '';
    map[s[idField]] = {
      name:     s[nameField],
      sort:     Number(s[sortField] ?? 0),
      isActive: semantics === '',
      isWon:    semantics === 'S',
      isLost:   semantics === 'F',
    };
  }
  return map;
}

// Use crm.dealcategory.stages (purpose-built endpoint); fall back to crm.status.list
async function getDealCategoryStages(categoryId) {
  const key = `deal_stages_${categoryId}`;
  if (_cache[key]) return _cache[key];
  try {
    const data = await call('crm.dealcategory.stages', categoryId > 0 ? { id: categoryId } : {});
    const stages = data.result ?? [];
    if (stages.length) {
      const map = buildStageMap(stages, 'STATUS_ID', 'NAME', 'SORT', 'SEMANTICS');
      _cache[key] = map;
      return map;
    }
  } catch {}
  // Fallback: classic crm.status.list
  const entityId = categoryId > 0 ? `DEAL_STAGE_${categoryId}` : 'DEAL_STAGE';
  const map = await getStatusInfo(entityId);
  _cache[key] = map;
  return map;
}

async function getAllDealStages(categoryIds) {
  const maps = await Promise.all(categoryIds.map(id => getDealCategoryStages(id)));
  return Object.assign({}, ...maps);
}

async function getUsers(ids) {
  const unique = [...new Set(ids)].filter(Boolean);
  if (!unique.length) return {};
  try {
    const data = await call('user.get', { filter: { ID: unique } });
    const map = {};
    for (const u of data.result ?? []) {
      map[u.ID] = [u.NAME, u.LAST_NAME].filter(Boolean).join(' ') || u.LOGIN || `#${u.ID}`;
    }
    return map;
  } catch {
    return {};
  }
}

async function getContacts(ids) {
  const unique = [...new Set(ids)].filter(id => id && Number(id) > 0);
  if (!unique.length) return {};
  try {
    const items = await fetchAll('crm.contact.list', {
      filter: { ID: unique },
      select: ['ID', 'NAME', 'LAST_NAME'],
    });
    const map = {};
    for (const c of items) {
      map[c.ID] = [c.NAME, c.LAST_NAME].filter(Boolean).join(' ') || `#${c.ID}`;
    }
    return map;
  } catch {
    return {};
  }
}

// ---------------------------------------------------------------------------
// Normalizers
// ---------------------------------------------------------------------------

function formatDate(iso) {
  if (!iso) return '—';
  return iso.slice(0, 10).split('-').reverse().join('.');
}

function rawDate(iso) {
  if (!iso) return '';
  return iso.slice(0, 10); // YYYY-MM-DD, safe for string comparison with date input values
}

function firstPhone(phones) {
  if (!Array.isArray(phones) || !phones.length) return '—';
  return phones[0].VALUE ?? '—';
}

function firstEmail(emails) {
  if (!Array.isArray(emails) || !emails.length) return '—';
  return emails[0].VALUE ?? '—';
}

function normalizeLead(lead, statusInfo, sourceInfo, userMap) {
  const info = statusInfo[lead.STATUS_ID] ?? { name: lead.STATUS_ID, isActive: true, isWon: false, isLost: false };
  const fullName = [lead.NAME, lead.LAST_NAME].filter(Boolean).join(' ')
    || lead.TITLE
    || `Лид #${lead.ID}`;
  const isClosed = info.isWon || info.isLost;
  return {
    id:          Number(lead.ID),
    name:        fullName,
    phone:       firstPhone(lead.PHONE),
    email:       firstEmail(lead.EMAIL),
    status:      info.name,
    statusId:    lead.STATUS_ID,
    isActive:    info.isActive,
    isClosed,
    isWon:       info.isWon,
    source:      (sourceInfo[lead.SOURCE_ID] ?? { name: lead.SOURCE_ID || '—' }).name,
    responsible: userMap[lead.ASSIGNED_BY_ID] ?? `#${lead.ASSIGNED_BY_ID}`,
    date:        formatDate(lead.DATE_CREATE),
    dateRaw:     rawDate(lead.DATE_CREATE),
    createdTs:   lead.DATE_CREATE ? new Date(lead.DATE_CREATE).getTime() : null,
    closedTs:    isClosed && lead.DATE_MODIFY ? new Date(lead.DATE_MODIFY).getTime() : null,
  };
}

function normalizeDeal(deal, stageInfo, userMap, contactMap) {
  const info = stageInfo[deal.STAGE_ID] ?? { name: deal.STAGE_ID, sort: 0, isActive: true, isWon: false, isLost: false };
  const isClosed = info.isWon || info.isLost;
  return {
    id:          Number(deal.ID),
    title:       deal.TITLE || `Сделка #${deal.ID}`,
    company:     deal.COMPANY_TITLE || '—',
    contact:     contactMap[deal.CONTACT_ID] ?? '—',
    stage:       info.name,
    stageOrder:  info.sort,
    stageId:     deal.STAGE_ID,
    categoryId:  Number(deal.CATEGORY_ID ?? 0),
    isActive:    info.isActive,
    isClosed,
    isWon:       info.isWon,
    responsible: userMap[deal.ASSIGNED_BY_ID] ?? `#${deal.ASSIGNED_BY_ID}`,
    date:        formatDate(deal.DATE_CREATE),
    dateRaw:     rawDate(deal.DATE_CREATE),
    createdTs:   deal.DATE_CREATE ? new Date(deal.DATE_CREATE).getTime() : null,
    closedTs:    isClosed && deal.DATE_MODIFY ? new Date(deal.DATE_MODIFY).getTime() : null,
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export async function fetchLeads() {
  if (USE_MOCK) return mockLeads;
  const [rawLeads, statusInfo, sourceInfo] = await Promise.all([
    fetchAll('crm.lead.list', {
      select: ['ID', 'TITLE', 'NAME', 'LAST_NAME', 'PHONE', 'EMAIL',
               'STATUS_ID', 'SOURCE_ID', 'ASSIGNED_BY_ID', 'DATE_CREATE', 'DATE_MODIFY'],
      order: { DATE_CREATE: 'DESC' },
    }),
    getStatusInfo('STATUS'),
    getStatusInfo('SOURCE'),
  ]);
  const userMap = await getUsers(rawLeads.map(l => l.ASSIGNED_BY_ID));
  return rawLeads.map(l => normalizeLead(l, statusInfo, sourceInfo, userMap));
}

export async function fetchDeals() {
  if (USE_MOCK) return mockDeals;
  const rawDeals = await fetchAll('crm.deal.list', {
    select: ['ID', 'TITLE', 'COMPANY_TITLE', 'CONTACT_ID', 'STAGE_ID',
             'CATEGORY_ID', 'ASSIGNED_BY_ID', 'DATE_CREATE', 'DATE_MODIFY'],
    order: { DATE_CREATE: 'DESC' },
  });

  const categoryIds = [...new Set(rawDeals.map(d => Number(d.CATEGORY_ID ?? 0)))];
  const [stageInfo, userMap, contactMap] = await Promise.all([
    getAllDealStages(categoryIds),
    getUsers(rawDeals.map(d => d.ASSIGNED_BY_ID)),
    getContacts(rawDeals.map(d => d.CONTACT_ID)),
  ]);

  return rawDeals.map(d => normalizeDeal(d, stageInfo, userMap, contactMap));
}

async function getSmartStages(entityTypeId, itemStageIds = []) {
  const key = `smart_${entityTypeId}`;
  if (_cache[key]) return _cache[key];

  // Primary: crm.item.stage.list (handle both result.stages and result array formats)
  try {
    const data = await call('crm.item.stage.list', { entityTypeId });
    const stages = data.result?.stages ?? (Array.isArray(data.result) ? data.result : []);
    if (stages.length) {
      const map = {};
      for (const s of stages) {
        map[s.statusId] = {
          name:     s.name,
          sort:     Number(s.sort ?? 0),
          isActive: !s.semantics || s.semantics === '',
          isWon:    s.semantics === 'S',
          isLost:   s.semantics === 'F',
        };
      }
      _cache[key] = map;
      return map;
    }
  } catch {}

  // Fallback: derive entity prefix from actual stageIds, e.g. "DT1094_19:UC_3R95TT" → "DT1094_19"
  // Store both short and full-prefixed keys so lookup works regardless of format
  const prefixes = [...new Set(
    itemStageIds.filter(Boolean).map(id => (id.includes(':') ? id.split(':')[0] : null)).filter(Boolean)
  )];
  const map = {};
  for (const prefix of prefixes) {
    try {
      const statuses = await fetchAll('crm.status.list', { filter: { ENTITY_ID: prefix } });
      for (const s of statuses) {
        const semantics = s.SEMANTICS ?? '';
        const entry = {
          name:     s.NAME,
          sort:     Number(s.SORT ?? 0),
          isActive: semantics === '',
          isWon:    semantics === 'S',
          isLost:   semantics === 'F',
        };
        map[s.STATUS_ID] = entry;                  // short key: "UC_3R95TT"
        map[`${prefix}:${s.STATUS_ID}`] = entry;   // full key:  "DT1094_19:UC_3R95TT"
      }
    } catch {}
  }
  _cache[key] = map;
  return map;
}

function normalizeSmartItem(item, stageMap, userMap) {
  const stage = stageMap[item.stageId] ?? { name: item.stageId ?? '—', sort: 0, isActive: true, isWon: false, isLost: false };
  const isClosed = stage.isWon || stage.isLost;
  return {
    id:          Number(item.id),
    title:       item.title || `#${item.id}`,
    stage:       stage.name,
    stageOrder:  stage.sort,
    stageId:     item.stageId,
    isActive:    stage.isActive,
    isClosed,
    isWon:       stage.isWon,
    responsible: userMap[item.assignedById] ?? `#${item.assignedById}`,
    date:        formatDate(item.createdTime),
    dateRaw:     rawDate(item.createdTime),
    createdTs:   item.createdTime ? new Date(item.createdTime).getTime() : null,
    closedTs:    isClosed && item.updatedTime ? new Date(item.updatedTime).getTime() : null,
  };
}

export async function fetchSmartProcessTypes() {
  if (USE_MOCK) return mockSmartTypes;
  try {
    const data = await call('crm.type.list', {});
    return (data.result?.types ?? []).map(t => ({
      id:   Number(t.entityTypeId),
      name: t.title,
    }));
  } catch {
    return [];
  }
}

export async function fetchSmartItems(entityTypeId) {
  if (USE_MOCK) return mockSmartItems[entityTypeId] ?? [];
  const rawItems = await fetchAll('crm.item.list', {
    entityTypeId,
    select: ['id', 'title', 'stageId', 'assignedById', 'createdTime', 'updatedTime'],
    order:  { createdTime: 'DESC' },
  }, 'items');

  const stageIds = rawItems.map(i => i.stageId).filter(Boolean);

  const [stageMap, userMap] = await Promise.all([
    getSmartStages(entityTypeId, stageIds),
    getUsers(rawItems.map(i => i.assignedById)),
  ]);

  return rawItems.map(i => normalizeSmartItem(i, stageMap, userMap));
}

// ---------------------------------------------------------------------------
// Lists (Битрикс24 универсальные списки)
// ---------------------------------------------------------------------------

function extractFirstPropValue(propData) {
  if (propData == null || propData === '') return null;
  if (typeof propData === 'string' || typeof propData === 'number') return String(propData);
  if (typeof propData === 'object' && !Array.isArray(propData)) {
    const first = Object.values(propData)[0];
    if (!first) return null;
    return typeof first === 'object' ? (first.VALUE ?? null) : String(first);
  }
  return null;
}

// Converts DD.MM.YYYY, ISO strings, etc. → YYYY-MM-DD (or '' if unparseable)
function normalizeIsoDate(val) {
  if (!val) return '';
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const dm = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if (dm) return `${dm[3]}-${dm[2].padStart(2, '0')}-${dm[1].padStart(2, '0')}`;
  const d = new Date(s);
  return isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
}

// Builds ID→displayText map from a Bitrix24 list-type field definition
function buildFieldValueMap(fieldDef) {
  if (!fieldDef || typeof fieldDef !== 'object') return {};
  const result = {};
  const source = fieldDef.LIST ?? fieldDef.VALUES ?? fieldDef.ALLOWED_VALUES;
  if (!source || typeof source !== 'object') return result;
  for (const v of Object.values(source)) {
    if (!v) continue;
    const txt = v.VALUE != null ? String(v.VALUE) : null;
    if (!txt) continue;
    if (v.ID     != null) result[String(v.ID)]     = txt;
    if (v.XML_ID != null) result[String(v.XML_ID)] = txt;
  }
  return result;
}

export async function fetchDiaryItems(listId) {
  const [fieldsData, rawItems] = await Promise.all([
    call('lists.field.get', { IBLOCK_TYPE_ID: 'lists', IBLOCK_ID: listId })
      .then(d => d.result ?? {})
      .catch(() => ({})),
    fetchAll('lists.element.get', { IBLOCK_TYPE_ID: 'lists', IBLOCK_ID: listId }),
  ]);

  // Map field name (lowercase) → field key used in element data
  const nameToKey = {};
  for (const [key, f] of Object.entries(fieldsData)) {
    const name = String(f.NAME ?? f.FIELD_NAME ?? '').toLowerCase();
    if (name) nameToKey[name] = key;
  }

  function findKey(...keywords) {
    let best = null, bestLen = Infinity;
    for (const [name, key] of Object.entries(nameToKey)) {
      if (keywords.some(kw => name.includes(kw)) && name.length < bestLen) {
        best = key; bestLen = name.length;
      }
    }
    return best;
  }

  // Returns the first field whose name contains ALL of the given keywords
  function findKeyAll(...keywords) {
    for (const [name, key] of Object.entries(nameToKey)) {
      if (keywords.every(kw => name.includes(kw))) return key;
    }
    return null;
  }

  const contactKey      = findKey('контакт', 'contact');
  const dateKey         = findKey('дата', 'date');
  const resultKey       = findKey('результат', 'result');
  const otherServiceKey = findKey('другая услуга', 'доп. услуга', 'дополнительная');
  // Prefer text-based service field ("Услуга (текст…)") over linked-element field
  const _svcText   = findKeyAll('услуга', 'текст');
  const serviceKey = (_svcText && _svcText !== otherServiceKey)
    ? _svcText
    : findKey('услуга', 'услуг', 'service');
  const forFamilyKey    = findKey('для всей семьи', 'вся семья', 'семья');
  const specialistKey   = findKey('специалист', 'сотрудник', 'исполнитель');

  const serviceValMap      = serviceKey      ? buildFieldValueMap(fieldsData[serviceKey])      : {};
  const otherServiceValMap = otherServiceKey ? buildFieldValueMap(fieldsData[otherServiceKey]) : {};

  // For type-E (linked-element) fields, lists.field.get returns no enum options —
  // instead the field definition carries LINK_IBLOCK_ID pointing to the reference list.
  // Fetch that list's elements to build the ID→name map.
  async function resolveLinkField(fieldKey, valMap) {
    if (!fieldKey || Object.keys(valMap).length > 0) return;
    const def = fieldsData[fieldKey];
    if (!def) return;
    const linkId = def.LINK_IBLOCK_ID ?? def.IBLOCK_LINK_ID ?? def.IBLOCK_ID_LINK;
    if (!linkId) return;
    try {
      const linked = await fetchAll('lists.element.get', {
        IBLOCK_TYPE_ID: 'lists',
        IBLOCK_ID:      linkId,
      });
      for (const el of linked) {
        valMap[String(el.ID)] = el.NAME || `#${el.ID}`;
      }
    } catch {}
  }

  await Promise.all([
    resolveLinkField(serviceKey,      serviceValMap),
    resolveLinkField(otherServiceKey, otherServiceValMap),
  ]);

  // Collect IDs that need to be resolved
  const contactIdSet    = new Set();
  const specialistIdSet = new Set();

  for (const item of rawItems) {
    const cVal = contactKey    ? extractFirstPropValue(item[contactKey])    : null;
    const sVal = specialistKey ? extractFirstPropValue(item[specialistKey]) : null;
    if (cVal && /^\d+$/.test(String(cVal).trim())) contactIdSet.add(String(cVal).trim());
    if (sVal && /^\d+$/.test(String(sVal).trim())) specialistIdSet.add(String(sVal).trim());
  }

  const [contactMap, userMap] = await Promise.all([
    contactIdSet.size    ? getContacts([...contactIdSet])    : Promise.resolve({}),
    specialistIdSet.size ? getUsers([...specialistIdSet]) : Promise.resolve({}),
  ]);

  return rawItems.map(item => {
    const rawContactVal      = contactKey      ? extractFirstPropValue(item[contactKey])      : null;
    const rawDateVal         = dateKey         ? extractFirstPropValue(item[dateKey])         : null;
    const rawResultVal       = resultKey       ? extractFirstPropValue(item[resultKey])       : null;
    const rawServiceVal      = serviceKey      ? extractFirstPropValue(item[serviceKey])      : null;
    const rawOtherServiceVal = otherServiceKey ? extractFirstPropValue(item[otherServiceKey]) : null;
    const rawForFamilyVal    = forFamilyKey    ? extractFirstPropValue(item[forFamilyKey])    : null;
    const rawSpecialistVal   = specialistKey   ? extractFirstPropValue(item[specialistKey])   : null;

    const contactId = rawContactVal && /^\d+$/.test(String(rawContactVal).trim())
      ? String(rawContactVal).trim() : null;
    const contact = contactId
      ? (contactMap[contactId] ?? `Контакт #${contactId}`)
      : (rawContactVal || item.NAME || '—');

    const specialistId = rawSpecialistVal && /^\d+$/.test(String(rawSpecialistVal).trim())
      ? String(rawSpecialistVal).trim() : null;
    const specialist = specialistId
      ? (userMap[specialistId] ?? `#${specialistId}`)
      : (rawSpecialistVal || '—');

    const isoDate = normalizeIsoDate(rawDateVal ?? '') || normalizeIsoDate(String(item.DATE_CREATE ?? ''));
    const svcText = rawServiceVal
      ? (serviceValMap[String(rawServiceVal)] ?? rawServiceVal)
      : null;
    const otherSvcText = rawOtherServiceVal
      ? (otherServiceValMap[String(rawOtherServiceVal)] ?? rawOtherServiceVal)
      : null;
    return {
      id:           item.ID,
      contact,
      contactId:    contactId ?? item.ID,
      date:         formatDate(isoDate),
      dateRaw:      isoDate,
      result:       rawResultVal || '—',
      service:      svcText      || '—',
      otherService: otherSvcText || null,
      forFamily:    rawForFamilyVal || null,
      specialist,
    };
  });
}

export async function fetchAllUsers() {
  if (USE_MOCK) return mockUsers;
  try {
    const items = await fetchAll('user.get', {
      filter: { ACTIVE: 'Y' },
      select: ['ID', 'NAME', 'LAST_NAME', 'PERSONAL_PHOTO', 'WORK_POSITION'],
    });
    return items.map(u => ({
      id:       String(u.ID),
      name:     [u.NAME, u.LAST_NAME].filter(Boolean).join(' ') || `#${u.ID}`,
      photo:    u.PERSONAL_PHOTO || null,
      position: u.WORK_POSITION  || null,
    }));
  } catch {
    return [];
  }
}

export async function getAppPermissions() {
  try {
    const data = await call('app.option.get', {});
    const raw  = data.result?.dashboard_permissions;
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export async function setAppPermissions(perms) {
  await call('app.option.set', { options: { dashboard_permissions: JSON.stringify(perms) } });
}

export async function fetchDealCategories() {
  if (USE_MOCK) return mockCategories;
  try {
    const data = await call('crm.dealcategory.list', {});
    const cats = data.result ?? [];
    return [
      { id: 0, name: 'Общая' },
      ...cats.map(c => ({ id: Number(c.ID), name: c.NAME })),
    ];
  } catch {
    return [{ id: 0, name: 'Общая' }];
  }
}
