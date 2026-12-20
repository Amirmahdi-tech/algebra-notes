import { serve } from './server.mjs'
import { resolve } from 'node:path'
import { existsSync } from 'node:fs'
const root = resolve(import.meta.dirname, '../../dist/offline')
if (!existsSync(resolve(root, 'index.html'))) process.exit(2)
const server = serve(root)
server.on('error', () => process.exit(3))
server.listen(43173, '127.0.0.1')
