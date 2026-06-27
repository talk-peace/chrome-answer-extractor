# 答案提取工具

> 一键复制网页中所有答案内容的 Chrome 扩展

## 能解决什么问题

在知乎等问答网站上浏览时，经常遇到以下困扰：

- 一个问题下有**多个优质回答**，需要逐条复制，效率很低
- 想把多个答案整理成笔记时，反复切换、手动复制非常繁琐
- 网站的选中/复制有时受限，无法快速提取纯文本

**答案提取工具**通过注入悬浮按钮，一键提取页面中所有答案文本并写入剪贴板，让内容整理从"繁琐"变"即时"。

---

## 功能特性

- 📋 **一键复制**：点击页面右下角悬浮按钮，自动提取所有答案文本
- 🌐 **全站通用**：注入所有 HTTP/HTTPS 页面，不限于特定网站
- ✅ **状态反馈**：复制成功显示「已复制」，未找到内容时提示「未找到答案内容」
- ⚡ **热更新**：开发模式下修改代码自动重建，无需手动刷新

---

## 技术栈

| 技术 | 版本 |
|------|------|
| React | 19 |
| TypeScript | 5.8 |
| Vite | 6 |
| Turborepo | 2.5 |
| Tailwind CSS | 3.4 |
| pnpm | 10.11 |
| Chrome Extension Manifest | V3 |

---

## 快速开始

### 环境要求

- Node.js >= 22.15.1
- pnpm >= 10

### 安装与运行

```bash
# 安装依赖
pnpm install

# 开发模式（自动构建，支持热更新）
pnpm dev

# 生产构建
pnpm build
```

### 加载到 Chrome

1. 打开 `chrome://extensions/`
2. 开启右上角「**开发者模式**」
3. 点击「**加载已解压的扩展程序**」
4. 选择项目根目录下的 **`dist/`** 文件夹

---

## 项目结构（核心文件）

```
chrome-extension-boilerplate-react-vite/
├── pages/
│   └── content-ui/
│       └── src/matches/all/
│           └── App.tsx          ← 悬浮按钮 UI（注入所有网页）
├── chrome-extension/
│   └── manifest.ts              ← 扩展权限与注入规则
└── dist/                        ← 构建产物（加载到 Chrome 的目录）
```

---

## 自定义答案选择器

默认抓取页面中的 `.RichContent-inner` 元素（知乎答案正文）。

如需适配其他网站，修改 `pages/content-ui/src/matches/all/App.tsx` 中的：

```ts
const ANSWER_SELECTOR = '.RichContent-inner';
```

改为目标网站答案容器的 CSS 类名即可。

---

## 基于

本项目基于 [chrome-extension-boilerplate-react-vite](https://github.com/Jonghakseo/chrome-extension-boilerplate-react-vite) 开源脚手架二次开发。
