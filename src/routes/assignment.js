import express from 'express'
import {
  uploadAssignment,
  getQuestionById,
  deleteQuestions,
  createQuestions,
  updateQuestions,
  getAllQuestions,
  getAssessment,
  getAssessmentByTechnology,
  deleteAllAssessment,
  getAssessmentError,
  getQuestionTypes,
} from '../services/assignment'
import { upload } from '../middlewares/uploadFile'
import { checkAuthorization } from '../middlewares/authorization'

const assignmentRouter = express.Router()

assignmentRouter.get('/questions', checkAuthorization, getAllQuestions)
assignmentRouter.put(
  '/questions/update/:id',
  checkAuthorization,
  updateQuestions,
)
assignmentRouter.post('/questions/create', checkAuthorization, createQuestions)
assignmentRouter.post(
  '/assignmentupload',
  upload,
  checkAuthorization,
  uploadAssignment,
)
assignmentRouter.get('/questions/:id', checkAuthorization, getQuestionById)
assignmentRouter.delete('/questions/:id', checkAuthorization, deleteQuestions)
assignmentRouter.get('/assessmentView', checkAuthorization, getAssessment)

assignmentRouter.get(
  '/assessment/technology/:id',
  checkAuthorization,
  getAssessmentByTechnology,
)

assignmentRouter.get(
  '/assessment/error',
  checkAuthorization,
  getAssessmentError,
)
assignmentRouter.delete(
  '/deleteAssessment',
  checkAuthorization,
  deleteAllAssessment,
)
assignmentRouter.get('/getQuestionsType', checkAuthorization, getQuestionTypes)
export { assignmentRouter }
