/* eslint-disable no-console */
import express from 'express'
import cors from 'cors'
import path from 'path'

import { initializeDatabase } from './db'
import config from './config'
import { userRouter } from './routes/user'
import { technologyRouter } from './routes/technology'
import { candidatesRoutes } from './routes/candidates'
import { experienceRouter } from './routes/experience'
import { hiringStatusRouter } from './routes/hiringstatus'
import { assignmentRouter } from './routes/assignment'
import { assessmentSuccessRouter } from './routes/AssessmentSuccess'
import {
  logMethod,
  actionType,
  createLog,
  logLevel,
} from './middlewares/winstonLogger'
import { settingRouter } from './routes/setting'

const app = express()

;(async () => {
  try {
    // db initialize
    await initializeDatabase()

    // middlewares
    app.use(cors({ origin: '*', preflightContinue: false }))
    app.use(express.urlencoded({ extended: true }))
    app.use(express.json())
    app.use(express.raw())
    app.use(express.static(path.join(__dirname, '../public')))

    app.get('/', (req, res) => {
      createLog(
        logLevel.info,
        'server file',
        actionType.response,
        logMethod.get,
        'service start test pass successfully.',
      )
      res.send({ message: 'Service is working...' })
    })

    // other routes
    app.use('/api', userRouter)
    app.use('/api', technologyRouter)
    app.use('/api', candidatesRoutes)
    app.use('/api', experienceRouter)
    app.use('/api', assignmentRouter)
    app.use('/api', hiringStatusRouter)
    app.use('/api', assessmentSuccessRouter)
    app.use('/api', settingRouter)

    // service start
    app.listen(config.APP_PORT, () => {
      console.log(
        `service listening at ${config.APP_URL}:${config.APP_PORT} using ${config.STAGING} env`,
      )
    })
  } catch (err) {
    console.log(err)
    console.error('Error occurs while service starting..')
  }
})()
