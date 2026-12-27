import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createServer} from 'vite'

// Run the debug binary directly so the Tauri CLI cannot start its own watcher.
const server = await createServer({mode:'polling'})
try {
  await server.listen()
  server.printUrls()
  const cargo = spawn('cargo', ['run'], {cwd:new URL('../src-tauri/', import.meta.url), stdio:'inherit'})
  const stop = () => cargo.kill('SIGTERM')
  process.once('SIGINT', stop)
  process.once('SIGTERM', stop)
  const [code] = await once(cargo, 'exit')
  process.exitCode = code ?? 1
} finally {
  await server.close()
}
