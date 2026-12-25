const fs = require('node:fs');
const path = require('node:path');
const { getOptions, getMetadata } = require('../lib/preview.cjs');

module.exports = function share(request, response) {
  const optionsResult = getOptions(request.url);
  if (!optionsResult.isSuccess) {
    console.info('share: invalid username; return 400');
    response.statusCode = 400;
    response.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return response.end(optionsResult.error);
  }

  const html = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
  const page = html.replace(/<title>[\s\S]*?<\/title>/, getMetadata(optionsResult.data));
  console.info('share: metadata ready', optionsResult.data);
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300');
  return response.end(page);
};
