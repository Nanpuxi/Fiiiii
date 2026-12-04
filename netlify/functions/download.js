/**
 * GET /api/download?key=xxx
 * 登录即可下载。返回 Blobs 的临时签名 URL（默认 60s 有效），前端再跳转。
 */
const { cors, json, fail, getUser, store, readIndex } = require('./lib/store');

exports.handler = async function (event, context) {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: cors(), body: '' };
  }
  if (event.httpMethod !== 'GET') return fail('方法不允许', 405);

  const user = await getUser(event, context);
  if (!user) return fail('请先登录', 401);

  const key = event.queryStringParameters && event.queryStringParameters.key;
  if (!key) return fail('缺少 key', 400);

  const idx = await readIndex();
  const target = idx.files.find(f => f.key === key);
  if (!target) return fail('文件不存在', 404);

  const s = store();
  const meta = await s.getMetadata(key).catch(() => null);
  const url = await s.getSignedUrl(key, { expiresIn: 60 });
  if (!url) return fail('读取失败', 500);

  return json({
    ok: true,
    url,
    name: (meta && meta.name) || target.name,
    size: target.size
  });
};
