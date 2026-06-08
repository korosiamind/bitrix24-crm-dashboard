function d(dateStr) {
  return {
    date:    dateStr.split('-').reverse().join('.'),
    dateRaw: dateStr,
    createdTs: new Date(dateStr).getTime(),
  };
}
function closed(dateStr, wonDateStr) {
  return {
    ...d(dateStr),
    closedTs: new Date(wonDateStr).getTime(),
  };
}

const M = ['Анна Смирнова', 'Дмитрий Волков', 'Павел Иванов', 'Елена Кузнецова', 'Максим Петров'];

// ─── Categories ──────────────────────────────────────────────────────────────

export const mockCategories = [
  { id: 0, name: 'Общая' },
  { id: 1, name: 'Новые клиенты' },
  { id: 2, name: 'Партнёры' },
  { id: 3, name: 'Крупные сделки' },
  { id: 4, name: 'Тендеры' },
  { id: 5, name: 'Волонтеры' },
];

// ─── Smart process types ──────────────────────────────────────────────────────

export const mockSmartTypes = [
  { id: 100, name: 'Сопровождение' },
  { id: 101, name: 'Обучение' },
  { id: 102, name: 'Наставничество' },
  { id: 103, name: 'Отпуск и командировки' },
  { id: 104, name: 'Документооборот' },
  { id: 105, name: 'Генератор документов' },
  { id: 106, name: 'Счёт на оплату' },
];

// ─── Users ────────────────────────────────────────────────────────────────────

export const mockUsers = [
  { id: '1', name: 'Анна Смирнова',    photo: null, position: 'Менеджер по продажам' },
  { id: '2', name: 'Дмитрий Волков',   photo: null, position: 'Старший менеджер' },
  { id: '3', name: 'Павел Иванов',     photo: null, position: 'Менеджер по работе с клиентами' },
  { id: '4', name: 'Елена Кузнецова',  photo: null, position: 'Руководитель отдела продаж' },
  { id: '5', name: 'Максим Петров',    photo: null, position: 'Аккаунт-менеджер' },
];

// ─── Leads ────────────────────────────────────────────────────────────────────

export const mockLeads = [
  { id: 1,  name: 'Иван Петров',         phone: '+7 (916) 123-45-67', email: 'ivan@mail.ru',       status: 'Новый',          statusId: 'NEW',       isActive: true,  isClosed: false, isWon: false, source: 'Сайт',          responsible: M[0], ...d('2026-05-20'),            closedTs: null },
  { id: 2,  name: 'Мария Козлова',       phone: '+7 (903) 234-56-78', email: 'maria@gmail.com',    status: 'В работе',       statusId: 'IN_WORK',   isActive: true,  isClosed: false, isWon: false, source: 'Звонок',        responsible: M[1], ...d('2026-05-21'),            closedTs: null },
  { id: 3,  name: 'Алексей Новиков',     phone: '+7 (925) 345-67-89', email: 'alexey@yandex.ru',  status: 'Конвертирован',  statusId: 'CONVERTED', isActive: false, isClosed: true,  isWon: true,  source: 'Реклама',       responsible: M[0], ...closed('2026-05-10', '2026-05-18') },
  { id: 4,  name: 'Светлана Орлова',     phone: '+7 (967) 456-78-90', email: 'sveta@mail.ru',     status: 'Новый',          statusId: 'NEW',       isActive: true,  isClosed: false, isWon: false, source: 'Рекомендация',  responsible: M[2], ...d('2026-05-22'),            closedTs: null },
  { id: 5,  name: 'Николай Соколов',     phone: '+7 (910) 567-89-01', email: 'nikolay@bk.ru',     status: 'Отказ',          statusId: 'JUNK',      isActive: false, isClosed: true,  isWon: false, source: 'Сайт',          responsible: M[1], ...closed('2026-05-12', '2026-05-19') },
  { id: 6,  name: 'Екатерина Лебедева',  phone: '+7 (926) 678-90-12', email: 'katya@gmail.com',   status: 'В работе',       statusId: 'IN_WORK',   isActive: true,  isClosed: false, isWon: false, source: 'Email',         responsible: M[2], ...d('2026-05-23'),            closedTs: null },
  { id: 7,  name: 'Сергей Морозов',      phone: '+7 (985) 789-01-23', email: 'sergei@yandex.ru',  status: 'Новый',          statusId: 'NEW',       isActive: true,  isClosed: false, isWon: false, source: 'Звонок',        responsible: M[0], ...d('2026-05-24'),            closedTs: null },
  { id: 8,  name: 'Ольга Волкова',       phone: '+7 (916) 890-12-34', email: 'olga@mail.ru',      status: 'Конвертирован',  statusId: 'CONVERTED', isActive: false, isClosed: true,  isWon: true,  source: 'Сайт',          responsible: M[1], ...closed('2026-05-05', '2026-05-17') },
  { id: 9,  name: 'Артём Захаров',       phone: '+7 (903) 111-22-33', email: 'artem@gmail.com',   status: 'В работе',       statusId: 'IN_WORK',   isActive: true,  isClosed: false, isWon: false, source: 'Реклама',       responsible: M[3], ...d('2026-05-15'),            closedTs: null },
  { id: 10, name: 'Наталья Фёдорова',    phone: '+7 (925) 222-33-44', email: 'natasha@mail.ru',   status: 'Конвертирован',  statusId: 'CONVERTED', isActive: false, isClosed: true,  isWon: true,  source: 'Сайт',          responsible: M[3], ...closed('2026-04-28', '2026-05-14') },
  { id: 11, name: 'Роман Кузнецов',      phone: '+7 (967) 333-44-55', email: 'roman@yandex.ru',   status: 'Отказ',          statusId: 'JUNK',      isActive: false, isClosed: true,  isWon: false, source: 'Звонок',        responsible: M[4], ...closed('2026-05-01', '2026-05-12') },
  { id: 12, name: 'Юлия Попова',         phone: '+7 (910) 444-55-66', email: 'julia@bk.ru',       status: 'Новый',          statusId: 'NEW',       isActive: true,  isClosed: false, isWon: false, source: 'Email',         responsible: M[4], ...d('2026-05-25'),            closedTs: null },
  { id: 13, name: 'Андрей Белов',        phone: '+7 (926) 555-66-77', email: 'andrey@gmail.com',  status: 'В работе',       statusId: 'IN_WORK',   isActive: true,  isClosed: false, isWon: false, source: 'Рекомендация',  responsible: M[0], ...d('2026-05-11'),            closedTs: null },
  { id: 14, name: 'Кристина Волкова',    phone: '+7 (985) 666-77-88', email: 'kristina@mail.ru',  status: 'Конвертирован',  statusId: 'CONVERTED', isActive: false, isClosed: true,  isWon: true,  source: 'Реклама',       responsible: M[1], ...closed('2026-04-20', '2026-05-08') },
  { id: 15, name: 'Игорь Козлов',        phone: '+7 (916) 777-88-99', email: 'igor@yandex.ru',    status: 'Отказ',          statusId: 'JUNK',      isActive: false, isClosed: true,  isWon: false, source: 'Сайт',          responsible: M[2], ...closed('2026-04-25', '2026-05-07') },
  { id: 16, name: 'Татьяна Новикова',    phone: '+7 (903) 888-99-00', email: 'tanya@gmail.com',   status: 'Новый',          statusId: 'NEW',       isActive: true,  isClosed: false, isWon: false, source: 'Звонок',        responsible: M[3], ...d('2026-05-24'),            closedTs: null },
  { id: 17, name: 'Виктор Орлов',        phone: '+7 (925) 999-00-11', email: 'viktor@mail.ru',    status: 'В работе',       statusId: 'IN_WORK',   isActive: true,  isClosed: false, isWon: false, source: 'Email',         responsible: M[4], ...d('2026-05-10'),            closedTs: null },
  { id: 18, name: 'Дарья Соколова',      phone: '+7 (967) 000-11-22', email: 'dasha@bk.ru',       status: 'Конвертирован',  statusId: 'CONVERTED', isActive: false, isClosed: true,  isWon: true,  source: 'Рекомендация',  responsible: M[0], ...closed('2026-04-15', '2026-05-06') },
  { id: 19, name: 'Павел Морозов',       phone: '+7 (910) 112-23-34', email: 'pasha@gmail.com',   status: 'Отказ',          statusId: 'JUNK',      isActive: false, isClosed: true,  isWon: false, source: 'Реклама',       responsible: M[1], ...closed('2026-04-18', '2026-05-05') },
  { id: 20, name: 'Анастасия Лебедева',  phone: '+7 (926) 223-34-45', email: 'nastya@yandex.ru',  status: 'Новый',          statusId: 'NEW',       isActive: true,  isClosed: false, isWon: false, source: 'Сайт',          responsible: M[2], ...d('2026-05-25'),            closedTs: null },
  { id: 21, name: 'Михаил Захаров',      phone: '+7 (985) 334-45-56', email: 'misha@mail.ru',     status: 'В работе',       statusId: 'IN_WORK',   isActive: true,  isClosed: false, isWon: false, source: 'Звонок',        responsible: M[3], ...d('2026-05-03'),            closedTs: null },
  { id: 22, name: 'Валентина Фёдорова',  phone: '+7 (916) 445-56-67', email: 'valya@gmail.com',   status: 'Конвертирован',  statusId: 'CONVERTED', isActive: false, isClosed: true,  isWon: true,  source: 'Email',         responsible: M[4], ...closed('2026-04-10', '2026-05-02') },
  { id: 23, name: 'Денис Кузнецов',      phone: '+7 (903) 556-67-78', email: 'denis@bk.ru',       status: 'Новый',          statusId: 'NEW',       isActive: true,  isClosed: false, isWon: false, source: 'Реклама',       responsible: M[0], ...d('2026-05-23'),            closedTs: null },
  { id: 24, name: 'Маргарита Белова',    phone: '+7 (925) 667-78-89', email: 'rita@yandex.ru',    status: 'Отказ',          statusId: 'JUNK',      isActive: false, isClosed: true,  isWon: false, source: 'Рекомендация',  responsible: M[1], ...closed('2026-04-12', '2026-04-30') },
  { id: 25, name: 'Константин Попов',    phone: '+7 (967) 778-89-90', email: 'kostya@mail.ru',    status: 'В работе',       statusId: 'IN_WORK',   isActive: true,  isClosed: false, isWon: false, source: 'Сайт',          responsible: M[2], ...d('2026-04-28'),            closedTs: null },
];

// ─── Deals (общая воронка, categoryId: 0) ────────────────────────────────────

function deal(id, title, company, contact, stage, stageOrder, isActive, isClosed, isWon, responsible, dateStr, closedDateStr, categoryId) {
  const base = closedDateStr ? closed(dateStr, closedDateStr) : { ...d(dateStr), closedTs: null };
  return { id, title, company, contact, stage, stageOrder, stageId: `S${stageOrder}`, categoryId, isActive, isClosed, isWon, responsible, ...base };
}

export const mockDeals = [
  // Общая воронка (cat 0)
  deal(1,  'Поставка оборудования',    'ООО Технопром',        'Иван Петров',     'Новая сделка',   10, true,  false, false, M[0], '2026-05-15', null,         0),
  deal(2,  'Разработка сайта',         'ИП Романов',           'Мария Козлова',   'Переговоры',     30, true,  false, false, M[1], '2026-05-20', null,         0),
  deal(3,  'Годовое обслуживание',     'АО Медиагрупп',        'Алексей Новиков', 'Выставлен счёт', 50, true,  false, false, M[2], '2026-05-10', null,         0),
  deal(4,  'Лицензии ПО',             'ООО Стройкапитал',     'Светлана Орлова', 'Успешно',        90, false, true,  true,  M[0], '2026-05-01', '2026-05-08', 0),
  deal(5,  'Консалтинг',              'ЗАО Финансы и Право',  'Николай Соколов', 'Переговоры',     30, true,  false, false, M[1], '2026-05-22', null,         0),
  deal(6,  'Аренда серверов',         'ООО ДатаХост',         'Екатерина Лебедева','Новая сделка', 10, true,  false, false, M[2], '2026-05-23', null,         0),
  deal(7,  'Маркетинговое агентство', 'ИП Смирнов К.А.',      'Сергей Морозов',  'Провалена',      90, false, true,  false, M[0], '2026-05-05', '2026-05-12', 0),
  deal(8,  'CRM-интеграция',          'ООО Логистикс',        'Ольга Волкова',   'Успешно',        90, false, true,  true,  M[1], '2026-04-20', '2026-05-05', 0),
  deal(9,  'Поставка мебели',         'АО ОфисСтайл',         'Артём Захаров',   'Переговоры',     30, true,  false, false, M[3], '2026-05-18', null,         0),
  deal(10, 'Техподдержка 1 год',      'ООО СофтСервис',       'Наталья Фёдорова','Выставлен счёт', 50, true,  false, false, M[4], '2026-05-16', null,         0),

  // Новые клиенты (cat 1)
  deal(11, 'Онбординг — Завод Север', 'ПАО Завод Север',      'Роман Кузнецов',  'Первый контакт', 10, true,  false, false, M[0], '2026-05-20', null,         1),
  deal(12, 'Привлечение — Агро Плюс', 'ООО Агро Плюс',        'Юлия Попова',     'Квалификация',   20, true,  false, false, M[1], '2026-05-18', null,         1),
  deal(13, 'Новый клиент — ТехноСтрой','АО ТехноСтрой',       'Андрей Белов',    'Переговоры',     40, true,  false, false, M[2], '2026-05-14', null,         1),
  deal(14, 'Онбординг — МедиаПрайм',  'ООО МедиаПрайм',       'Кристина Волкова','Договор',        60, true,  false, false, M[3], '2026-05-10', null,         1),
  deal(15, 'Привлечение — РосБанк',   'ПАО РосБанк',          'Игорь Козлов',    'Успешно',        90, false, true,  true,  M[4], '2026-04-25', '2026-05-08', 1),
  deal(16, 'Новый клиент — СофтЛаб',  'ООО СофтЛаб',          'Татьяна Новикова','Отказ клиента',  90, false, true,  false, M[0], '2026-04-20', '2026-05-02', 1),

  // Партнёры (cat 2)
  deal(17, 'Партнёрство — ИТ Альянс', 'ООО ИТ Альянс',        'Виктор Орлов',    'Переговоры',     30, true,  false, false, M[1], '2026-05-16', null,         2),
  deal(18, 'Реселлер — ДистрибАйти',  'АО ДистрибАйти',       'Дарья Соколова',  'Договор',        60, true,  false, false, M[2], '2026-05-12', null,         2),
  deal(19, 'Партнёр — КоннектГрупп',  'ООО КоннектГрупп',     'Павел Морозов',   'Успешно',        90, false, true,  true,  M[3], '2026-04-15', '2026-05-01', 2),
  deal(20, 'Партнёрство — ВебСтудия', 'ИП Козлова А.В.',      'Анастасия Лебедева','Первый контакт',10,true, false, false, M[4], '2026-05-22', null,         2),

  // Крупные сделки (cat 3)
  deal(21, 'Внедрение ERP',           'ООО Промышленник',      'Михаил Захаров',  'Аудит',          20, true,  false, false, M[0], '2026-05-21', null,         3),
  deal(22, 'Облачная миграция',       'ООО ТехноСервис',       'Валентина Фёдорова','Коммерческое пред.',40,true,false,false,M[1],'2026-05-13',null,          3),
  deal(23, 'Автоматизация склада',    'ООО СкладПлюс',         'Денис Кузнецов',  'Успешно',        90, false, true,  true,  M[2], '2026-04-01', '2026-04-25', 3),
  deal(24, 'Мобильное приложение',    'ЗАО МобайлТех',         'Маргарита Белова','Переговоры',     50, true,  false, false, M[3], '2026-05-19', null,         3),
  deal(25, 'Видеонаблюдение 50 обьектов','ООО СекьюрНет',      'Константин Попов','Договор',        70, true,  false, false, M[4], '2026-05-08', null,         3),

  // Тендеры (cat 4)
  deal(26, 'Тендер — Минздрав',       'ФГБУ Минздрав',         'Анна Смирнова',   'Подача заявки',  20, true,  false, false, M[0], '2026-05-17', null,         4),
  deal(27, 'Тендер — Школа №15',      'ГБОУ Школа №15',        'Дмитрий Волков',  'Рассмотрение',   40, true,  false, false, M[1], '2026-05-14', null,         4),
  deal(28, 'Тендер — Горводоканал',   'МУП Горводоканал',      'Павел Иванов',    'Победа',         90, false, true,  true,  M[2], '2026-04-10', '2026-05-03', 4),
  deal(29, 'Тендер — ФССП',           'ФССП России',           'Елена Кузнецова', 'Отказ',          90, false, true,  false, M[3], '2026-04-05', '2026-04-28', 4),

  // Волонтеры (cat 5)
  deal(30, 'Набор волонтёров — апрель','—',                    'Максим Петров',   'Новая заявка',   10, true,  false, false, M[4], '2026-04-01', null,         5),
  deal(31, 'Волонтёр — Иванова А.',   '—',                     'Анна Смирнова',   'Активный',       50, true,  false, false, M[0], '2026-04-10', null,         5),
  deal(32, 'Волонтёр — Смирнов Д.',   '—',                     'Дмитрий Волков',  'Завершил',       90, false, true,  true,  M[1], '2026-03-01', '2026-05-01', 5),
];

// ─── Smart items ──────────────────────────────────────────────────────────────

function smartItem(id, title, stage, stageOrder, isActive, isClosed, isWon, responsible, dateStr, closedDateStr) {
  const base = closedDateStr ? closed(dateStr, closedDateStr) : { ...d(dateStr), closedTs: null };
  return { id, title, stage, stageOrder, stageId: `ST${stageOrder}`, isActive, isClosed, isWon, responsible, ...base };
}

export const mockSmartItems = {
  100: [ // Сопровождение
    smartItem(1,  'Сопровождение — Алексей Новиков',   'Первичная встреча',   10, true,  false, false, M[0], '2026-05-20', null),
    smartItem(2,  'Сопровождение — Мария Козлова',     'Диагностика',         20, true,  false, false, M[1], '2026-05-18', null),
    smartItem(3,  'Сопровождение — Сергей Морозов',    'Активная работа',     40, true,  false, false, M[2], '2026-05-10', null),
    smartItem(4,  'Сопровождение — Ольга Волкова',     'Завершено',           90, false, true,  true,  M[3], '2026-04-01', '2026-05-05'),
    smartItem(5,  'Сопровождение — Иван Петров',       'Прервано',            90, false, true,  false, M[4], '2026-04-10', '2026-04-30'),
    smartItem(6,  'Сопровождение — Екатерина Лебедева','Диагностика',         20, true,  false, false, M[0], '2026-05-22', null),
    smartItem(7,  'Сопровождение — Артём Захаров',     'Активная работа',     40, true,  false, false, M[1], '2026-05-15', null),
    smartItem(8,  'Сопровождение — Наталья Фёдорова',  'Завершено',           90, false, true,  true,  M[2], '2026-03-15', '2026-04-20'),
  ],
  101: [ // Обучение
    smartItem(1,  'Обучение — Дмитрий Волков',         'Запись',              10, true,  false, false, M[0], '2026-05-21', null),
    smartItem(2,  'Обучение — Светлана Орлова',        'В процессе',          50, true,  false, false, M[1], '2026-05-14', null),
    smartItem(3,  'Обучение — Роман Кузнецов',         'Завершено',           90, false, true,  true,  M[2], '2026-04-05', '2026-05-10'),
    smartItem(4,  'Обучение — Юлия Попова',            'Запись',              10, true,  false, false, M[3], '2026-05-23', null),
    smartItem(5,  'Обучение — Андрей Белов',           'В процессе',          50, true,  false, false, M[4], '2026-05-08', null),
    smartItem(6,  'Обучение — Кристина Волкова',       'Отменено',            90, false, true,  false, M[0], '2026-04-20', '2026-05-01'),
  ],
  102: [ // Наставничество
    smartItem(1,  'Наставник — Максим Петров → Иванов',  'Активно',           50, true,  false, false, M[4], '2026-05-01', null),
    smartItem(2,  'Наставник — Анна Смирнова → Козлова', 'Завершено',         90, false, true,  true,  M[0], '2026-03-01', '2026-04-30'),
    smartItem(3,  'Наставник — Елена Кузнецова → Петров','Активно',           50, true,  false, false, M[3], '2026-04-15', null),
    smartItem(4,  'Наставник — Дмитрий Волков → Орлова', 'Назначение',        10, true,  false, false, M[1], '2026-05-20', null),
  ],
  103: [ // Отпуск и командировки
    smartItem(1,  'Отпуск — Анна Смирнова',            'Согласовано',         50, true,  false, false, M[3], '2026-05-15', null),
    smartItem(2,  'Командировка — Дмитрий Волков',     'В поездке',           70, true,  false, false, M[3], '2026-05-18', null),
    smartItem(3,  'Отпуск — Павел Иванов',             'Завершено',           90, false, true,  true,  M[3], '2026-04-01', '2026-04-14'),
    smartItem(4,  'Обучение — Елена Кузнецова',        'Согласовано',         50, true,  false, false, M[3], '2026-05-20', null),
    smartItem(5,  'Командировка — Максим Петров',      'Заявка',              10, true,  false, false, M[3], '2026-05-24', null),
  ],
  104: [ // Документооборот
    smartItem(1,  'Договор № 145 — ООО Технопром',     'На согласовании',     30, true,  false, false, M[0], '2026-05-20', null),
    smartItem(2,  'Договор № 146 — АО Медиагрупп',     'Подписан',            90, false, true,  true,  M[1], '2026-05-10', '2026-05-18'),
    smartItem(3,  'Доп. соглашение — ИП Романов',      'На согласовании',     30, true,  false, false, M[2], '2026-05-22', null),
    smartItem(4,  'Акт — ООО Логистикс',               'Подписан',            90, false, true,  true,  M[3], '2026-05-05', '2026-05-12'),
    smartItem(5,  'Договор № 147 — ПАО РосБанк',      'Черновик',            10, true,  false, false, M[4], '2026-05-23', null),
  ],
  105: [ // Генератор документов
    smartItem(1,  'КП — ООО Промышленник',             'Генерация',           20, true,  false, false, M[0], '2026-05-21', null),
    smartItem(2,  'Презентация — ЗАО МобайлТех',       'Готово',              90, false, true,  true,  M[1], '2026-05-14', '2026-05-16'),
    smartItem(3,  'КП — ООО СкладПлюс',                'Генерация',           20, true,  false, false, M[2], '2026-05-19', null),
  ],
  106: [ // Счёт на оплату
    smartItem(1,  'Счёт № 88 — ООО Технопром',         'Выставлен',           30, true,  false, false, M[0], '2026-05-18', null),
    smartItem(2,  'Счёт № 89 — АО Медиагрупп',         'Оплачен',             90, false, true,  true,  M[1], '2026-05-10', '2026-05-15'),
    smartItem(3,  'Счёт № 90 — ООО Логистикс',         'Выставлен',           30, true,  false, false, M[2], '2026-05-20', null),
    smartItem(4,  'Счёт № 91 — ИП Романов',            'Просрочен',           60, true,  false, false, M[3], '2026-05-05', null),
    smartItem(5,  'Счёт № 92 — ПАО РосБанк',          'Оплачен',             90, false, true,  true,  M[4], '2026-05-01', '2026-05-08'),
  ],
};
