(() => {
  'use strict';
  const app = window.Telegram?.WebApp;
  const embedded = Boolean(app?.initData);
  const root = document.documentElement;
  const storageKey = 'hiring-calculator:inputs:v1';
  const fields = [...document.querySelectorAll('input[type="number"]')];
  const defaults = Object.fromEntries(fields.map(field => [field.id, field.value]));
  function syncTelegram() {
    if (!embedded) return;
    root.dataset.theme = app.colorScheme === 'dark' ? 'dark' : 'light';
    const safe = app.safeAreaInset || {};
    const content = app.contentSafeAreaInset || {};
    for (const edge of ['top', 'bottom', 'left', 'right']) {
      root.style.setProperty(`--telegram-safe-${edge}`, `${Math.max(0, (safe[edge] || 0) + (content[edge] || 0))}px`);
    }
    if (app.isVersionAtLeast?.('6.1')) {
      app.setHeaderColor(root.dataset.theme === 'dark' ? '#101318' : '#eef0f3');
      app.setBackgroundColor(root.dataset.theme === 'dark' ? '#101318' : '#eef0f3');
    }
  }
  if (embedded) {
    root.classList.add('telegram-app');
    syncTelegram();
    app.ready();
    app.expand();
    for (const event of ['themeChanged', 'safeAreaChanged', 'contentSafeAreaChanged']) app.onEvent(event, syncTelegram);
  }
  fields.forEach(field => {
    field.inputMode = 'decimal';
    field.min ||= '0';
    field.addEventListener('change', () => {
      const min = Number(field.min || 0);
      if (!Number.isFinite(field.valueAsNumber) || field.valueAsNumber < min) field.value = String(min);
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    for (const field of fields) {
      if (Object.hasOwn(saved, field.id) && Number.isFinite(Number(saved[field.id])) && Number(saved[field.id]) >= Number(field.min || 0)) field.value = saved[field.id];
    }
  } catch { /* Storage may be unavailable in the webview. */ }
  document.addEventListener('input', () => {
    try { localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(fields.map(field => [field.id, field.value])))); } catch { /* Calculation works without storage. */ }
  });
  const status = document.getElementById('copyStatus');
  const fallback = document.getElementById('resultFallback');
  document.getElementById('copyResult').addEventListener('click', async () => {
    const result = window.hiringResult;
    if (!result) return;
    const format = value => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(value) + ' ₽';
    const text = [`Сравнение найма: юрист, ${result.months} мес.`, ...result.values.map(row => `${row.scenario}: ${format(row.total)}`), 'Расчёт по введённым значениям, не прогноз стоимости найма.'].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      fallback.hidden = true;
      status.textContent = 'Расчёт скопирован. Его можно вставить в сообщение.';
    } catch {
      fallback.value = text;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
      status.textContent = 'Выделите и скопируйте текст ниже.';
    }
  });
  document.getElementById('resetValues').addEventListener('click', () => {
    for (const field of fields) field.value = defaults[field.id];
    fields[0].dispatchEvent(new Event('input', { bubbles: true }));
    status.textContent = 'Восстановлены значения примера.';
  });
  fields[0].dispatchEvent(new Event('input', { bubbles: true }));
})();
