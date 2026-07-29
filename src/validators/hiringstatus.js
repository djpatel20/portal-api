import * as Joi from 'joi'

export const createHiringStatusSchema = Joi.object({
  name: Joi.string().required().messages({
    'string.empty': 'name is a required field',
    'any.required': 'name is a required field',
  }),
}).unknown(Joi.allow)

export const updateHiringStatusSchema = Joi.object({
  name: Joi.string().required().messages({
    'string.empty': 'Name is a required field',
    'any.required': 'Name is a required field',
  }),
  id: Joi.number().required().messages({
    'number.empty': 'Name is a required field',
    'any.required': 'Name is a required field',
  }),
}).unknown(Joi.allow)
