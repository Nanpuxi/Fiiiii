/**
 * GET /api/files?dir=xxx
 * 登录即可调用，返回文件列表（不含文件内容）
 */
const { cors, json, fail, getUser, readIndex } = require('./lib/store');

exports.handler = async function (event, context) {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: cors(), body: '' };
  }
  if (event.httpMethod !== 'GET') return fail('方法不允许', 405);

  const user = await getUser(event, context);
  if (!user) return fail('请先登录', 401);

  const dir = (event.queryStringParameters && event.queryStringParameters.dir) || '';
  const idx = await readIndex();

  const files = idx.files
    .filter(f => !dir || (f.dir || '') === dir)
    .map(f => ({
      name: f.name,
      dir: f.dir || '',
      size: f.size,
      type: f.type || '',
      uploadedBy: f.uploadedBy || '',
      uploadedAt: f.uploadedAt || '',
      key: f.key
    }))
    .sort((a, b) => (b.uploadedAt || '').localeCompare(a.uploadedAt || ''));

  const dirs = Array.from(new Set(idx.files.map(f => f.dir || ''))).filter(Boolean);

  return json({ ok: true, dirs, files, email: user.email });
};
