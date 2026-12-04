// 轻量语法自检：对所有 .js 文件做语法解析，不做构建
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const roots = ['netlify/functions', 'scripts'];
let files = [];
function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p);
    else if (name.endsWith('.js')) files.push(p);
  }
}
roots.forEach(walk);

let bad = 0;
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  try {
    // 用模块包装方式检测语法（CommonJS）
    vm.runInNewContext(src, { module: {}, exports: {}, require: () => ({}), process: { env: {} }, Buffer, console }, { timeout: 2000 });
    console.log('✅ ' + f);
  } catch (e) {
    // 只关心语法错误，运行时的 require 报错忽略
    if (e instanceof SyntaxError) {
      console.log('❌ ' + f + '  →  ' + e.message);
      bad++;
    } else {
      console.log('✅ ' + f + '（语法通过，运行时依赖跳过）');
    }
  }
}
console.log(bad === 0 ? '\n语法检查通过（共 ' + files.length + ' 个 .js 文件）' : '\n有 ' + bad + ' 个文件语法错误');
process.exit(bad === 0 ? 0 : 1);
