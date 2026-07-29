import Technology from '../db/models/technology'
import Experience from '../db/models/experience'
import QuestionType from '../db/models/questionType'
import Questions from '../db/models/questions'
import Answers from '../db/models/answers'
import AssignmentLogs from '../db/models/assignmentlogs'

import {
  actionType,
  createLog,
  logLevel,
  logMethod,
} from '../middlewares/winstonLogger'
import { idSchema } from '../validators/comman'
import {
  createQuestionsSchema,
  updateQuestionsSchema,
} from '../validators/questions'
import { Pagination, userType } from '../utils/helper'
const { Sequelize, Op } = require('sequelize')
const xlsx = require('xlsx')

export const getAllQuestions = async (req, res) => {
  try {
    const {
      page,
      pageSize,
      order = 'ASC',
      search = '',
      technology_id,
      experience_id,
    } = req.query
    const { user } = req.body
    if (user.role_id === userType) {
      return res.status(401).send({ message: 'Access Denied!' })
    }
    const whereCondition = {
      question: {
        [Op.like]: '%' + search + '%',
      },
      is_deleted: 0,
    }
    if (technology_id) {
      whereCondition.technology_id = technology_id
    }
    if (experience_id) {
      whereCondition.experience_id = experience_id
    }

    const questions = await Pagination(
      Questions,
      {
        attributes: [
          'id',
          'technology_id',
          'experience_id',
          'questiontype_id',
          'question',
        ],
        include: {
          model: Answers,
          attributes: ['id', 'question_id', 'answer', 'is_correct'],
        },
        order: [['question', order]],
        where: whereCondition,
      },
      page,
      pageSize,
    )
    let pagination = {}
    if (questions.isPagination) {
      pagination = {
        page: questions.pages,
        pageSize: questions.pageSizes,
        totalItems: questions.totalItems,
        totalPages: questions.totalPages,
      }
    }
    return res.status(200).send({
      message: 'Questions Fetched Successfully',
      status: 200,
      data: questions.items,
      pagination,
    })
  } catch (error) {
    createLog(
      logLevel.error,
      'get all question',
      actionType.logic,
      logMethod.get,
      error,
    )
    return res.status(500).send({
      message: 'Failed to Fetch Question',
      status: 500,
      data: null,
    })
  }
}
export const updateQuestions = async (req, res) => {
  try {
    const { error } = updateQuestionsSchema.validate(req.body)
    if (error) {
      createLog(
        logLevel.error,
        'update question',
        actionType.logic,
        logMethod.put,
        error.details[0].message,
      )
      return res
        .status(400)
        .send({ message: error.details[0].message, status: 400, data: null })
    }

    const { id } = req.params
    const { user } = req.body
    if (user.role_id === userType) {
      return res.status(401).send({ message: 'Access Denied!' })
    }
    const {
      experience,
      question_type,
      questions,
      option_one_id,
      option_one,
      option_two_id,
      option_two,
      option_three_id,
      option_three,
      option_four_id,
      option_four,
      correct_answer,
      technology,
    } = req.body

    const updated = await Questions.update(
      {
        technology_id: technology,
        experience_id: experience,
        questiontype_id: question_type,
        question: questions,
      },
      {
        where: { id },
      },
    )
    if (updated) {
      const cans =
        typeof correct_answer === 'number'
          ? JSON.stringify(correct_answer)
          : correct_answer

      const correctanswer = cans.split(',').map(Number)

      await Answers.update(
        {
          answer: option_one,
          is_correct: correctanswer.includes(option_one_id) ? 1 : 0,
        },
        {
          where: { id: option_one_id },
        },
      )
      await Answers.update(
        {
          answer: option_two,
          is_correct: correctanswer.includes(option_two_id) ? 1 : 0,
        },
        {
          where: { id: option_two_id },
        },
      )
      await Answers.update(
        {
          answer: option_three,
          is_correct: correctanswer.includes(option_three_id) ? 1 : 0,
        },
        {
          where: { id: option_three_id },
        },
      )
      await Answers.update(
        {
          answer: option_four,
          is_correct: correctanswer.includes(option_four_id) ? 1 : 0,
        },
        {
          where: { id: option_four_id },
        },
      )
      return res.status(200).send({
        message: 'Questions Fetched Successfully',
        status: 200,
      })
    } else if (question_type === 3) {
      const cans =
        typeof correct_answer === 'number'
          ? JSON.stringify(correct_answer)
          : correct_answer

      const correctanswer = cans.split(',').map(Number)

      await Answers.update(
        {
          answer: option_one,
          is_correct: correctanswer.includes(option_one_id) ? 1 : 0,
        },
        {
          where: { id: option_one_id },
        },
      )
      await Answers.update(
        {
          answer: option_two,
          is_correct: correctanswer.includes(option_two_id) ? 1 : 0,
        },
        {
          where: { id: option_two_id },
        },
      )
      return res.status(200).send({
        message: 'Questions Updated Successfully',
        status: 200,
      })
    } else {
      return res
        .status(404)
        .send({ message: 'Something Went Wrong', status: 404 })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'update question',
      actionType.logic,
      logMethod.get,
      error,
    )
    return res.status(500).send({
      message: 'Failed to Update the Question',
      status: 500,
      data: null,
    })
  }
}
export const createQuestions = async (req, res) => {
  try {
    const { dynamicQuestion, technology, experience, user } = req.body
    if (user.role_id === userType) {
      return res.status(401).send({ message: 'Access Denied!' })
    }
    for (const questionObj of dynamicQuestion) {
      const {
        question_type,
        questions,
        option_one,
        option_two,
        option_three,
        option_four,
        correct_answer,
      } = questionObj
      const { error } = createQuestionsSchema.validate({
        ...questionObj,
        technology,
        experience,
      })
      createLog(
        logLevel.info,
        'create question',
        actionType.request,
        logMethod.post,
        questionObj,
      )

      if (error) {
        createLog(
          logLevel.error,
          'create question',
          actionType.request,
          logMethod.post,
          error.details[0].message,
        )
        return res.status(400).send({
          message: error.details[0].message,
          status: 400,
          data: null,
        })
      }

      const question = await Questions.findOne({
        where: {
          technology_id: technology,
          experience_id: experience,
          questiontype_id: question_type,
          question: questions,
          is_deleted: 0,
        },
      })

      if (question && question.dataValues) {
        createLog(
          logLevel.error,
          'create question',
          actionType.request,
          logMethod.post,
          `Duplicate Question`,
        )
        return res.status(400).send({
          message: 'Duplicate Question',
          status: 400,
          data: null,
        })
      }

      const cans =
        typeof correct_answer === 'number'
          ? JSON.stringify(correct_answer)
          : correct_answer

      const correctanswer = cans.split(',').map(Number)

      const questionsAdded = await Questions.create({
        technology_id: technology,
        experience_id: experience,
        questiontype_id: question_type,
        question: questions,
        is_deleted: 0,
      })
      if (
        questionsAdded &&
        questionsAdded.dataValues &&
        questionsAdded.dataValues.id
      ) {
        await Answers.create({
          question_id: questionsAdded.dataValues.id,
          answer: option_one,
          is_correct: correctanswer.includes(1) ? 1 : 0,
        })
        await Answers.create({
          question_id: questionsAdded.dataValues.id,
          answer: option_two,
          is_correct: correctanswer.includes(2) ? 1 : 0,
        })

        if (question_type !== 3) {
          await Answers.create({
            question_id: questionsAdded.dataValues.id,
            answer: option_three,
            is_correct: correctanswer.includes(3) ? 1 : 0,
          })
          await Answers.create({
            question_id: questionsAdded.dataValues.id,
            answer: option_four,
            is_correct: correctanswer.includes(4) ? 1 : 0,
          })
        }
      }
    }

    return res.status(200).send({
      message: 'Assignment Added Successfully',
      status: 200,
    })
  } catch (error) {
    createLog(
      logLevel.error,
      'create question',
      actionType.logic,
      logMethod.get,
      error,
    )
    return res.status(500).send({
      message: 'Failed to create a Question',
      status: 500,
      data: null,
    })
  }
}
export const deleteQuestions = async (req, res) => {
  try {
    const { error } = idSchema.validate(req.params)
    if (error) {
      createLog(
        logLevel.error,
        'delete question',
        actionType.logic,
        logMethod.delete,
        error.details[0].message,
      )
      return res
        .status(400)
        .send({ message: error.details[0].message, status: 400, data: null })
    }

    const { id } = req.params
    const { user } = req.body
    if (user.role_id === userType) {
      return res.status(401).send({ message: 'Access Denied!' })
    }
    const updated = await Questions.update(
      { is_deleted: 1 },
      {
        where: { id },
      },
    )
    if (updated) {
      return res.status(200).send({
        message: 'Question Deleted Successfully',
        status: 200,
      })
    } else {
      return res
        .status(404)
        .send({ message: 'Something Went Wrong', status: 404 })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'delete question',
      actionType.logic,
      logMethod.get,
      error,
    )
    return res.status(500).send({
      message: 'Failed to delete A Question',
      status: 500,
      data: null,
    })
  }
}
export const getQuestionById = async (req, res) => {
  try {
    const { id } = req.params
    const { user } = req.body
    if (user.role_id === userType) {
      return res.status(401).send({ message: 'Access Denied!' })
    }
    createLog(
      logLevel.info,
      'get questions by Id',
      actionType.request,
      logMethod.get,
      req.body,
    )
    const question = await Questions.findByPk(id, {
      attributes: [
        'id',
        'technology_id',
        'experience_id',
        'questiontype_id',
        'question',
      ],
      include: {
        model: Answers,
        attributes: ['id', 'question_id', 'answer', 'is_correct'],
      },
    })
    if (question) {
      return res.status(200).send({
        message: 'Questions Fetched Successfully',
        data: question,
        status: 200,
      })
    } else {
      return res
        .status(404)
        .send({ message: 'Question is not Found', data: null, status: 404 })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'get question by Id',
      actionType.logic,
      logMethod.get,
      error,
    )
    return res.status(500).send({
      message: 'Failed to fetched the question',
      status: 500,
      data: null,
    })
  }
}
export const uploadAssignment = async (req, res) => {
  const { user } = req.body
  if (user.role_id === userType) {
    return res.status(401).send({ message: 'Access Denied!' })
  }
  const workbook = xlsx.readFile(`./public/${req.file.filename}`)
  const workbook_sheet = workbook.SheetNames
  const invalidTechnology = []
  const invalidAssignments = []
  const technologiesArray = []
  let isDeleted = false

  for (let i = 0; i < workbook_sheet.length; i++) {
    const sheetName = workbook_sheet[i]
    if (sheetName.toLowerCase() === 'instruction') {
      continue
    }
    const technology = await Technology.findOne({
      where: {
        name: workbook_sheet[i],
      },
      attributes: ['id', 'name'],
    })

    if (!isDeleted) {
      await AssignmentLogs.destroy({
        where: { [Op.or]: [{ technology_id: 0 }, { experience_id: 0 }] },
      })
      isDeleted = true
    }

    if (technology == null || (!technology && !technology.dataValues)) {
      if (!isDeleted) {
        await AssignmentLogs.destroy({
          where: { [Op.or]: [{ technology_id: 0 }, { experience_id: 0 }] },
        })
        isDeleted = true
      }

      createLog(
        logLevel.error,
        'upload assignment',
        actionType.request,
        logMethod.post,
        `invalid technology ${workbook_sheet[i]}`,
      )
      invalidTechnology.push(workbook_sheet[i])

      await AssignmentLogs.create({
        technology_id: 0,
        experience_id: 0,
        index_no: 0,
        message: `invalid technology ${workbook_sheet[i]}`,
      })
      continue
    }

    if (!technologiesArray.includes(technology.dataValues.id)) {
      await AssignmentLogs.destroy({
        where: { technology_id: technology.dataValues.id },
      })
      technologiesArray.push(technology.dataValues.id)
    }

    const workbook_response = xlsx.utils.sheet_to_json(
      workbook.Sheets[workbook_sheet[i]],
    )

    for (let j = 0; j < workbook_response.length; j++) {
      let isError = false
      if (!workbook_response[j].index) {
        isError = true
        createLog(
          logLevel.error,
          'upload assignment',
          actionType.request,
          logMethod.post,
          `invalid Index ${workbook_response[j].experience} in technology ${workbook_sheet[i]}`,
        )
        await AssignmentLogs.create({
          technology_id: technology.dataValues.id,
          experience_id: 0,
          index_no: j + 1,
          message: 'Invalid Index',
        })
        const invalidExperience = {
          technology: technology.dataValues.name,
          index: j + 1,
          message: 'Invalid Index',
        }
        invalidAssignments.push(invalidExperience)
        continue
      }

      if (!workbook_response[j].experience) {
        workbook_response[j].experience = 'Junior'
      }

      if (!workbook_response[j].question_type) {
        workbook_response[j].question_type = 'Single Select'
      }

      if (
        !workbook_response[j].questions &&
        !workbook_response[j].option_one &&
        !workbook_response[j].option_two &&
        !workbook_response[j].option_three &&
        !workbook_response[j].option_four &&
        !workbook_response[j].correct_answer
      ) {
        continue
      }
      const experience = await Experience.findOne({
        where: {
          name: workbook_response[j].experience,
        },
        attributes: ['id', 'name'],
      })
      if (!experience || !experience.dataValues || experience === null) {
        isError = true
        createLog(
          logLevel.error,
          'upload assignment',
          actionType.request,
          logMethod.post,
          `invalid experience ${workbook_response[j].experience} in technology ${workbook_sheet[i]}`,
        )
        await AssignmentLogs.create({
          technology_id: technology.dataValues.id,
          experience_id: 0,
          index_no: workbook_response[j].index,
          message: `Invalid experience ${workbook_response[j].experience}`,
        })
        const invalidExperience = {
          technology: technology.dataValues.name,
          index: workbook_response[j].index,
          message: 'Invalid experience',
        }
        invalidAssignments.push(invalidExperience)
        continue
      }

      if (!workbook_response[j].questions) {
        isError = true
        createLog(
          logLevel.error,
          'upload assignment',
          actionType.request,
          logMethod.post,
          `Questions not found ${workbook_response[j].experience} in technology ${workbook_sheet[i]}`,
        )
        await AssignmentLogs.create({
          technology_id: technology.dataValues.id,
          experience_id: experience.dataValues.id,
          index_no: workbook_response[j].index,
          message: 'Questions is not found',
        })
        const invalidExperience = {
          technology: technology.dataValues.name,
          index_no: workbook_response[j].index,
          message: 'Questions is not found',
        }
        invalidAssignments.push(invalidExperience)
        continue
      }

      if (
        workbook_response[j].option_one === undefined ||
        workbook_response[j].option_one === null ||
        workbook_response[j].option_one === ''
      ) {
        isError = true
        createLog(
          logLevel.error,
          'upload assignment',
          actionType.request,
          logMethod.post,
          `Option One is not Found ${workbook_response[j].experience} in technology ${workbook_sheet[i]}`,
        )
        await AssignmentLogs.create({
          technology_id: technology.dataValues.id,
          experience_id: experience.dataValues.id,
          index_no: workbook_response[j].index,
          message: 'Option One is not Found',
        })
        const invalidExperience = {
          technology: technology.dataValues.name,
          index_no: workbook_response[j].index,
          message: 'Option One is not Found',
        }
        invalidAssignments.push(invalidExperience)
        continue
      }

      if (
        workbook_response[j].option_two === undefined ||
        workbook_response[j].option_two === null ||
        workbook_response[j].option_two === ''
      ) {
        isError = true
        createLog(
          logLevel.error,
          'upload assignment',
          actionType.request,
          logMethod.post,
          `Option Two is not Found ${workbook_response[j].experience} in technology ${workbook_sheet[i]}`,
        )
        await AssignmentLogs.create({
          technology_id: technology.dataValues.id,
          experience_id: experience.dataValues.id,
          index_no: workbook_response[j].index,
          message: 'Option Two is not Found',
        })
        const invalidExperience = {
          technology: technology.dataValues.name,
          index_no: workbook_response[j].index,
          message: 'Option Two is not Found',
        }
        invalidAssignments.push(invalidExperience)
        continue
      }
      if (workbook_response[j].question_type !== 'Radio') {
        if (
          !workbook_response[j].option_three &&
          !workbook_response[j].option_four
        ) {
          isError = true
          createLog(
            logLevel.error,
            'upload assignment',
            actionType.request,
            logMethod.post,
            `Option Three and Option Four is not found ${workbook_response[j].experience} in technology ${workbook_sheet[i]}`,
          )
          await AssignmentLogs.create({
            technology_id: technology.dataValues.id,
            experience_id: experience.dataValues.id,
            index_no: workbook_response[j].index,
            message: 'Option Three and Option Four is not found',
          })
          const invalidExperience = {
            technology: technology.dataValues.name,
            index_no: workbook_response[j].index,
            message: 'Option Three and Option Four is not found',
          }
          invalidAssignments.push(invalidExperience)
          continue
        } else if (!workbook_response[j].option_three) {
          isError = true
          createLog(
            logLevel.error,
            'upload assignment',
            actionType.request,
            logMethod.post,
            `Option Three is not Found  ${workbook_response[j].experience} in technology ${workbook_sheet[i]}`,
          )
          await AssignmentLogs.create({
            technology_id: technology.dataValues.id,
            experience_id: experience.dataValues.id,
            index_no: workbook_response[j].index,
            message: 'Option Three is not Found',
          })
          const invalidExperience = {
            technology: technology.dataValues.name,
            index_no: workbook_response[j].index,
            message: 'Option Three is not Found',
          }
          invalidAssignments.push(invalidExperience)
          continue
        } else if (!workbook_response[j].option_four) {
          isError = true
          createLog(
            logLevel.error,
            'upload assignment',
            actionType.request,
            logMethod.post,
            `Option Four is not Found ${workbook_response[j].experience} in technology ${workbook_sheet[i]}`,
          )
          await AssignmentLogs.create({
            technology_id: technology.dataValues.id,
            experience_id: experience.dataValues.id,
            index_no: workbook_response[j].index,
            message: 'Option Four is not Found',
          })
          const invalidExperience = {
            technology: technology.dataValues.name,
            index_no: workbook_response[j].index,
            message: 'Option Four is not Found',
          }
          invalidAssignments.push(invalidExperience)
          continue
        }
      }
      if (
        !workbook_response[j].correct_answer &&
        workbook_response[j].correct_answer !== false &&
        workbook_response[j].correct_answer !== 0 &&
        workbook_response[j].correct_answer !== 'None'
      ) {
        isError = true
        createLog(
          logLevel.error,
          'upload assignment',
          actionType.request,
          logMethod.post,
          `Answer is not Found ${workbook_response[j].experience} in technology ${workbook_sheet[i]}`,
        )
        await AssignmentLogs.create({
          technology_id: technology.dataValues.id,
          experience_id: experience.dataValues.id,
          index_no: workbook_response[j].index,
          message: 'Answer is not Found',
        })
        const invalidExperience = {
          technology: technology.dataValues.name,
          index_no: workbook_response[j].index,
          message: 'Answer is not Found',
        }
        invalidAssignments.push(invalidExperience)
        continue
      }

      const questionType = await QuestionType.findOne({
        where: {
          name: workbook_response[j].question_type.trim(),
        },
      })

      if (!questionType || !questionType.dataValues || questionType === null) {
        isError = true
        createLog(
          logLevel.error,
          'upload assignment',
          actionType.request,
          logMethod.post,
          `Invalid Question Type ${workbook_response[j].question_type} in technology ${workbook_sheet[i]}`,
        )
        await AssignmentLogs.create({
          technology_id: technology.dataValues.id,
          index_no: workbook_response[j].index,
          experience_id: experience.dataValues.id,
          message: 'Invalid Question Type',
        })
        const invalidQuestionType = {
          technology: technology.dataValues.name,
          index: workbook_response[j].index,
          message: 'Invalid Question Type',
        }
        invalidAssignments.push(invalidQuestionType)
        continue
      }
      const question = await Questions.findOne({
        where: {
          technology_id: technology.dataValues.id,
          experience_id: experience.dataValues.id,
          questiontype_id: questionType.dataValues.id,
          question: workbook_response[j].questions,
          is_deleted: 0,
        },
      })

      if (question && question.dataValues) {
        continue
      }

      if (!workbook_response[j].correct_answer) {
        isError = true
        createLog(
          logLevel.error,
          'upload assignment',
          actionType.request,
          logMethod.post,
          `Answer not found for technology ${technology.dataValues.name} and question is ${workbook_response[j].questions}`,
        )
        await AssignmentLogs.create({
          technology_id: technology.dataValues.id,
          index_no: workbook_response[j].index,
          experience_id: experience.dataValues.id,
          message: 'Answer not found',
        })
        const invalidAnswer = {
          technology: technology.dataValues.name,
          index: workbook_response[j].index,
          message: 'Answer not found',
        }
        invalidAssignments.push(invalidAnswer)
        continue
      }

      const cans =
        typeof workbook_response[j].correct_answer === 'number'
          ? JSON.stringify(workbook_response[j].correct_answer)
          : workbook_response[j].correct_answer

      const correct_answer = cans.split(',').map(Number)

      if (!isError) {
        const questions = await Questions.create({
          technology_id: technology.dataValues.id,
          experience_id: experience.dataValues.id,
          questiontype_id: questionType.dataValues.id,
          question: workbook_response[j].questions,
          is_deleted: 0,
        })

        if (questions && questions.dataValues && questions.dataValues.id) {
          if (
            workbook_response[j].option_one !== undefined &&
            workbook_response[j].option_one !== null
          ) {
            await Answers.create({
              question_id: questions.dataValues.id,
              answer: workbook_response[j].option_one.toString(),
              is_correct: correct_answer.includes(1) ? 1 : 0,
            })
          }
          if (
            workbook_response[j].option_two !== undefined &&
            workbook_response[j].option_two !== null
          ) {
            await Answers.create({
              question_id: questions.dataValues.id,
              answer: workbook_response[j].option_two.toString(),
              is_correct: correct_answer.includes(2) ? 1 : 0,
            })
          }
          if (
            workbook_response[j].option_three !== undefined &&
            workbook_response[j].option_three !== null &&
            workbook_response[j].option_three !== ''
          ) {
            await Answers.create({
              question_id: questions.dataValues.id,
              answer: workbook_response[j].option_three.toString(),
              is_correct: correct_answer.includes(3) ? 1 : 0,
            })
          }
          if (
            workbook_response[j].option_four !== undefined &&
            workbook_response[j].option_four !== null &&
            workbook_response[j].option_four !== ''
          ) {
            await Answers.create({
              question_id: questions.dataValues.id,
              answer: workbook_response[j].option_four.toString(),
              is_correct: correct_answer.includes(4) ? 1 : 0,
            })
          }
        }
      }
    }
  }
  return res.status(200).send({
    message: 'Assignment Uploaded Successfully',
    status: 200,
    invalidTechnology,
    invalidAssignments,
  })
}

export const getAssessment = async (req, res) => {
  try {
    const { page, pageSize, technology, experience, order } = req.query
    const { user } = req.body
    if (user.role_id === userType) {
      return res.status(401).send({ message: 'Access Denied!' })
    }
    let orderConfig = []
    if (order) {
      orderConfig = [[Sequelize.literal('questionCount'), order.toUpperCase()]]
    }
    const questions = await Pagination(
      Questions,
      {
        attributes: [
          'technology_id',
          'experience_id',
          [
            Sequelize.literal(`
            (
              SELECT COUNT(*)
              FROM assignmentlogs AS AssignmentLog
              WHERE AssignmentLog.technology_id = \`Technology\`.id
              AND AssignmentLog.experience_id = \`experience\`.id      
            ) > 0
          `),
            'isError',
          ],
          [
            Sequelize.literal(`
            (
              SELECT COUNT(*)
              FROM questions AS SubQuestions
              WHERE SubQuestions.technology_id = \`Technology\`.id
              AND SubQuestions.experience_id = \`experience\`.id
              AND SubQuestions.is_deleted = 0
            )
          `),
            'questionCount',
          ],
          [
            Sequelize.fn(
              'COUNT',
              Sequelize.literal(
                'CASE WHEN questions.is_deleted = 0 THEN 1 ELSE NULL END',
              ),
            ),
            'questionCount',
          ],
        ],
        include: [
          {
            model: Technology,
            as: 'Technology',
            attributes: ['id', 'name'],
            where: technology && {
              id: {
                [Op.in]: technology
                  .split(',')
                  .map((techId) => parseInt(techId)),
              },
            },
          },
          {
            model: Experience,
            attributes: ['id', 'name'],
            where: experience && {
              id: {
                [Op.in]: experience.split(',').map((expId) => parseInt(expId)),
              },
            },
          },
        ],
        group: ['technology_id', 'experience_id'],
        order: orderConfig,
      },
      page,
      pageSize,
    )
    const items = await Pagination(Questions, {
      attributes: ['technology_id', 'experience_id'],
      include: [
        {
          model: Technology,
          as: 'Technology',
          attributes: ['id', 'name'],
          where: technology && {
            id: {
              [Op.in]: technology.split(',').map((techId) => parseInt(techId)),
            },
          },
        },
        {
          model: Experience,
          attributes: ['id', 'name'],
          as: 'experience',
          where: experience && {
            id: {
              [Op.in]: experience.split(',').map((expId) => parseInt(expId)),
            },
          },
        },
      ],
      group: ['technology_id', 'experience_id'],
    })

    const logsCount = await AssignmentLogs.count({
      where: {
        [Op.or]: [{ technology_id: 0 }, { experience_id: 0 }],
      },
    })

    const totalPages = Math.ceil(items.items.length / pageSize)
    let pagination = {}
    if (questions.isPagination) {
      pagination = {
        page: questions.pages,
        pageSize: questions.pageSizes,
        totalItems: items.items.length,
        totalPages,
      }
    }
    return res.status(200).send({
      message: 'Assessment Fetched Successfully',
      status: 200,
      data: questions.items,
      logsCount,
      pagination,
    })
  } catch (error) {
    createLog(
      logLevel.error,
      'get all Assesment',
      actionType.logic,
      logMethod.get,
      error,
    )
    return res.status(500).send({
      message: 'Failed to Fetch Assessment',
      status: 500,
      data: null,
      error: error.message,
    })
  }
}

export const getAssessmentByTechnology = async (req, res) => {
  const { id } = req.params
  const { user } = req.body
  if (user.role_id === userType) {
    return res.status(401).send({ message: 'Access Denied!' })
  }
  const AssignmentData = await AssignmentLogs.findAll({
    where: { technology_id: id },
    include: [
      {
        model: Technology,
        // as: 'technologies',
        attributes: ['id', 'name'],
      },
      {
        model: Experience,
        attributes: ['id', 'name'],
        as: 'experience',
      },
    ],
  })

  return res.status(200).send({
    message: 'Assesment Logs Fetched Successfully',
    status: 200,
    data: AssignmentData,
    count: AssignmentData.length,
  })
}

export const getAssessmentError = async (req, res) => {
  const { user } = req.body
  if (user.role_id === userType) {
    return res.status(401).send({ message: 'Access Denied!' })
  }
  const AssignmentData = await AssignmentLogs.findAll({
    where: {
      [Op.or]: [{ technology_id: 0 }, { experience_id: 0 }],
    },
  })

  return res.status(200).send({
    message: 'Assesment Logs Fetched Successfully',
    status: 200,
    data: AssignmentData,
    count: AssignmentData.length,
  })
}

export const deleteAllAssessment = async (req, res) => {
  const { user } = req.body
  if (user.role_id === userType) {
    return res.status(401).send({ message: 'Access Denied!' })
  }
  try {
    const { technologyId, experienceId } = req.query
    const findQuestions = await Questions.findAll({
      where: {
        technology_id: technologyId,
        experience_id: experienceId,
      },
    })
    await Questions.destroy({
      where: {
        technology_id: technologyId,
        experience_id: experienceId,
      },
    })
    if (findQuestions.length > 0) {
      await Answers.destroy({
        where: {
          question_id: {
            [Op.in]: findQuestions.map((assessment) => assessment.id),
          },
        },
      })
      return res.status(200).send({
        message: 'Assessments Deleted Successfully',
        status: 200,
        deletedCount: findQuestions.length,
      })
    } else {
      return res.status(404).send({
        message: 'No assessments Found for Deletion',
        status: 404,
      })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'delete Assessment',
      actionType.logic,
      logMethod.delete,
      error,
    )
    return res.status(500).send({
      message: 'Failed to Delete Assessments',
      status: 500,
      error: error.message,
    })
  }
}

export const getQuestionTypes = async (req, res) => {
  const { user } = req.body
  if (user.role_id === userType) {
    return res.status(401).send({ message: 'Access Denied!' })
  }
  try {
    const questionTypes = await QuestionType.findAll({
      attributes: ['id', 'name'],
    })
    return res.status(200).send({
      message: 'Available Question types are retrieved successfully',
      status: 200,
      data: questionTypes,
    })
  } catch (error) {
    return res.status(500).send({
      message: 'Failed to Fetch Question Types',
      status: 500,
      error: error.message,
    })
  }
}
