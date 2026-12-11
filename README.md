# 我的小站

纯静态网站：没有后端、没有数据库、没有构建步骤。双击 `index.html` 就能看效果，改完直接上传。

## 目录结构

```
Marinweb/
├── index.html          首页（项目列表）
├── style.css           首页样式
└── apps/
    └── snake/          一个项目 = 一个文件夹
        ├── index.html
        ├── game.css
        └── game.js
```

## 加一个新项目（3 步）

1. 复制 `apps/snake/` 整个文件夹，改名成你的项目，比如 `apps/maze/`
2. 改里面的 `index.html` / css / js。保持**相对路径**（`../../index.html` 是返回首页的链接）
3. 打开首页 `index.html`，把那张 `<a class="card">…</a>` 整段复制一份，改这几处：

```html
<a class="card" href="apps/maze/index.html">
  <div class="thumb thumb-snake" aria-hidden="true">🧩</div>   <!-- 换 emoji -->
  <div class="card-body">
    <h2>迷宫</h2>
    <p>一句话说清这是什么。</p>
    <span class="tag">游戏 · Canvas</span>
  </div>
</a>
```

小提示：
- 链接写成 `apps/xxx/index.html`，不要写成 `apps/xxx/`：线上服务器会自动找 index.html，但双击本地文件时浏览器只会列出文件夹内容
- 每个项目自带样式，互不干扰；不要改 `style.css` 去迁就单个项目
- 想加缩略图就放一张 `cover.png`，把 `.thumb` 里的 emoji 换成 `<img src="xx/cover.png" alt="">`

## 本地预览

- 直接双击 `index.html` 即可。本站没有模块化脚本和 fetch，链接也都指向具体的 `.html` 文件，所以 `file://` 下能一路点进去
- 想更接近线上的样子，在 `D:\Marinweb` 目录里起个本地服务：

```powershell
python -m http.server 8080
# 或者：npx serve .
```

然后访问 http://localhost:8080

## 上线（三条路，按省事排序）

**A. 拖拽上传（最快，10 分钟）**
Cloudflare Pages → Create project → Direct Upload，把 `D:\Marinweb` 文件夹拖进去。以后改完重新拖一次。
国内访问不算稳，适合先上线看看效果。

**B. 命令行部署（比 A 快，能自动化）**

```powershell
npx wrangler pages deploy . --project-name=my-site
```

**C. 国内访问最稳（要备案）**
阿里云 OSS 或腾讯云 COS → 开「静态网站托管」→ 上传文件 → 绑定自己域名。
国内速度最好，但绑定域名需要 ICP 备案，一般 1–2 周。不绑域名可以先用平台给的测试域名。

## 几个容易踩的坑

- **目录链接本地打不开**：`href="apps/xxx/"` 这种写法，线上会自动找 `index.html`，但双击本地文件时浏览器只会列出文件夹。统一写 `apps/xxx/index.html` 最稳
- **路径别用绝对路径**：`/apps/snake/` 在子目录部署时会 404，统一用相对路径
- **文件名大小写**：Windows 不敏感、Linux 敏感，`Game.js` 和 `game.js` 上线后会挂
- **缓存**：静态文件会被 CDN 缓存，改了样式没生效先按 `Ctrl+F5` 强刷
- **保存进度**：需要记成绩、存档就用 `localStorage`，换设备不同步；真需要跨设备就得后端了
- **微信小程序 ≠ 网页**：微信小程序不能直接塞进静态网站里。能放的是它的网页版 / H5 小游戏，或者你自己写的 HTML 小工具

## 以后可能想加的东西

- 文章 / 笔记：接 Astro 或 VitePress，把 `apps/` 当静态资源塞进去
- 自定义域名 + HTTPS：Cloudflare 免费给，OSS/COS 也支持上传证书
- 访问统计：Cloudflare Web Analytics 或 Umami，一段脚本搞定
