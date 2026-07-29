import * as Joi from 'joi'
export const createSettingSchema = Joi.object({
  questionTime: Joi.number().required().messages({
    'string.empty': 'questionTime is a required field',
    'any.required': 'questionTime is a required field',
  }),
  noOfQuestion: Joi.number().required().messages({
    'number.empty': 'noOfQuestion is a required field',
    'any.required': 'noOfQuestion is a required field',
  }),
}).unknown(Joi.allow)

export const updateSettingSchema = Joi.object({
  questionTime: Joi.number().required().messages({
    'string.empty': 'questionTime is a required field',
    'any.required': 'questionTime is a required field',
  }),
  noOfQuestion: Joi.number().required().messages({
    'number.empty': 'noOfQuestion is a required field',
    'any.required': 'noOfQuestion is a required field',
  }),
  id: Joi.number().required().messages({
    'number.empty': 'id is a required field',
    'any.required': 'id is a required field',
  }),
}).unknown(Joi.allow)
