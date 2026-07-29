import * as Joi from 'joi'

export const idSchema = Joi.object({
  id: Joi.number().required().messages({
    'number.empty': 'Name is a required field',
    'any.required': 'Name is a required field',
  }),
}).unknown(Joi.allow)

export const userGuidSchema = Joi.object({
  userGuid: Joi.string().required().messages({
    'number.empty': 'id is a required field',
    'any.required': 'id is a required field',
  }),
}).unknown(Joi.allow)
