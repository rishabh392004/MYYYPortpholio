export function filterProjects(projects, category) {
  if (!category || category === 'All') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactForm({ name = '', email = '', message = '' }) {
  const errors = {};
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  const trimmedMessage = message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (trimmedMessage.length < 10) {
    errors.message = 'Please include a brief message (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildMailtoHref(recipient, { name = '', email = '', message = '' }) {
  const subject = `Portfolio inquiry from ${name.trim() || 'visitor'}`;
  const body = [
    message.trim(),
    '',
    `From: ${name.trim()}`,
    `Reply-To: ${email.trim()}`,
  ].join('\n');

  const params = new URLSearchParams({ subject, body });
  // Replace '+' with '%20' so email clients display spaces properly.
  return `mailto:${recipient}?${params.toString().replace(/\+/g, '%20')}`;
}

export function resolveInitialTheme(savedTheme, prefersDark) {
  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme;
  }
  return prefersDark ? 'dark' : 'light';
}

export function getNextTheme(currentTheme) {
  return currentTheme === 'dark' ? 'light' : 'dark';
}

export function buildHeatmapWeeks(submissionCalendar = {}, weeksCount = 26, nowDate = new Date()) {
  const byDay = new Map();
  for (const [tsKey, rawCount] of Object.entries(submissionCalendar)) {
    const ts = Number(tsKey);
    const count = Number(rawCount);
    if (!Number.isFinite(ts) || !Number.isFinite(count) || count <= 0) continue;
    const iso = new Date(ts * 1000).toISOString().slice(0, 10);
    byDay.set(iso, (byDay.get(iso) ?? 0) + count);
  }

  const end = new Date(Date.UTC(nowDate.getUTCFullYear(), nowDate.getUTCMonth(), nowDate.getUTCDate()));
  const endDayOfWeek = end.getUTCDay();
  const totalDays = weeksCount * 7;
  const start = new Date(end);
  start.setUTCDate(end.getUTCDate() - (totalDays - 1 - (6 - endDayOfWeek)));

  const weeks = [];
  let cursor = new Date(start);
  for (let w = 0; w < weeksCount; w += 1) {
    const week = [];
    for (let d = 0; d < 7; d += 1) {
      const dateStr = cursor.toISOString().slice(0, 10);
      week.push({
        date: dateStr,
        count: cursor > end ? 0 : (byDay.get(dateStr) ?? 0),
      });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    weeks.push(week);
  }
  return weeks;
}

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function buildHeatmapMonths(submissionCalendar = {}, monthsCount = 12, nowDate = new Date()) {
  const byDay = new Map();
  for (const [tsKey, rawCount] of Object.entries(submissionCalendar)) {
    const ts = Number(tsKey);
    const count = Number(rawCount);
    if (!Number.isFinite(ts) || !Number.isFinite(count) || count <= 0) continue;
    const iso = new Date(ts * 1000).toISOString().slice(0, 10);
    byDay.set(iso, (byDay.get(iso) ?? 0) + count);
  }

  const endYear = nowDate.getUTCFullYear();
  const endMonth = nowDate.getUTCMonth();
  const today = new Date(Date.UTC(endYear, endMonth, nowDate.getUTCDate()));

  const months = [];
  for (let offset = monthsCount - 1; offset >= 0; offset -= 1) {
    const first = new Date(Date.UTC(endYear, endMonth - offset, 1));
    const year = first.getUTCFullYear();
    const month = first.getUTCMonth();
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

    const weeks = [];
    let currentWeek = new Array(first.getUTCDay()).fill(null);

    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateObj = new Date(Date.UTC(year, month, day));
      const dateStr = dateObj.toISOString().slice(0, 10);
      const isFuture = dateObj > today;
      currentWeek.push({
        date: dateStr,
        day,
        count: isFuture ? 0 : (byDay.get(dateStr) ?? 0),
        isFuture,
      });

      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }

    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push(null);
      }
      weeks.push(currentWeek);
    }

    months.push({
      key: `${year}-${String(month + 1).padStart(2, '0')}`,
      label: MONTH_LABELS[month],
      year,
      weeks,
    });
  }

  return months;
}
export function buildProjectsQueryPath(category) {
  const trimmed = typeof category === 'string' ? category.trim() : '';
  if (!trimmed || trimmed.toLowerCase() === 'all') {
    return '/api/projects';
  }
  const params = new URLSearchParams({ category: trimmed });
  return `/api/projects?${params.toString()}`;
}

export function buildCurlCommand(origin, endpointPath, method = 'GET') {
  const base = (origin || '').replace(/\/+$/, '');
  const path = endpointPath.startsWith('/') ? endpointPath : `/${endpointPath}`;
  const url = base ? `${base}${path}` : path;
  const upperMethod = String(method || 'GET').toUpperCase();
  if (upperMethod === 'GET') {
    return `curl -i "${url}"`;
  }
  return `curl -i -X ${upperMethod} "${url}"`;
}

export function countProjectsByCategory(projects, categories) {
  const counts = {};
  for (const cat of categories) {
    counts[cat] = cat === 'All'
      ? projects.length
      : projects.filter((project) => project.category === cat).length;
  }
  return counts;
}

export function buildContactCurlCommand(origin, { name = '', email = '', message = '' } = {}) {
  const base = (origin || '').replace(/\/+$/, '');
  const url = base ? `${base}/api/contact` : '/api/contact';
  const payload = JSON.stringify({
    name: name.trim() || 'Your Name',
    email: email.trim() || 'you@company.com',
    message: message.trim() || 'Hi Rishabh, we have a backend internship opening.',
  });
  const escapedPayload = payload.replace(/'/g, "'\\''");
  return `curl -i -X POST "${url}" -H "Content-Type: application/json" -d '${escapedPayload}'`;
}

