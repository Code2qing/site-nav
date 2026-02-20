# Cloudflare Pages 发布流程

本项目是纯静态站点（无构建步骤）。推荐使用 **Git 集成自动发布**，本地改完后只需要 `git push`。

## 一次性配置
1. 将 `personal-site-hub` 初始化为 Git 仓库并推送到 GitHub/GitLab：
```bash
git init
git add .
git commit -m "chore: init site hub"
git branch -M main
git remote add origin <你的仓库地址>
git push -u origin main
```
2. 在 Cloudflare Dashboard 进入 `Workers & Pages` -> `Create` -> `Pages` -> `Connect to Git`。
3. 选择该仓库，构建配置填写：
- `Framework preset`: `None`
- `Build command`: 留空（或 `echo "no build"`）
- `Build output directory`: `.`
4. 完成后会得到 `*.pages.dev` 域名。

## 日常更新（本地改完直接推送）
```bash
cd /Users/qingjl/Code/personal-site-hub
git add .
git commit -m "feat: update site links"
git push origin main
```
推送后 Cloudflare Pages 会自动触发新部署。

## 推荐分支策略
- `main`: 生产环境
- `preview/*` 或 PR 分支：预览环境（Cloudflare 会自动生成预览 URL）

## 可选：绑定自定义域名
1. Cloudflare Pages 项目 -> `Custom domains`
2. 添加域名并按提示完成 DNS 记录
3. 等待证书签发完成即可上线
