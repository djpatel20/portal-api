import { format, transports, createLogger } from 'winston'
import 'winston-daily-rotate-file'

import config from '../config'

const loggerLevel = config.WINSTON_LOG_LEVEL || 'info'
const errorLogger = (fileName = 'application') => {
  const fileLogTransport = new transports.DailyRotateFile({
    filename: `./logs/${fileName}-%DATE%`,
    datePattern: 'YYYY-MM-DD',
    maxFiles: '7d',
    extension: '.log',
    maxSize: '2mb',
    level: loggerLevel,
    handleExceptions: true,
    zippedArchive: true,
  })
  const consoleTransport = new transports.Console()
  return createLogger({
    level: loggerLevel,
    format: format.combine(
      format.splat(),
      format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      format.align(),
      format.printf((info) => {
        const {
          timestamp,
          level,
          label = config.STAGING,
          message,
          // ...meta
        } = info
        return `${timestamp} [${label}]-[${level}] :: ${message}`
      }),
    ),
    transports: [fileLogTransport, consoleTransport],
    exitOnError: false,
  })
}
const logger = errorLogger()

export const logMethod = {
  get: 'GET',
  post: 'POST',
  put: 'PUT',
  update: 'UPDATE',
  delete: 'DElETE',
}
export const logLevel = {
  info: 'info',
  warning: 'warning',
  error: 'error',
}
export const actionType = {
  request: 'Request',
  response: 'Response',
  logic: 'Logic',
}

//    level: logLevel,
//    module: working api ex. user,
//    action: request, response, or logic.
//    methodName: service name ex. login, createUser.
//    message: custom message or error message.
export const createLog = (level, module, action, methodName, message) => {
  if (typeof message === 'object') {
    message = JSON.stringify(message)
  }
  logger.log(
    level,
    `location: ${module} action: ${action}, methodName: ${methodName}, message: ${message}`,
  )
}

export default logger
