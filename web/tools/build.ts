import { build } from 'vite'
import { resolve } from 'node:path'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
const licenses = ['react', 'react-dom', 'scheduler', 'lucide-react', 'three', 'katex', 'marked']
  .map((name) => name + '\n\n' + readFileSync(resolve('node_modules', name, 'LICENSE'), 'utf8'))
  .join('\n\n')
for (const mode of ['offline', 'pages']) {
  await build({ mode })
  const root = resolve('../dist', mode)
  const files = readdirSync(root, { recursive: true, encoding: 'utf8', withFileTypes: true }).filter((d) =>
    d.isFile(),
  )
  for (const file of files) {
    if (!/\.(js|css|html|ttf|woff2?|svg)$/.test(file.name)) throw Error(file.name)
    if (mode === 'pages' && /\.(js|css|html)$/.test(file.name)) {
      const s = readFileSync(resolve(file.parentPath, file.name), 'utf8')
      if (
        /(?:Resources|work|local)[/\\](?:exercises|topics|ocr|jobs|sources)|[A-Z]:\\\\Users\\\\|\.djvu|\.pdf\b/i.test(
          s,
        )
      )
        throw Error('Private asset in ' + file.name)
    }
  }
  writeFileSync(resolve(root, 'THIRD-PARTY.txt'), licenses)
  console.log(mode, files.length + 1, 'files')
}
