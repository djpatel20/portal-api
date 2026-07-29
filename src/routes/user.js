import express from 'express'
import {
  getUserProfileDetails,
  login,
  sendResetEmail,
  resetPassword,
  registerUser,
  changePassword,
  logout,
  changeOldPassword,
  registerRequiter,
  getRecruiter,
  deleteRecruiter,
  updatesRecruiter,
} from '../services/user'
import { checkAuthorization } from '../middlewares/authorization'

const userRouter = express.Router()

userRouter.post('/login', login)
userRouter.post('/logout', checkAuthorization, logout)
userRouter.get('/getUserProfile', getUserProfileDetails)
userRouter.post('/sendResetPassword', sendResetEmail)
userRouter.post('/changePassword', checkAuthorization, changePassword)
userRouter.post('/changeOldPassword', checkAuthorization, changeOldPassword)
userRouter.post('/resetPassword', resetPassword)
userRouter.post('/registerUser', registerUser) // middle where for check auth token ( this api is for test only comment after development is done )
userRouter.post('/recruiter', registerRequiter)
userRouter.get('/recruiter', checkAuthorization, getRecruiter)
userRouter.delete('/recruiter/:userGuid', checkAuthorization, deleteRecruiter)
userRouter.put('/recruiter/:userGuid', checkAuthorization, updatesRecruiter)

export { userRouter }
