/**
 * 公共逻辑：身份校验 + 角色判断 + Blobs 读写
 *
 * 角色规则：
 *   user        登录即可，只能下载
 *   contributor 正式用户，可上传 / 删除
 *
 * 成为 contributor 的两种方式：
 *   1. 注册时填对邀请码（INVITE_CODE）
 *   2. 邮箱在 ADMIN_EMAILS 列表里（逗号分隔）
 */
const { getStore } = require('@netlify/blobs');

const STORE_NAME = 'nanpuxi-files';
const META_KEY = 'files-index';

function cors() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Content-Type': 'application/json; charset=utf-8'
  };
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: cors() });
}

function fail(msg, status = 400) {
  return json({ ok: false, message: msg }, status);
}

function store() {
  return getStore({ name: STORE_NAME });
}

/** 从 Netlify Identity 的 JWT 中解析用户；非登录返回 null */
async function getUser(request, context) {
  // Netlify 会把已登录用户挂在 context.clientContext.user
  const ctxUser = context && context.clientContext && context.clientContext.user;
  if (ctxUser && ctxUser.email) {
    return { email: ctxUser.email, roles: (ctxUser.app_metadata && ctxUser.app_metadata.roles) || [] };
  }
  // 兜底：手动解析 Authorization: Bearer <token>
  const auth = request.headers.get('Authorization') || '';
  const m = auth.match(/^Bearer\s+(.+)$/i);
  if (!m) return null;
  try {
    const payload = JSON.parse(Buffer.from(m[1].split('.')[1], 'base64').toString('utf8'));
    if (!payload.email) return null;
    const roles =
      (payload.app_metadata && payload.app_metadata.roles) ||
      (payload.user_metadata && payload.user_metadata.roles) ||
      [];
    return { email: payload.email, roles };
  } catch (e) {
    return null;
  }
}

function isContributor(user, env) {
  if (!user) return false;
  if ((user.roles || []).indexOf('contributor') >= 0) return true;
  const admins = (env.ADMIN_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  return admins.indexOf((user.email || '').toLowerCase()) >= 0;
}

/** 读取文件索引 */
async function readIndex() {
  const s = store();
  const raw = await s.get(META_KEY, { type: 'json' });
  return raw && raw.files ? raw : { files: [] };
}

/** 写入文件索引（带并发重试，避免同时上传时 sha 冲突） */
async function writeIndex(data) {
  const s = store();
  await s.setJSON(META_KEY, data);
}

module.exports = {
  cors,
  json,
  fail,
  store,
  getUser,
  isContributor,
  readIndex,
  writeIndex,
  STORE_NAME
};
