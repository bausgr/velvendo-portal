import { config } from 'dotenv'

// Tests use the disposable database from .env.test (git-ignored). Values already set in the shell are kept.
config({ path: '.env.test', quiet: true })
