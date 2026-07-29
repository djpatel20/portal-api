import express from 'express'
import { checkAuthorization } from '../middlewares/authorization'
import {
  createExperience,
  deleteExperience,
  getAllExperience,
  getExperienceById,
  updatesExperience,
} from '../services/experience'

const experienceRouter = express.Router()

experienceRouter.get('/experiences', checkAuthorization, getAllExperience)
experienceRouter.post('/experiences', checkAuthorization, createExperience)
experienceRouter.put('/experiences', checkAuthorization, updatesExperience)
experienceRouter.get('/experiences/:id', checkAuthorization, getExperienceById)
experienceRouter.delete(
  '/experiences/:id',
  checkAuthorization,
  deleteExperience,
)
export { experienceRouter }
