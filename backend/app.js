import app from './src/app.js'

const passenger = globalThis.PhusionPassenger
const isPassenger = typeof passenger !== 'undefined'
const assignedPort = process.env.PORT

function attachShutdown(server) {
  const shutdown = (signal) => {
    console.log(`${signal} received, closing GoCart API`)

    server.close((err) => {
      if (err) {
        console.error('GoCart API close error:', err.message)
        process.exit(1)
      }

      process.exit(0)
    })

    setTimeout(() => {
      console.error('GoCart API forced shutdown after timeout')
      process.exit(1)
    }, 10000).unref()
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT', () => shutdown('SIGINT'))
}

if (isPassenger || assignedPort) {
  const bindTarget = assignedPort || 'passenger'

  const server = app.listen(bindTarget, () => {
    console.log(`GoCart API listening (${isPassenger ? 'Passenger' : 'PORT'}, node ${process.version})`)
  })

  server.on('error', (err) => {
    console.error('GoCart API listen failed:', err.code || err.message)
    process.exit(1)
  })

  attachShutdown(server)
}

export default app
