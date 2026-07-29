import * as Joi from 'joi'

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
}).unknown(Joi.allow)

export const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  password: Joi.string().required(),
}).unknown(Joi.allow)

export const registerUserSchema = Joi.object({
  email_address: Joi.string().required().messages({
    'string.empty': 'email address is required field',
    'any.required': 'email address is required field',
  }),
  password: Joi.string().required().messages({
    'string.empty': 'password is required field',
    'any.required': 'password is required field',
  }),
  user_name: Joi.string().required().messages({
    'string.empty': 'user name is required field',
    'any.required': 'user name is required field',
  }),
  mobile_number: Joi.string().required().messages({
    'string.empty': 'mobile number is required field',
    'any.required': 'mobile number is required field',
  }),
  company_name: Joi.string().required().messages({
    'string.empty': 'company name is required field',
    'any.required': 'company name is required field',
  }),
  company_url: Joi.string().required().messages({
    'string.empty': 'company url is required field',
    'any.required': 'company url is required field',
  }),
}).unknown(Joi.allow)

export const registerRequiterSchema = Joi.object({
  email_address: Joi.string().required().messages({
    'string.empty': 'email address is required field',
    'any.required': 'email address is required field',
  }),
  password: Joi.string().required().messages({
    'string.empty': 'password is required field',
    'any.required': 'password is required field',
  }),
  user_name: Joi.string().required().messages({
    'string.empty': 'user name is required field',
    'any.required': 'user name is required field',
  }),
  mobile_number: Joi.number().messages({
    'string.empty': 'mobile number is required field',
    'any.required': 'mobile number is required field',
  }),
}).unknown(Joi.allow)

export const updatesRequiterSchema = Joi.object({
  email_address: Joi.string().required().messages({
    'string.empty': 'email address is required field',
    'any.required': 'email address is required field',
  }),
  user_name: Joi.string().required().messages({
    'string.empty': 'user name is required field',
    'any.required': 'user name is required field',
  }),
  mobile_number: Joi.number().messages({
    'string.empty': 'mobile number is required field',
    'any.required': 'mobile number is required field',
  }),
}).unknown(Joi.allow)
