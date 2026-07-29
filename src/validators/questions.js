import * as Joi from 'joi'

export const createQuestionsSchema = Joi.object({
  technology: Joi.number().required().messages({
    'string.empty': 'Technology is a required field',
    'any.required': 'Technology is a required field',
  }),
  experience: Joi.number().required().messages({
    'string.empty': 'Experience is a required field',
    'any.required': 'Experience is a required field',
  }),
  question_type: Joi.number().required().messages({
    'string.empty': 'Question type is a required field',
    'any.required': 'Question type is a required field',
  }),
  questions: Joi.string().required().messages({
    'string.empty': 'Question is a required field',
    'any.required': 'Question is a required field',
  }),
  option_one: Joi.string().required().messages({
    'string.empty': 'Option one is a required field',
    'any.required': 'Option one is a required field',
  }),
  option_two: Joi.string().required().messages({
    'string.empty': 'Option two is a required field',
    'any.required': 'Option two is a required field',
  }),
  option_three: Joi.when('question_type', {
    is: Joi.number().valid(3),
    then: Joi.string().allow('').optional(),
    otherwise: Joi.string().required(),
  }),
  option_four: Joi.when('question_type', {
    is: Joi.number().valid(3),
    then: Joi.string().allow('').optional(),
    otherwise: Joi.string().required(),
  }),
  correct_answer: Joi.required().messages({
    'string.empty': 'Correct answer is a required field',
    'any.required': 'Correct answer is a required field',
  }),
}).unknown(Joi.allow)

export const updateQuestionsSchema = Joi.object({
  technology: Joi.number().required().messages({
    'string.empty': 'Technology is a required field',
    'any.required': 'Technology is a required field',
  }),
  experience: Joi.number().required().messages({
    'string.empty': 'Experience is a required field',
    'any.required': 'Experience is a required field',
  }),
  question_type: Joi.number().required().messages({
    'string.empty': 'Question type is a required field',
    'any.required': 'Question type is a required field',
  }),
  questions: Joi.string().required().messages({
    'string.empty': 'Question is a required field',
    'any.required': 'Question is a required field',
  }),
  option_one_id: Joi.number().required().messages({
    'string.empty': 'Option one Id is a required field',
    'any.required': 'Option one Id is a required field',
  }),
  option_one: Joi.string().required().messages({
    'string.empty': 'Option one is a required field',
    'any.required': 'Option one is a required field',
  }),
  option_two_id: Joi.number().required().messages({
    'string.empty': 'Option two Id is a required field',
    'any.required': 'Option two Id is a required field',
  }),
  option_two: Joi.string().required().messages({
    'string.empty': 'Option two is a required field',
    'any.required': 'Option two is a required field',
  }),
  option_three_id: Joi.when('question_type', {
    is: 3,
    then: Joi.optional(),
    otherwise: Joi.number().required().messages({
      'number.base': 'Option three Id must be a number',
      'any.required': 'Option three Id is a required field',
    }),
  }),
  option_three: Joi.when('question_type', {
    is: 3,
    then: Joi.optional(),
    otherwise: Joi.string().required().messages({
      'string.empty': 'Option three is a required field',
      'any.required': 'Option three is a required field',
    }),
  }),
  option_four_id: Joi.when('question_type', {
    is: 3,
    then: Joi.optional(),
    otherwise: Joi.number().required().messages({
      'number.base': 'Option four Id must be a number',
      'any.required': 'Option four Id is a required field',
    }),
  }),
  option_four: Joi.when('question_type', {
    is: 3,
    then: Joi.optional(),
    otherwise: Joi.string().required().messages({
      'string.empty': 'Option four is a required field',
      'any.required': 'Option four is a required field',
    }),
  }),
  correct_answer: Joi.required().messages({
    'string.empty': 'Correct answer is a required field',
    'any.required': 'Correct answer is a required field',
  }),
}).unknown(Joi.allow)
