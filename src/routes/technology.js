import express from 'express'
import {
  getAllTechnologies,
  createTechnology,
  getTechnologyById,
  updateTechnology,
  deleteTechnology,
} from '../services/technology'
import { checkAuthorization } from '../middlewares/authorization'

const technologyRouter = express.Router()

technologyRouter.get('/technologies', checkAuthorization, getAllTechnologies)
technologyRouter.post('/technologies', checkAuthorization, createTechnology)
technologyRouter.get('/technologies/:id', checkAuthorization, getTechnologyById)
technologyRouter.put('/technologies', checkAuthorization, updateTechnology)
technologyRouter.delete(
  '/technologies/:id',
  checkAuthorization,
  deleteTechnology,
)

export { technologyRouter }
