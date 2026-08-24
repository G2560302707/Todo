/**
 * 打包纯静态 dist，供 Nginx 部署
 * npm run pack
 */
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DIST = path.join(ROOT, 'dist')
const OUT_DIR = path.join(ROOT, 'release', 'web')
const ZIP_PATH = path.join(ROOT, 'release', 'dist.zip')

function rm(p) {
  if (fs.existsSync(p)) fs.rmSync(p, { recursive: true, force: true })
}

function mkdir(p) {
  fs.mkdirSync(p, { recursive: true })
}

function copyDir(src, dest) {
  mkdir(dest)
  for (const name of fs.readdirSync(src)) {
    const from = path.join(src, name)
    const to = path.join(dest, name)
    if (fs.statSync(from).isDirectory()) copyDir(from, to)
    else fs.copyFileSync(from, to)
  }
}

console.log('构建…')
execSync('npm run build', { cwd: ROOT, stdio: 'inherit' })

console.log('组装…')
rm(path.join(ROOT, 'release'))
copyDir(DIST, OUT_DIR)

fs.writeFileSync(
  path.join(ROOT, 'release', '部署说明.txt'),
  `日进 — 静态部署（仅 dist）

1. 把 dist.zip 解压到挂载目录：
   /usr/share/nginx/html/todo/web/

   解压后应能看到 index.html、assets/

2. Nginx 示例（对外端口自定，如 8000）：

   server {
       listen 8000;
       root /usr/share/nginx/html/todo/web;
       index index.html;
       location / {
           try_files $uri $uri/ /index.html;
       }
   }

3. 数据存在浏览器本地；换电脑/浏览器请用页面上的「导出 / 导入」备份。
`,
  'utf8',
)

console.log('压缩…')
rm(ZIP_PATH)
if (process.platform === 'win32') {
  const ps = `Compress-Archive -Path '${OUT_DIR.replace(/'/g, "''")}\\*' -DestinationPath '${ZIP_PATH.replace(/'/g, "''")}' -Force`
  execSync(`powershell -NoProfile -Command "${ps}"`, { stdio: 'inherit' })
} else {
  execSync(`zip -r "${ZIP_PATH}" .`, { cwd: OUT_DIR, stdio: 'inherit' })
}

console.log(`完成: ${ZIP_PATH} (${Math.round(fs.statSync(ZIP_PATH).size / 1024)} KB)`)
console.log('解压到 /usr/share/nginx/html/todo/web/ 即可')
