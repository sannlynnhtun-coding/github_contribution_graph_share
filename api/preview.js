const { createElement: h } = require('react');
const { getOptions, getContributions, themes } = require('../lib/preview.cjs');

function createCard({ user, theme }, contributionResult) {
  const palette = themes[theme];
  const children = [
    h('div', { style: { display: 'flex', fontSize: 24, color: palette.muted } }, 'GITHUB CONTRIBUTION GRAPH SHARE'),
    h('div', { style: { display: 'flex', fontSize: 46, marginTop: 26 } }, `@${user}`)
  ];
  if (contributionResult.isSuccess) {
    const { contributions, total } = contributionResult.data;
    children.push(h('div', { style: { display: 'flex', fontSize: 28, marginTop: 12 } }, `${total.toLocaleString('en-US')} contributions in the last year`));
    const offset = new Date(`${contributions[0].date}T00:00:00Z`).getUTCDay();
    const days = Array(offset).fill(null).concat(contributions);
    const columns = [];
    for (let index = 0; index < days.length; index += 7) {
      columns.push(h('div', { key: index, style: { display: 'flex', flexDirection: 'column', gap: 4 } },
        ...days.slice(index, index + 7).map((day, row) => h('div', {
          key: row,
          style: { width: 15, height: 15, borderRadius: 3, backgroundColor: day ? palette.levels[day.level] : 'transparent' }
        }))));
    }
    children.push(h('div', { style: { display: 'flex', gap: 4, marginTop: 42 } }, ...columns));
    children.push(h('div', { style: { display: 'flex', gap: 7, marginTop: 24, alignItems: 'center', color: palette.muted, fontSize: 17 } },
      'Less', ...palette.levels.map((color, index) => h('div', { key: index, style: { width: 15, height: 15, borderRadius: 3, backgroundColor: color } })), 'More'));
  } else {
    children.push(h('div', { style: { display: 'flex', fontSize: 28, marginTop: 36 } }, 'Explore this GitHub contribution graph'));
    children.push(h('div', { style: { display: 'flex', fontSize: 22, marginTop: 16, color: palette.muted } }, 'Live contribution data is temporarily unavailable. Open the link to retry.'));
  }
  children.push(h('div', { style: { display: 'flex', marginTop: 'auto', fontSize: 21, color: palette.muted } }, `${palette.name} theme · Generate and share your activity`));
  return h('div', { style: { display: 'flex', flexDirection: 'column', width: '100%', height: '100%', padding: '54px 64px', backgroundColor: palette.bg, color: palette.text, fontFamily: 'sans-serif' } }, ...children);
}

module.exports = async function preview(request, response) {
  const optionsResult = getOptions(request.url);
  if (!optionsResult.isSuccess) {
    console.info('preview: invalid username; return 400');
    response.statusCode = 400;
    return response.end(optionsResult.error);
  }

  const contributionResult = await getContributions(optionsResult.data.user);
  console.info('preview: contribution lookup', {
    ...optionsResult.data,
    isSuccess: contributionResult.isSuccess,
    outcome: contributionResult.isSuccess ? contributionResult.data.total : contributionResult.error
  });

  const { ImageResponse } = await import('@vercel/og');
  const image = new ImageResponse(createCard(optionsResult.data, contributionResult), { width: 1200, height: 630 });
  const png = Buffer.from(await image.arrayBuffer());
  console.info('preview: PNG ready', { bytes: png.length });
  response.setHeader('Content-Type', 'image/png');
  response.setHeader('Cache-Control', contributionResult.isSuccess
    ? 'public, max-age=300, s-maxage=3600'
    : 'public, max-age=0, s-maxage=30');
  return response.end(png);
};
