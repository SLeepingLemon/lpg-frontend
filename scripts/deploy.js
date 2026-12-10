const REQUIRED = ['VERCEL_TOKEN', 'VERCEL_ORG_ID', 'VERCEL_PROJECT_ID', 'VITE_FIREBASE_API_KEY', 'VITE_API_BASE_URL']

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
const vercel = Bun.spawn([process.execPath, 'x', 'vercel', 'deploy', '--prod', ...buildEnvArgs], {
  stdio: ['inherit', 'inherit', 'inherit'],
})
process.exit(await vercel.exited)
