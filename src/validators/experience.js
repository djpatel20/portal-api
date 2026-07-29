import * as Joi from 'joi'

export const createExperienceSchema = Joi.object({
  name: Joi.string().required().messages({
    'string.empty': 'name is a required field',
    'any.required': 'name is a required field',
  }),
}).unknown(Joi.allow)

export const updateExperienceSchema = Joi.object({
  name: Joi.string().required().messages({
    'string.empty': 'name is a required field',
    'any.required': 'name is a required field',
  }),

  id: Joi.number().required().messages({
    'number.empty': 'id is a required field',
    'any.required': 'id is a required field',
  }),
}).unknown(Joi.allow)
