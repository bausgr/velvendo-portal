import 'dotenv/config'
import express from 'express'
import { createApp } from './create-app.js'

const app = express()
app.disable('x-powered-by')
app.use(createApp())

// On Vercel the platform calls the exported app itself
if (!process.env.VERCEL) {
  const port = Number(process.env.PORT) || 3000
  app.listen(port, (error) => {
    // Express 5 reports a busy port here rather than throwing
    if (error) throw error
    console.log(`http://localhost:${port}`)
  })
}

export default app
