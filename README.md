# PURRFECT 官网与选款后台

这是一个可部署到阿里云轻量应用服务器的官网系统，包含：

- 白底黑字高端极简官网首页
- 公司新闻栏目，支持后台上传新闻图片
- MONSTER PET TREATS | 野味怪兽、TAILS&ME、WAG WAGGIE、大福满满（代理）四个产品品牌展示
- 产品瀑布流：电脑端四列，手机端两列
- 产品规格下拉、数量选择、选款单、复制微信询价内容
- 产品图和新闻图右键/拖拽保护
- 页面最底部右下方管理员入口
- 后台更新后，前台通过服务器数据同步

## 本地运行

需要 Node.js 18 或以上。

```bash
npm start
```

打开：

- 前台：http://localhost:3000
- 后台：http://localhost:3000/admin.html

后台默认账号：

- 用户名：`admin`
- 密码：`198887`

正式上线建议用环境变量修改后台账号密码：

```bash
ADMIN_USER=你的账号 ADMIN_PASSWORD=你的强密码 npm start
```

Windows PowerShell 示例：

```powershell
$env:ADMIN_USER="你的账号"
$env:ADMIN_PASSWORD="你的强密码"
npm start
```

## 数据和图片

- 官网数据保存在 `data/site-data.json`
- 后台上传图片保存在 `uploads/`
- 前台每 15 秒自动拉取一次服务器数据，窗口重新获得焦点时也会刷新
- 如果部署平台支持持久磁盘，设置环境变量 `STORAGE_DIR` 后，数据会保存在 `STORAGE_DIR/data`，图片会保存在 `STORAGE_DIR/uploads`

## 更省事的外网平台部署

如果不想自己配置 Nginx、防火墙和 SSH，可以选择 Railway、Render、Zeabur 这类能运行 Node.js 服务的平台。

部署时需要设置：

```text
Start Command: npm start
PORT: 平台通常会自动提供
ADMIN_USER: 你的后台账号
ADMIN_PASSWORD: 你的后台密码
STORAGE_DIR: 平台持久磁盘挂载目录，例如 /data 或 /app/storage
```

注意：一定要开通平台的持久磁盘/Volume，否则后台上传图片和后台保存的数据可能会在重新部署后丢失。

## Netlify 部署

Netlify 不能直接运行本项目的 `server.js`，所以项目内已额外加入 Netlify Functions 版本的后台接口。

Netlify 推荐用 GitHub 仓库部署，不建议只用拖拽 ZIP。拖拽 ZIP 通常只适合静态网页，后台 Functions 和依赖安装容易缺失。

Netlify 设置：

```text
Build command: npm run build
Publish directory: .
Functions directory: netlify/functions
```

环境变量：

```text
ADMIN_USER=你的后台账号
ADMIN_PASSWORD=你的后台密码
SESSION_SECRET=任意一串长密码
```

后台数据和上传图片会保存到 Netlify Blobs。

部署后可先测试：

```text
https://你的Netlify域名/api/site
```

如果能看到包含 `PURRFECT`、`products`、`news` 的 JSON，说明后台接口已经生效。

## 阿里云上线建议

推荐使用阿里云轻量应用服务器：

1. 购买轻量应用服务器，系统可选 Ubuntu。
2. 安装 Node.js 18 或以上。
3. 上传本项目文件到服务器。
4. 在项目目录执行 `npm start` 测试。
5. 用 PM2 托管进程。
6. 用 Nginx 反向代理到本服务端口。
7. 绑定域名并配置 HTTPS。
8. 如果服务器在中国内地，按阿里云备案流程完成 ICP 备案后再正式绑定访问。

## 注意

右键保护只能阻止普通用户在页面上右键保存或拖拽图片，不能从技术上彻底防止截图、浏览器开发者工具或网络抓取。正式商业图片建议同时使用低清展示图、水印、版权声明和访问日志。
