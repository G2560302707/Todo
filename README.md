# 日进

## 开发

```bash
npm install
npm run dev
```

## 打包部署（纯静态）

```bash
npm run pack
```

生成 `release/dist.zip`，解压到：

```text
/usr/share/nginx/html/todo/web/
```

Nginx 只需托管静态文件，无需 Node / 数据库。

数据在浏览器本地保存；换环境用页面上的 **导出 / 导入** 备份恢复。
