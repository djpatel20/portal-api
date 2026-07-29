import {
  actionType,
  createLog,
  logLevel,
  logMethod,
} from '../middlewares/winstonLogger'

const Pagination = async (model, queryOptions, page, pageSize) => {
  if (!page || !pageSize) {
    const items = await model.findAll({
      ...queryOptions,
    })
    return {
      items,
      isPagination: false,
    }
  } else {
    try {
      const pages = parseInt(page ?? 1)
      const pageSizes = parseInt(pageSize ?? 10)
      const offset = (pages - 1) * pageSizes
      createLog(
        logLevel.error,
        'helper pagination',
        actionType.request,
        logMethod.get,
        { queryOptions, pages, pageSizes, offset },
      )
      const items = await model.findAll({
        ...queryOptions,
        limit: pageSizes,
        offset,
      })
      delete queryOptions.attributes
      const totalItems = await model.count({ where: queryOptions.where })

      const totalPages = Math.ceil(totalItems / pageSizes)
      return {
        items,
        pages,
        pageSizes,
        totalItems,
        totalPages,
        isPagination: true,
      }
    } catch (error) {
      createLog(
        logLevel.error,
        'helper pagination',
        actionType.logic,
        logMethod.get,
        error,
      )
    }
  }
}

export { Pagination }

export const renderQuestions = (questions) => {
  let questionHTML = ''
  questions.forEach((question, index) => {
    let answer = ''
    if (typeof question.selectedAnswer === 'object') {
      answer = question.selectedAnswer.answer
    } else {
      answer = question.selectedAnswer
    }
    let correctAnswer = ''
    if (question.correctAnswer && question.correctAnswer.answer) {
      correctAnswer = question.correctAnswer.answer
    } else {
      correctAnswer = ''
    }
    let Colorstyle = 'background-color: #f2f2f2;'
    if (answer === correctAnswer) {
      Colorstyle += 'color: green;'
    } else {
      Colorstyle += 'color: red;'
    }
    questionHTML += `
    <tr>
    <td>${index + 1}</td>
    <td>${question.question}</td>
    <td style="${Colorstyle}">${answer}</td>
    <td>${correctAnswer}</td>
  </tr>
    `
  })
  return questionHTML
}

export const userType = 2
export const adminType = 1
