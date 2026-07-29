import express from 'express'
import { checkAuthorization } from '../middlewares/authorization'
import {
  createHiringStatus,
  deleteHiringStatus,
  getAllHiringStatus,
  getHiringStatusById,
  updateHirigstatus,
} from '../services/hiringstatus'

const hiringStatusRouter = express.Router()

hiringStatusRouter.post('/hiringstatus', checkAuthorization, createHiringStatus)
hiringStatusRouter.put('/hiringstatus', checkAuthorization, updateHirigstatus)
hiringStatusRouter.get('/hiringstatus', checkAuthorization, getAllHiringStatus)
hiringStatusRouter.get(
  '/hiringstatus/:id',
  checkAuthorization,
  getHiringStatusById,
)
hiringStatusRouter.delete(
  '/hiringstatus/:id',
  checkAuthorization,
  deleteHiringStatus,
)

export { hiringStatusRouter }
