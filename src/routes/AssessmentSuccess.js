import express from 'express'
import { sendSuccessEmail } from '../services/assessmentSuccess'

const assessmentSuccessRouter = express.Router()

assessmentSuccessRouter.post('/sendmailtohr', sendSuccessEmail)

export { assessmentSuccessRouter }
