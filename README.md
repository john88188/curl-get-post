# curl-get-post

一个轻量的 HTTP 请求测试页面：支持 `GET/POST`、自定义 `Headers`、多种 `Body` 格式、一键复制 `curl`、本地 URL 历史管理。

## 运行方式

- 本地 Node 版本：使用 `server.js`
- Cloudflare Workers 版本：使用 `worker.js`

---

## 本地运行（Node.js）

要求：Node.js `>= 18`

```bash
node server.js
```

打开：`http://localhost:3000`

---

## 部署到 Cloudflare Workers

### 1) 准备

- 安装 Node.js（建议 `>= 18`）
- 安装/使用 Wrangler（推荐 `npx wrangler`）
- 已有 Cloudflare 账号并可登录

### 2) 配置文件

项目已包含 `wrangler.jsonc`，关键字段：

- `main: "worker.js"`：Workers 入口文件
- `name: "curl-get-post"`：Worker 名称
- `compatibility_date`：Workers 兼容日期

如需改名，修改 `wrangler.jsonc` 中的 `name`。

### 3) 登录 Cloudflare

```bash
npx wrangler login
```

### 4) 部署

```bash
npx wrangler deploy
```

部署成功后，终端会输出一个 `workers.dev` 地址，直接访问即可。

### 5) 本地预览 Worker（可选）

```bash
npx wrangler dev
```

---

## 常见问题

- `403 / 401`：通常是鉴权信息不对（例如 `Authorization` 的 token 类型或权限不匹配）。
- 按钮无效：先重启服务并浏览器强制刷新（`Ctrl + F5`）清理缓存。
- Workers 部署失败：先确认已登录（`npx wrangler whoami`）且 `wrangler.jsonc` 在项目根目录。

---

## 文件说明

- `server.js`：本地 Node HTTP 服务
- `worker.js`：Cloudflare Workers 入口
- `wrangler.jsonc`：Wrangler 部署配置

## 开源协议

公开的就是没有任何限制，有限制的就不会公开，不做伪君子。

