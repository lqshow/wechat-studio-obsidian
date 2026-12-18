#!/usr/bin/env node
import { builtinModules } from 'node:module'
import { copyFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const DIST_IMAGE_OPS = join(ROOT, 'dist/image-ops.mjs')
const DIST_WEBP_OPS = join(ROOT, 'dist/webp-ops.mjs')

const imageOpsSourcePlugin = {
  name: 'obsidian-image-ops-source',
  setup(b) {
    b.onResolve({ filter: /(?:image|webp)-ops\.mjs$/ }, args => {
      if (!args.resolveDir) return undefined
      const target = resolve(args.resolveDir, args.path)
      if (target === DIST_IMAGE_OPS) return { path: join(ROOT, 'src/image-ops.js') }
      if (target === DIST_WEBP_OPS) return { path: join(ROOT, 'src/webp-ops.js'), namespace: 'file' }
      return undefined
    })
  },
}

await build({
  entryPoints: [join(ROOT, 'obsidian/main.js')],
  outfile: join(ROOT, 'main.js'),
  bundle: true,
  format: 'cjs',
  platform: 'node',
  target: 'chrome120',
  external: ['obsidian', 'electron', ...builtinModules, ...builtinModules.map(m => `node:${m}`)],
  plugins: [imageOpsSourcePlugin],
  loader: { '.wasm': 'binary' },
  preserveSymlinks: true,
  absWorkingDir: ROOT,
  logLevel: 'warning',
})
copyFileSync(join(ROOT, 'obsidian/styles.css'), join(ROOT, 'styles.css'))
