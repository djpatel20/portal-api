/* eslint-disable no-console */
import { config as envConfig } from 'dotenv'
import * as Joi from 'joi'

require('dotenv').config()
const envFile = {
  development: '.env.development',
  production: '.env.production',
}

envConfig({ path: envFile[process.env.NODE_ENV.trim()] })

const envSchema = Joi.object()
  .keys({
    STAGING: Joi.string().valid('production', 'development'),
    APP_URL: Joi.string().required(),
    APP_PORT: Joi.string().required(),
    DB_TYPE: Joi.string().required(),
    DB_HOST: Joi.string().required(),
    DB_PORT: Joi.string().required(),
    DB_NAME: Joi.string().required(),
    DB_USERNAME: Joi.string().required(),
    MAIL_HOST: Joi.string().required(),
    MAIL_PORT: Joi.string().required(),
    MAIL_USER: Joi.string().required(),
    MAIL_PASS: Joi.string().required(),
    MAIL_ADDRESS: Joi.string().required(),
    EMAIL_HR: Joi.string().required(),
    WINSTON_LOG_LEVEL: Joi.string().required(),
  })
  .unknown(true)

const { error } = envSchema.validate(process.env, { abortEarly: false })

if (error) {
  error.details?.map((error) => {
    console.error(`Environment variable ${error.message} but missing`)
    return error
  })
  process.exit(0)
}

export default {
  STAGING: process.env.NODE_ENV.trim(),
  APP_URL: process.env.APP_URL,
  APP_PORT: Number(process.env.APP_PORT),
  DB_TYPE: process.env.DB_TYPE,
  DB_HOST: process.env.DB_HOST,
  DB_PORT: process.env.DB_PORT,
  DB_NAME: process.env.DB_NAME,
  DB_USERNAME: process.env.DB_USERNAME,
  DB_PASSWORD: process.env.DB_PASSWORD,
  MAIL_HOST: process.env.MAIL_HOST,
  MAIL_PORT: process.env.MAIL_PORT,
  MAIL_USER: process.env.MAIL_USER,
  MAIL_PASS: process.env.MAIL_PASS,
  MAIL_ADDRESS: process.env.MAIL_ADDRESS,
  EMAIL_HR: process.env.EMAIL_HR,
  WINSTON_LOG_LEVEL: process.env.WINSTON_LOG_LEVEL,
  REEXAM_MONTH: process.env.REEXAM_MONTH,
}
