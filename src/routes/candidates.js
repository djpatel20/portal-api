import express from 'express'
import {
  candidateLogin,
  candidatesTest,
  candidatesTestResult,
  createCandidates,
  deleteCandidates,
  getCandidateResume,
  getCandidates,
  getGenerateLink,
  getLinkDetails,
  updateCandidates,
  viewTestResult,
  getCandidateProfile,
} from '../services/candidates'
import { upload, validateFileSize } from '../middlewares/uploadFile'
import {
  checkAuthorization,
  checkCandidateAuthorization,
} from '../middlewares/authorization'

const candidatesRoutes = express.Router()
candidatesRoutes.get('/getcandidates', checkAuthorization, getCandidates)
candidatesRoutes.post(
  '/candidates',
  upload,
  validateFileSize,
  checkAuthorization,
  createCandidates,
)
candidatesRoutes.put(
  '/candidatesUpdates/:candidateGuid',
  upload,
  validateFileSize,
  checkAuthorization,
  updateCandidates,
)
candidatesRoutes.delete(
  '/candidatesdelete/:candidateGuid',
  checkAuthorization,
  deleteCandidates,
)
candidatesRoutes.post(
  '/candidateGenerateLink',
  checkAuthorization,
  getGenerateLink,
)

candidatesRoutes.get('/getGenerateLink/:token', getLinkDetails)
candidatesRoutes.post(
  '/candidatesTest',
  checkCandidateAuthorization,
  candidatesTest,
)
candidatesRoutes.post('/candidatelogin', candidateLogin)
candidatesRoutes.post(
  '/candidatesTestResult',
  checkCandidateAuthorization,
  candidatesTestResult,
)
candidatesRoutes.get(
  '/resultView/:candidateGuid',
  checkAuthorization,
  viewTestResult,
)

candidatesRoutes.get(
  '/getResume/:candidateGuid',
  checkAuthorization,
  getCandidateResume,
)
candidatesRoutes.get(
  '/candidateProfile/:candidateGuid',
  checkAuthorization,
  getCandidateProfile,
)

export { candidatesRoutes }
