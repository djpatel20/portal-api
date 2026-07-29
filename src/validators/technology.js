import * as Joi from 'joi'
export const createTechnologySchema = Joi.object({
  name: Joi.string().required().messages({
    'string.empty': 'Name is a required field',
    'any.required': 'Name is a required field',
  }),
  passingPercentage: Joi.number().required().messages({
    'number.empty': 'passingPercentage is a required field',
    'any.required': 'passingPercentage is a required field',
  }),
}).unknown(Joi.allow)

export const updateTechnologySchema = Joi.object({
  name: Joi.string().required().messages({
    'string.empty': 'Name is a required field',
    'any.required': 'Name is a required field',
  }),
  id: Joi.number().required().messages({
    'number.empty': 'id is a required field',
    'any.required': 'id is a required field',
  }),
}).unknown(Joi.allow)
