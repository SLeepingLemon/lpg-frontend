const isPreview = process.argv.includes('--preview')
const REQUIRED = [
  'VERCEL_TOKEN',
  'VERCEL_ORG_ID',
  'VERCEL_PROJECT_ID',
  'VITE_FIREBASE_API_KEY',
  'VITE_API_BASE_URL',
  ...(isPreview ? ['VERCEL_PREVIEW_DOMAIN'] : []),
]

const env = (name) => process.env[name]?.trim() ?? ''

const missing = REQUIRED.filter((name) => !env(name))
if (missing.length) {
  console.error(`Missing in .env: ${missing.join(', ')} (see .env.example)`)
  process.exit(1)
}

const buildEnvArgs = Object.keys(process.env)
  .filter((name) => name.startsWith('VITE_') && env(name))
  .flatMap((name) => ['--build-env', `${name}=${env(name)}`])

// VERCEL_TOKEN, VERCEL_ORG_ID and VERCEL_PROJECT_ID reach the CLI through the inherited environment.
async function vercel(args, stdout = 'inherit') {
  const proc = Bun.spawn([process.execPath, 'x', 'vercel', ...args], { stdin: 'inherit', stdout, stderr: 'inherit' })
  const output = stdout === 'pipe' ? await new Response(proc.stdout).text() : ''
  const code = await proc.exited
  if (code !== 0) process.exit(code)
  return output.trim()
}

if (isPreview) {
  const previewUrl = await vercel(['deploy', ...buildEnvArgs], 'pipe')
  await vercel(['alias', 'set', previewUrl, env('VERCEL_PREVIEW_DOMAIN')])
  console.log(`\nPreview: https://${env('VERCEL_PREVIEW_DOMAIN')}`)
} else {
  await vercel(['deploy', '--prod', ...buildEnvArgs])
}
