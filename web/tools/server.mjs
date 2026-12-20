import { createServer } from 'node:http'
import { readFile, realpath } from 'node:fs/promises'
import { join, extname, relative, isAbsolute } from 'node:path'
const mime = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.html': 'text/html; charset=utf-8',
}
export function serve(root, base = '/') {
  return createServer(async (req, res) => {
    const end = (code) => {
      res.writeHead(code)
      res.end()
    }
    if (!['GET', 'HEAD'].includes(req.method)) return end(405)
    if (req.headers.host !== '127.0.0.1:' + req.socket.localPort || !req.url.startsWith(base))
      return end(404)
    const file = req.url.split('?')[0].slice(base.length) || 'index.html'
    if (file !== 'index.html' && !/^assets\/[\w.-]+$/.test(file)) return end(404)
    const type = mime[extname(file)]
    if (!type) return end(404)
    try {
      const path = await realpath(join(root, file))
      const rel = relative(await realpath(root), path)
      if (isAbsolute(rel) || rel.startsWith('..')) return end(404)
      const data = await readFile(path)
      res.writeHead(200, {
        'Content-Type': type,
        'Content-Length': data.length,
        'Cache-Control': 'no-cache',
        'X-Algebra-Reader': 'part3',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy':
          "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'",
      })
      res.end(data)
    } catch {
      end(404)
    }
  })
}
