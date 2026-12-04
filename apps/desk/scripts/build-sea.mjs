import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { setDefaultResultOrder } from 'node:dns'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { build } from 'esbuild'
import { inject } from 'postject'

if (!['x64', 'arm64'].includes(process.arch)) {
  throw new Error(`Unsupported Windows architecture: ${process.arch}. Expected x64 or arm64.`)
}

const version = process.version
const binaryPath = `win-${process.arch}/node.exe`
const releaseUrl = `https://nodejs.org/download/release/${version}`
setDefaultResultOrder('ipv4first')
const [binaryResponse, checksumsResponse] = await Promise.all([
  fetch(`${releaseUrl}/${binaryPath}`, { signal: AbortSignal.timeout(120_000) }),
  fetch(`${releaseUrl}/SHASUMS256.txt`, { signal: AbortSignal.timeout(120_000) }),
])
if (!binaryResponse.ok || !checksumsResponse.ok) {
  throw new Error(`Unable to download Node.js ${version} for Windows ${process.arch} from ${releaseUrl}.`)
}

const binary = Buffer.from(await binaryResponse.arrayBuffer())
const checksum = (await checksumsResponse.text())
  .split(/\r?\n/)
  .map((line) => line.trim().split(/\s+/))
  .find(([, name]) => name === binaryPath)?.[0]
if (!checksum || createHash('sha256').update(binary).digest('hex') !== checksum) {
  throw new Error(`SHA-256 verification failed for ${binaryPath} in Node.js ${version}.`)
}
await writeFile('build/node.exe', binary)

await build({
  entryPoints: ['build/main.js'],
  outfile: 'build/sea.cjs',
  bundle: true,
  platform: 'node',
  format: 'cjs',
  // Optional Nest integrations are not used by the standalone context.
  external: [
    'class-transformer',
    'class-validator',
    '@nestjs/microservices',
    '@nestjs/microservices/*',
    '@nestjs/websockets',
    '@nestjs/websockets/*',
  ],
})

await writeFile(
  'build/sea-config.json',
  JSON.stringify({ main: 'build/sea.cjs', output: 'build/sea.blob', useSnapshot: false, useCodeCache: false })
)
execFileSync(process.execPath, ['--experimental-sea-config', 'build/sea-config.json'], { stdio: 'inherit' })
await copyFile('build/node.exe', 'build/desk.exe')
await inject('build/desk.exe', 'NODE_SEA_BLOB', await readFile('build/sea.blob'), {
  sentinelFuse: 'NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2',
})
await mkdir('dist', { recursive: true })
await copyFile('build/desk.exe', 'dist/desk.exe')
