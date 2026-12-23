'use strict'

const { createServer } = require('node:http')
const { parse } = require('node:url')
const next = require('next')

process.env.NODE_ENV = process.env.NODE_ENV || 'production'

const dir = __dirname
const dev = process.env.NODE_ENV !== 'production'
const hostname = '0.0.0.0'
const isPassenger = typeof global.PhusionPassenger !== 'undefined'
const assignedPort = process.env.PORT
const bindTarget = assignedPort || (isPassenger ? 'passenger' : 3000)

const app = next({
  dev,
  dir,
  hostname,
  port:
    assignedPort && assignedPort !== 'passenger'
      ? Number(assignedPort) || 3000
      : 3000,
})
const handle = app.getRequestHandler()

function attachShutdown(server) {
  const shutdown = (signal) => {
    console.log(`${signal} received, closing Yetiwize frontend`)
    server.close((err) => {
      if (err) {
        console.error('Yetiwize frontend close error:', err.message)
        process.exit(1)
      }
      process.exit(0)
    })
    setTimeout(() => {
      console.error('Yetiwize frontend forced shutdown after timeout')
      process.exit(1)
    }, 10000).unref()
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT', () => shutdown('SIGINT'))
}

app
  .prepare()
  .then(() => {
    const server = createServer((req, res) => {
      handle(req, res, parse(req.url, true))
    })

    server.on('error', (err) => {
      console.error('Yetiwize frontend listen failed:', err.code || err.message)
      process.exit(1)
    })

    const onListen = () => {
      console.log(`Yetiwize frontend listening (node ${process.version})`)
    }

    if (bindTarget === 'passenger') {
      server.listen('passenger', onListen)
    } else {
      server.listen(bindTarget, hostname, onListen)
    }

    attachShutdown(server)
  })
  .catch((err) => {
    console.error(
      'Yetiwize frontend failed to start:',
      err && err.message ? err.message : err,
    )
    process.exit(1)
  })
