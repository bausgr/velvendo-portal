import { config } from 'dotenv'

// Tests empty their database, so .env.test wins over whatever the shell has set
config({ path: '.env.test', quiet: true, override: true })
// Set on purpose: the app prefers it, and the server would otherwise take it from .env
process.env.DATABASE_URL_POOLED = process.env.DATABASE_URL
