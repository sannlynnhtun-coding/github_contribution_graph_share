const themes = require('../themes.js');

const SITE_URL = 'https://github-contribution-graph-share.vercel.app';
const DEFAULT_USER = 'sannlynnhtun-coding';

function getOptions(requestUrl) {
  const url = new URL(requestUrl, SITE_URL);
  const user = (url.searchParams.get('user') || DEFAULT_USER).trim().replace(/^@/, '');
  if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(user) || user.includes('--')) {
    return { isSuccess: false, error: 'Enter a valid GitHub username.' };
  }
  const requestedTheme = url.searchParams.get('theme');
  const theme = Object.hasOwn(themes, requestedTheme) ? requestedTheme : 'github';
  return { isSuccess: true, data: { user, theme } };
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function getMetadata({ user, theme }) {
  const params = new URLSearchParams({ user, theme });
  const url = `${SITE_URL}/?${params}`;
  const image = `${SITE_URL}/api/preview?${params}`;
  const title = `@${user}'s GitHub Contribution Graph`;
  const description = `See @${user}'s GitHub contributions over the last year in the ${themes[theme].name} theme. Generate and share your own contribution graph card.`;
  const tags = {
    description,
    'og:type': 'website',
    'og:site_name': 'GitHub Contribution Graph Share',
    'og:title': title,
    'og:description': description,
    'og:url': url,
    'og:image': image,
    'og:image:secure_url': image,
    'og:image:type': 'image/png',
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': `GitHub contribution graph for @${user}`,
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': image,
    'twitter:image:alt': `GitHub contribution graph for @${user}`
  };
  return `<title>${escapeHtml(title)}</title>\n<link rel="canonical" href="${escapeHtml(url)}">\n` +
    Object.entries(tags).map(([key, value]) =>
      `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${escapeHtml(value)}">`
    ).join('\n');
}

async function getContributions(user) {
  try {
    const response = await fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(user)}?y=last`, {
      signal: AbortSignal.timeout(7000)
    });
    if (!response.ok) return { isSuccess: false, error: `Contribution provider returned ${response.status}.` };
    const data = await response.json();
    if (!Array.isArray(data.contributions) || !data.contributions.length || data.contributions.length > 371) {
      return { isSuccess: false, error: 'Contribution data is unavailable.' };
    }
    let previousDate = 0;
    for (const day of data.contributions) {
      const date = Date.parse(`${day.date}T00:00:00Z`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day.date) || !Number.isFinite(date) ||
          date <= previousDate || (previousDate && date - previousDate !== 86400000) ||
          !Number.isSafeInteger(day.count) || day.count < 0 ||
          !Number.isInteger(day.level) || day.level < 0 || day.level > 4) {
        return { isSuccess: false, error: 'Contribution provider returned invalid data.' };
      }
      previousDate = date;
    }
    const total = data.contributions.reduce((sum, day) => sum + day.count, 0);
    return { isSuccess: true, data: { contributions: data.contributions, total } };
  } catch (error) {
    return { isSuccess: false, error: error.name === 'TimeoutError' ? 'Contribution provider timed out.' : 'Could not load contribution data.' };
  }
}

module.exports = { getOptions, getMetadata, getContributions, themes };
