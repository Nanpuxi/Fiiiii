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
