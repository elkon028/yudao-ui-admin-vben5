import express from 'express'

const app = express()

app.get('/', (_req, res) => {
  res.send('change me to see updates, express~!')
})

app.get('/ip', async (_req, res) => {
  const resp = await fetch('https://get.geojs.io/v1/ip.json')
  const json = await resp.json()
  res.json(json)
})

if (import.meta.env.PROD) {
  app.listen(3000)
}

export const sfuApp = app
