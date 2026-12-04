/**
 * POST /api/delete  { key }
 * 仅 contributor 可调用；只能删自己传的，或管理员可删任意
 */
const { cors, json, fail, getUser, isContributor, store, readIndex, writeIndex } = require('./lib/store');

exports.handler = async function (event, context) {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: cors(), body: '' };
  }
  if (event.httpMethod !== 'POST') return fail('方法不允许', 405);

  const user = await getUser(event, context);
  if (!user) return fail('请先登录', 401);
  if (!isContributor(user, process.env)) return fail('仅正式用户可删除', 403);

  let body;
  try { body = JSON.parse(event.body || '{}'); } catch (e) { return fail('参数错误', 400); }
  const { key } = body;
  if (!key) return fail('缺少 key', 400);

  const idx = await readIndex();
  const target = idx.files.find(f => f.key === key);
  if (!target) return fail('文件不存在', 404);
  if (target.uploadedBy !== user.email && !isContributor(user, process.env)) {
    return fail('只能删除自己上传的文件', 403);
  }

  const s = store();
  await s.delete(key);
  idx.files = idx.files.filter(f => f.key !== key);
  await writeIndex(idx);

  return json({ ok: true, message: '已删除' });
};
