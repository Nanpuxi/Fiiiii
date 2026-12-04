# 📁 文件库（Netlify 版）

零成本、国内可直连的私有文件库。Netlify 托管页面 + Identity 登录 + Functions 接口 + Blobs 存文件。

## 功能

- 邮箱注册 / 登录（Netlify Identity，免费版无限用户）
- 角色权限：`user` 只能下载，`contributor`（正式用户）可上传、删除
- 邀请码注册即成为正式用户
- 文件列表、搜索、下载、删除
- 拖拽上传，单文件 ≤ 4.5MB
- 完全响应式，手机可用

## 目录

```
nanpuxi-files/
├── netlify.toml            # 构建与路由配置
├── package.json
├── public/
│   └── index.html          # 前端页面（零依赖单文件）
└── netlify/
    └── functions/
        ├── lib/
        │   └── store.js    # Blobs 读写 + 权限校验公共逻辑
        ├── files.js        # GET  /api/files        列文件
        ├── upload.js       # POST /api/upload       上传
        └── delete.js       # POST /api/delete       删除
```

## 部署步骤

1. 新建 GitHub 仓库，把本目录内容推上去
2. 打开 [app.netlify.com](https://app.netlify.com) → Import from Git → 选该仓库
3. Deploy 完成后进 **Site configuration → Identity → Enable Identity**
   - Registration：**Open**（允许注册）
   - 关掉 **Allow signups without invite**？  → 保持 **Invite only** 之外的 **Open** 即可
4. **Site configuration → Environment variables** 加两个变量：
   - `INVITE_CODE` = 你自己的邀请码
   - `ADMIN_EMAILS` = 你的邮箱（逗号分隔，这些人自动成为 contributor）
5. 触发一次 Redeploy，让环境变量生效
6. 进站点设置点 **Make public**（否则别人访问会要求登录 Netlify 账号）
7. 绑定域名：`Domain management → Custom domains → Add` 填 `ho.nanpuxi.top`
   - Cloudflare DNS 加一条 `ho` CNAME → `你的站名.netlify.app`，**灰云（DNS only）**
8. 让别人**关掉 VPN** 打开 `https://ho.nanpuxi.top` 测试

## 成本提醒

免费版每月 300 积分：带宽 20 积分/GB。文件被下载会持续扣带宽，
**一个 100MB 文件被下约 150 次，当月额度就见底，站点会停。**
前期控制单文件体积、别放视频。量大后把 Blobs 换成腾讯云 COS 香港桶。

## 从旧版迁移

旧仓库根目录的 `users.json` / `sessions.json` / `owners.json` 是明文密码且在公开仓库，
**务必删除并加进 .gitignore**，旧 GitHub Token 也要撤销重建。
