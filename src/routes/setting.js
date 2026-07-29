import express from 'express'
import {
  getAllsettings,
  createSetting,
  getSettingById,
  updateSetting,
  deleteSetting,
} from '../services/setting'
import { checkAuthorization } from '../middlewares/authorization'

const settingRouter = express.Router()

settingRouter.get('/settings', getAllsettings)
settingRouter.post('/settings', checkAuthorization, createSetting)
settingRouter.get('/settings/:id', checkAuthorization, getSettingById)
settingRouter.put('/settings', checkAuthorization, updateSetting)
settingRouter.delete('/settings/:id', checkAuthorization, deleteSetting)

export { settingRouter }
