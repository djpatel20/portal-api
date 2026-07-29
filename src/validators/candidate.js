import * as Joi from 'joi'

export const candidateSchema = Joi.object({
  first_name: Joi.string().messages({
    'string.empty': 'FirstName is Required',
    'any.required': 'FirstName is Required',
  }),
  last_name: Joi.string().messages({
    'string.empty': 'LastName is Required',
    'any.required': 'LastName is Required',
  }),
  email: Joi.string().email().messages({
    'string.empty': 'Email is Required',
    'any.required': 'Email is Required',
  }),
  mobile_number: Joi.number().messages({
    'string.empty': 'MobileNumber is Required',
    'any.required': 'MobileNumber is Required',
  }),
  technologies: Joi.string().messages({
    'string.empty': 'Technology is Required',
    'any.required': 'Technology is Required',
  }),
  experience: Joi.number().messages({
    'string.empty': 'Experience is Required',
    'any.required': 'Experience is Required',
  }),
}).unknown(Joi.allow)
