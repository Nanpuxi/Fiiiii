/**
 * POST /api/upload  (multipart/form-data: file, dir?)
 * 仅 contributor（正式用户）可调用。单文件 ≤ 4.5MB。
 */
const { cors, json, fail, getUser, isContributor, store, readIndex, writeIndex } = require('./lib/store');

const MAX_BYTES = 4.5 * 1024 * 1024;
const ALLOW_EXT = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx',
  '.txt', '.md', '.zip', '.rar', '.7z', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.csv'];

function safeName(name) {
  return String(name || '')
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/\s+/g, ' ')
    .slice(0, 120);
}

exports.handler = async function (event, context) {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: cors(), body: '' };
  }
  if (event.httpMethod !== 'POST') return fail('方法不允许', 405);

  const user = await getUser(event, context);
  if (!user) return fail('请先登录', 401);
  if (!isContributor(user, process.env)) return fail('仅正式用户可上传', 403);

  let file, dir = '';
  try {
    const multipart = await require('netlify/functions').parseMultipart(event);
    file = multipart.files[0];
    const d = multipart.fields.find(f => f.name === 'dir');
    dir = d ? d.value : '';
  } catch (e) {
    return fail('请使用表单上传', 400);
  }
  if (!file) return fail('没有选择文件', 400);
  if (file.size > MAX_BYTES) return fail('文件超过 4.5MB，请压缩后再传', 413);

  const name = safeName(file.filename);
  const ext = (name.match(/\.[^.]+$/) || [''])[0].toLowerCase();
  if (ALLOW_EXT.length && ALLOW_EXT.indexOf(ext) < 0) {
    return fail('不支持的文件格式：' + ext, 415);
  }

  const key = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}/${name}`;
  const s = store();

  // Blobs 以 base64 存放二进制
  const b64 = file.content.toString('base64');
  await s.set(key, b64, { metadata: { type: file.type || '', name, dir } });

  const idx = await readIndex();
  idx.files.push({
    key,
    name,
    dir: dir.replace(/[\\/]/g, ''),
    size: file.size,
    type: file.type || '',
    uploadedBy: user.email,
    uploadedAt: new Date().toISOString()
  });
  await writeIndex(idx);

  return json({ ok: true, message: '上传成功', key, name });
};
