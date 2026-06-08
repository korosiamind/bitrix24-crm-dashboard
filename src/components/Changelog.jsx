const CHANGELOG = [
  {
    version: '0.1.2',
    date: '31.05.2025',
    features: [
      'Добавлен раздел «Что нового» с историей обновлений по версиям',
    ],
  },
  {
    version: '0.1.1',
    date: '28.05.2025',
    features: [
      'Добавлены разделы HR и Документооборот в управление правами доступа',
    ],
  },
  {
    version: '0.1.0',
    date: '2025',
    features: [
      'Управление правами доступа: администратор может выдавать доступ к разделам отдельным пользователям',
      'Отображение версии в загрузочном экране и сайдбаре',
      'Экран загрузки с анимацией и случайными сообщениями',
      'Группы сайдбара по умолчанию свёрнуты, активная группа подсвечивается',
    ],
    fixes: [
      'Исправлена авторизация через BX24 — используется profile вместо getUser',
      'Усилена проверка авторизации: блокировка на статусе checking, таймаут 8 сек.',
    ],
  },
  {
    version: '0.0.1',
    date: '2025',
    label: 'Первый выпуск',
    features: [
      'CRM: лиды и сделки с фильтрацией по статусу, ответственному и дате',
      'Воронки по категориям сделок, смарт-процессы, универсальные списки',
      'Аналитика лидов: графики по дням и по источникам, среднее время обработки',
      'Переключатель тёмной / светлой темы',
      'Авторизация через BX24, ограничение доступа по ID пользователей',
    ],
  },
];

export default function Changelog() {
  return (
    <div className="changelog">
      {CHANGELOG.map(entry => (
        <div key={entry.version} className="changelog-entry">
          <div className="changelog-header">
            <span className="changelog-version">beta {entry.version}</span>
            {entry.label && <span className="changelog-label">{entry.label}</span>}
            <span className="changelog-date">{entry.date}</span>
          </div>
          {entry.features?.length > 0 && (
            <ul className="changelog-list changelog-list--feat">
              {entry.features.map((f, i) => <li key={i}>{f}</li>)}
            </ul>
          )}
          {entry.fixes?.length > 0 && (
            <ul className="changelog-list changelog-list--fix">
              {entry.fixes.map((f, i) => <li key={i}>{f}</li>)}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
