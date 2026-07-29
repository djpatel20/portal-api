import { Op, Sequelize } from 'sequelize'
import { candidateSchema } from '../validators/candidate'
import {
  Candidates,
  CandidatesTechnology,
  Experience,
  HiringStatus,
  Technology,
  Questions,
} from '../db/models/index'
import {
  createLog,
  actionType,
  logLevel,
  logMethod,
} from '../middlewares/winstonLogger'
import { Pagination } from '../utils/helper'
import { decryptJWTToken, getJWTToken } from '../utils/crypto'
import CandiatesTechnologyId from '../db/models/candidatestechnologyid'
import Answers from '../db/models/answers'
import { connection } from '../db'
import { sendSuccessEmailHr } from '../utils/mailer'
import Setting from '../db/models/setting'
import CandidateProfile from '../db/models/candidateProfile'
import config from '../config'
export const createCandidates = async (req, res) => {
  const { error } = candidateSchema.validate(req.body)
  createLog(
    logLevel.info,
    'create candidates',
    actionType.request,
    logMethod.post,
    req.body,
  )
  if (error) {
    createLog(
      logLevel.error,
      'create candidates',
      actionType.logic,
      logMethod.post,
      error.details[0].message,
    )
    return res
      .status(400)
      .send({ message: error.details[0].message, status: 400, data: null })
  }
  const {
    first_name,
    last_name,
    email,
    mobile_number,
    experience,
    technologies,
    hiring_status,
    invited_on,
    applied_on,
    user,
  } = req.body
  try {
    createLog(
      logLevel.info,
      'create candidates',
      actionType.request,
      logMethod.post,
      req.body,
    )
    const existingCandidate = await Candidates.findOne({
      where: {
        [Op.or]: [{ email }, { mobile_number }],
      },
      attributes: ['id'],
    })
    const experiences = await Experience.findByPk(experience, {
      attributes: ['id'],
    })
    if (!experiences) {
      return res
        .status(400)
        .json({ error: 'The provided Experience is invalid' })
    }
    const hiringstatus = await HiringStatus.findByPk(hiring_status)
    if (!hiringstatus) {
      return res
        .status(400)
        .json({ error: 'The provided hiring status is invalid' })
    }

    if (!existingCandidate) {
      const stringToNumbers = technologies.split(',').map(Number)
      const technologiesAsString = stringToNumbers.join(',')
      const filedocument = req.file ? `/${req.file.filename}` : ''
      const candidates = await Candidates.create({
        first_name,
        last_name,
        email,
        mobile_number,
        experience,
        hiring_status,
        technologies: technologiesAsString,
        document: filedocument,
        recruiter_id: user?.role_id,
        user_id: user?.userGuid,
        invited_on,
        applied_on,
      })
      await Promise.all(
        stringToNumbers.map((techId) => {
          return CandidatesTechnology.create({
            candidates_id: candidates.id,
            technology_id: techId,
          })
        }),
      )
      const candidatesId = await Candidates.findByPk(candidates.id, {
        attributes: ['candidateGuid'],
      })
      await Promise.all(
        stringToNumbers.map((techId) => {
          return CandiatesTechnologyId.create({
            candidates_id: candidatesId.candidateGuid,
            technology_id: techId,
            experience_id: experience,
          })
        }),
      )
      const candidateProfileData = {
        candidate_id: candidatesId.candidateGuid,
        technology: technologiesAsString,
        experience,
        status: hiring_status,
      }

      await CandidateProfile.create(candidateProfileData)
      createLog(
        logLevel.info,
        'create candidates',
        actionType.response,
        logMethod.post,
        candidates,
      )
      return res.status(200).send({
        message: 'Candidates Created Successfully',
        data: candidates,
        status: 200,
      })
    } else {
      createLog(
        logLevel.error,
        'create candidates',
        actionType.logic,
        logMethod.post,
        'Candidate Already Exists',
      )
      return res.status(401).send({
        message: 'Candidate Already Exists',
        data: null,
        status: 401,
      })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'create candidates',
      actionType.logic,
      logMethod.post,
      error,
    )
    return res
      .status(500)
      .send({ message: 'Failed to create a Candidate', status: 500, error })
  }
}

export const updateCandidates = async (req, res) => {
  const { error } = candidateSchema.validate(req.body)
  if (error) {
    createLog(
      logLevel.error,
      'update candidates',
      actionType.logic,
      logMethod.put,
      error.details[0].message,
    )
    return res
      .status(400)
      .send({ message: error.details[0].message, status: 400, data: null })
  }
  const { candidateGuid } = req.params
  const { technologies } = req.body
  try {
    createLog(
      logLevel.info,
      'update candidates',
      actionType.request,
      logMethod.put,
      req.body,
    )
    const candidates = await Candidates.findOne({ where: { candidateGuid } })
    const { email, mobile_number } = req.body
    const existingCandidate = await Candidates.findOne({
      where: {
        [Op.and]: [
          { [Op.not]: { candidateGuid } },
          { [Op.or]: [{ email }, { mobile_number }] },
        ],
      },
    })
    if (existingCandidate) {
      return res.status(403).send({
        message: 'Candidates is already Exist',
        data: null,
        status: 403,
      })
    }
    if (candidates) {
      const updatedCandidateFields = { ...req.body }

      if (req.file) {
        updatedCandidateFields.document = `/${req.file.filename}`
      }
      await candidates.update(updatedCandidateFields)

      const existingTechIds = (
        await CandidatesTechnology.findAll({
          where: { candidates_id: candidates.id },
          attributes: ['technology_id'],
        })
      ).map(({ technology_id }) => technology_id.toString())

      const stringToNumbers = technologies.split(',').map(Number)
      const newTechIds = stringToNumbers.map(String)

      const idsToDelete = existingTechIds.filter(
        (techId) => !newTechIds.includes(techId),
      )
      const idsToAdd = newTechIds.filter(
        (techId) => !existingTechIds.includes(techId),
      )

      await CandidatesTechnology.destroy({
        where: {
          candidates_id: candidates.id,
          technology_id: idsToDelete,
        },
      })

      await Promise.all(
        idsToAdd.map((techId) => {
          return CandidatesTechnology.create({
            candidates_id: candidates.id,
            technology_id: techId,
          })
        }),
      )
      const existingTechIdsInTechIdTable = await CandiatesTechnologyId.findAll({
        where: { candidates_id: candidates.candidateGuid },
      })

      const newTechId = technologies.split(',').map(Number).map(String)

      const techIdsToDelete = existingTechIdsInTechIdTable
        .filter((existingId) => !newTechId.includes(existingId.technology_id))
        .map((idToDelete) => idToDelete.technology_id)

      const experienceIdsToDelete = existingTechIdsInTechIdTable
        .filter((existingId) => !newTechIds.includes(existingId.technology_id))
        .map((idToDelete) => idToDelete.experience_id)

      await CandiatesTechnologyId.destroy({
        where: {
          candidates_id: candidates.candidateGuid,
          technology_id: techIdsToDelete,
          experience_id: experienceIdsToDelete,
        },
      })

      await Promise.all(
        newTechIds.map(async (techId) => {
          const existingEntry = existingTechIdsInTechIdTable.find(
            (existingId) => existingId.technology_id === techId,
          )

          if (existingEntry) {
            await existingEntry.update({
              experience_id: candidates.experience,
            })
          } else {
            await CandiatesTechnologyId.create({
              candidates_id: candidates.candidateGuid,
              technology_id: techId,
              experience_id: candidates.experience,
            })
          }
        }),
      )

      createLog(
        logLevel.info,
        'update candidates',
        actionType.response,
        logMethod.put,
        candidates,
      )
      return res.status(200).send({
        message: 'Candidates Updated Successfully',
        data: candidates,
        status: 200,
      })
    } else {
      createLog(
        logLevel.error,
        'update candidates',
        actionType.logic,
        logMethod.put,
        'Candidates not found',
      )
      return res
        .status(404)
        .send({ message: 'Candidate is not found', data: null, status: 404 })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'update candidates',
      actionType.logic,
      logMethod.put,
      error,
    )
    return res.status(500).send({
      message: 'Failed to update the Candidate',
      status: 500,
      error,
    })
  }
}

export const deleteCandidates = async (req, res) => {
  const { candidateGuid } = req.params
  try {
    createLog(
      logLevel.info,
      'delete candidates',
      actionType.request,
      logMethod.delete,
      { candidateGuid },
    )
    const candidatesDelete = await Candidates.findOne({
      where: { candidateGuid },
    })
    if (candidatesDelete) {
      createLog(
        logLevel.info,
        'delete candidates',
        actionType.response,
        logMethod.delete,
        candidatesDelete,
      )
      await CandidatesTechnology.destroy({
        where: { candidates_id: candidatesDelete.id },
      })
      await candidatesDelete.destroy()

      return res
        .status(200)
        .send({ message: 'Candidates Deleted Successfully', status: 200 })
    } else {
      createLog(
        logLevel.error,
        'delete candidates',
        actionType.logic,
        logMethod.delete,
        'Candidates not found',
      )
      return res
        .status(404)
        .send({ message: 'Candidate Not Found', status: 404 })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'delete candidates',
      actionType.logic,
      logMethod.delete,
      error,
    )
    return res
      .status(500)
      .json({ message: 'Failed to delete the Candidate', status: 500 })
  }
}

export const getCandidates = async (req, res) => {
  try {
    createLog(
      logLevel.info,
      'get candidates',
      actionType.request,
      logMethod.get,
      req.body,
    )
    const {
      page,
      pageSize,
      search = '',
      technology,
      experience,
      hiringStatus,
      order = 'ASC',
      orderBy,
    } = req.query
    const orderObject = []
    if (orderBy && order) {
      orderObject.push([orderBy, order])
    }

    const whereConditions = {
      [Op.or]: [
        {
          first_name: {
            [Op.like]: '%' + search + '%',
          },
        },
        {
          last_name: {
            [Op.like]: '%' + search + '%',
          },
        },
        {
          email: {
            [Op.like]: '%' + search + '%',
          },
        },
      ],
    }

    if (experience) {
      whereConditions.experience = {
        [Op.in]: experience.split(',').map((expId) => parseInt(expId)),
      }
    }
    if (technology) {
      const candidatesWithTechnology = await Candidates.findAll({
        where: whereConditions,
        include: [
          {
            model: Technology,
            as: 'Technology',
            attributes: ['id'],
            through: { attributes: [] },
            where: {
              id: {
                [Op.in]: technology
                  .split(',')
                  .map((techId) => parseInt(techId)),
              },
            },
          },
        ],
      })

      const candidateIdsWithTechnology = candidatesWithTechnology.map(
        (candidate) => candidate.id,
      )

      whereConditions.id = {
        [Op.in]: candidateIdsWithTechnology,
      }
    }

    if (hiringStatus) {
      whereConditions.hiring_status = {
        [Op.in]: hiringStatus
          .split(',')
          .map((hiringStatusId) => parseInt(hiringStatusId)),
      }
    }
    if (req.body.user?.role_id && req.body.user?.role_id !== 1) {
      if (req.body.user.userGuid) {
        whereConditions.user_id = req.body.user.userGuid
      } else {
        whereConditions.recruiter_id = req.body.user?.role_id
      }
    }
    const candidate = await Pagination(
      Candidates,
      {
        order: orderObject.length > 0 ? [orderObject] : undefined,
        attributes: [
          'id',
          'candidateGuid',
          'first_name',
          'last_name',
          'email',
          'mobile_number',
          'document',
          'test_startTime',
          'test_endTime',
          'createdAt',
          'updatedAt',
          'invited_on',
          'applied_on',
        ],
        where: whereConditions,
        include: [
          {
            model: Technology,
            as: 'Technology',
            attributes: ['id', 'name'],
          },
          {
            model: Experience,
            as: 'experiences',
            attributes: ['id', 'name'],
          },
          {
            model: HiringStatus,
            attributes: ['id', 'name'],
          },
        ],
      },
      page,
      pageSize,
    )

    const items = await Pagination(Candidates, {
      order: orderObject.length > 0 ? [orderObject] : undefined,
      attributes: [
        'id',
        'candidateGuid',
        'first_name',
        'last_name',
        'email',
        'mobile_number',
        'document',
        'test_startTime',
        'test_endTime',
        'createdAt',
        'updatedAt',
        'invited_on',
        'applied_on',
      ],
      where: whereConditions,
      include: [
        {
          model: Technology,
          as: 'Technology',
          attributes: ['id', 'name'],
          through: { attributes: [] },
        },
        {
          model: Experience,
          as: 'experiences',
          attributes: ['id', 'name'],
        },
        {
          model: HiringStatus,
          attributes: ['id', 'name'],
        },
      ],
    })

    let pagination = {}
    const totalPages = Math.ceil(items.items.length / pageSize)
    if (candidate.isPagination) {
      pagination = {
        page: candidate.pages,
        pageSize: candidate.pageSizes,
        totalItems: items.items.length,
        totalPages,
      }
    }
    const updatedData = candidate.items.map((candidate) => ({
      id: candidate.id,
      candidateGuid: candidate.candidateGuid,
      first_name: candidate.first_name,
      last_name: candidate.last_name,
      email: candidate.email,
      mobile_number: candidate.mobile_number,
      document: candidate.document,
      test_startTime: candidate.test_startTime,
      test_endTime: candidate.test_endTime,
      createdAt: candidate.createdAt,
      updatedAt: candidate.updatedAt,
      invited_on: candidate.invited_on,
      applied_on: candidate.applied_on,
      technologies: candidate.Technology.map((tech) => ({
        id: tech?.id,
        name: tech?.name,
      })),
      experiences: {
        id: candidate?.experiences?.id,
        name: candidate?.experiences?.name,
      },
      hiringstatus: {
        id: candidate?.hiringstatus?.id,
        name: candidate?.hiringstatus?.name,
      },
    }))
    return res.status(200).send({
      message: 'Candidates Fetched Successfully',
      status: 200,
      data: updatedData,
      pagination,
    })
  } catch (error) {
    createLog(
      logLevel.error,
      'get candidates',
      actionType.logic,
      logMethod.get,
      error,
    )
    return res.status(500).send({
      message: 'Failed to fetch Candidate',
      error: error.message,
      status: 500,
      data: null,
    })
  }
}

export const getGenerateLink = async (req, res) => {
  try {
    const { candidates_id } = req.body
    const candidatesData = await CandiatesTechnologyId.findAll({
      where: { candidates_id },
    })

    if (candidates_id.length > 1) {
      const technologyIdSet = new Set()
      const experienceIdSet = new Set()

      candidatesData.forEach((detail) => {
        technologyIdSet.add(detail.technology_id)
        experienceIdSet.add(detail.experience_id)
      })

      const technologyIds = Array.from(technologyIdSet)
      const experienceIds = Array.from(experienceIdSet)
      const questionCount = await Questions.count({
        where: {
          technology_id: {
            [Op.in]: technologyIds,
          },
        },
      })
      const settingData = await Setting.findOne({})
      const totalQuestion = settingData?.dataValues?.noOfQuestion || 20
      if (questionCount < totalQuestion) {
        return res.status(403).send({
          message: 'Insufficient questions, Please add more questions',
          status: 403,
          data: null,
        })
      }
      const link = `technologyId=${technologyIds.join(
        ',',
      )}&experienceId=${experienceIds.join(',')}`

      const token = getJWTToken(link, { expiresIn: '24h' })
      for (const candidateId of candidates_id) {
        await Candidates.update(
          { generate_link: token, test_startTime: null, test_endTime: null },
          { where: { candidateGuid: candidateId } },
        )
      }

      return res.status(200).send({
        message: 'Link Created Successfully',
        status: 200,
        data: token,
      })
    } else if (candidates_id.length === 1) {
      const candidateId = candidates_id[0]
      const candidateTechSet = new Set()
      const candidateExpSet = new Set()

      candidatesData.forEach((detail) => {
        if (detail.candidates_id === candidateId) {
          candidateTechSet.add(detail.technology_id)
          candidateExpSet.add(detail.experience_id)
        }
      })

      const candidateTechIds = Array.from(candidateTechSet)
      const candidateExpIds = Array.from(candidateExpSet)
      const questionCount = await Questions.count({
        where: {
          technology_id: {
            [Op.in]: candidateTechIds,
          },
        },
      })
      const settingData = await Setting.findOne({})
      const totalQuestion = settingData?.dataValues?.noOfQuestion || 20
      if (questionCount < totalQuestion) {
        return res.status(403).send({
          message: 'Insufficient questions, Please add more questions',
          status: 403,
          data: null,
        })
      }
      const link = `CandidateID=${candidateId}&technologyId=${candidateTechIds.join(
        ',',
      )}&experienceId=${candidateExpIds.join(',')}`
      const token = getJWTToken(link, { expiresIn: '24h' })

      await Candidates.update(
        { generate_link: token, test_startTime: null, test_endTime: null },
        { where: { candidateGuid: candidateId } },
      )

      return res.status(200).send({
        message: 'Link Created Successfully',
        status: 200,
        data: token,
      })
    }
  } catch (error) {
    return res.status(500).send({
      message: 'Internal server error',
      status: 500,
      data: error,
    })
  }
}

export const getLinkDetails = async (req, res) => {
  try {
    const { token } = req.params

    const decodedIds = decryptJWTToken(token).data
    const candidateId = new URLSearchParams(decodedIds)
    const getId = candidateId.get('CandidateID')
    const getTechId = candidateId.get('technologyId')
    const getExpId = candidateId.get('experienceId')
    const candidateDetails = []
    const techIds = getTechId.split(',').map(Number)
    const findtechnology = await Technology.findAll({
      where: { id: techIds },
      attributes: ['id', 'name'],
    })
    const findexperience = await Experience.findAll({
      where: { id: getExpId },
      attributes: ['id', 'name'],
    })

    if (getId) {
      const candidate = await Candidates.findOne({
        where: { candidateGuid: getId },
        attributes: ['first_name', 'last_name', 'email'],
        include: [
          {
            model: Technology,
            as: 'Technology',
            attributes: ['id', 'name'],
            through: { attributes: [] },
          },
          { model: Experience, as: 'experiences', attributes: ['id', 'name'] },
        ],
      })

      if (candidate) {
        candidateDetails.push(candidate)
      }

      return res.status(200).send({
        message: 'Candidate details fetched successfully',
        candidateDetails,
      })
    } else {
      return res.status(200).send({
        message: 'Candidate details fetched successfully',
        status: 200,
        candidateDetails: [
          {
            Technology: findtechnology,
            experiences: findexperience.reduce((acc, exp) => {
              acc[exp.id] = exp
              return acc
            }),
          },
        ],
      })
    }
  } catch (error) {
    return res.status(500).send({
      message: 'Internal server error',
      status: 500,
      data: null,
    })
  }
}

export const candidatesTest = async (req, res) => {
  const { technology_id, experience_id, candidates } = req.body
  try {
    let questionsData = []
    let technologyIds = []

    const currentTime = new Date()
    await Candidates.update(
      { test_startTime: currentTime },
      { where: { candidateGuid: candidates.candidateGuid } },
    )

    try {
      const questionCounts = await Questions.findAll({
        attributes: [
          'technology_id',
          [Sequelize.fn('COUNT', 'id'), 'questionCount'],
        ],
        where: {
          technology_id: {
            [Op.in]: technology_id,
          },
        },
        group: ['technology_id'],
        order: [[Sequelize.literal('questionCount'), 'ASC']],
      })

      const resultArray = questionCounts.map((item) =>
        item.dataValues.technology_id.toString(),
      )

      technologyIds = resultArray
    } catch (error) {
      return res.status(500).send({
        message: 'Internal server error',
        status: 500,
        data: null,
      })
    }

    const totalquestion = await Setting.findOne({})
    const question = totalquestion?.dataValues?.noOfQuestion || 20
    const totalTechIds = technology_id.length
    let cnt = totalTechIds
    let questiomDataCount = question
    for (const techId of technologyIds) {
      const count = await Questions.findAll({
        where: {
          technology_id: techId,
          experience_id,
        },
      })
      let whereClause = {}
      let flag = false
      const questionsLimit =
        totalTechIds === 1
          ? questiomDataCount
          : Math.ceil(questiomDataCount / cnt)
      if (count >= questionsLimit) {
        flag = false
        whereClause = {
          technology_id: techId,
          experience_id,
        }
      } else {
        flag = true
        whereClause = {
          technology_id: techId,
        }
      }

      if (flag) {
        let limitCount = questionsLimit
        const questions = await Questions.findAll({
          where: {
            technology_id: techId,
            experience_id,
          },
          attributes: [
            'id',
            'Question',
            'technology_id',
            'experience_id',
            'questiontype_id',
          ],
          include: [
            { model: Answers, attributes: ['id', 'answer', 'Question_id'] },
          ],
          order: connection.literal('RAND()'),
          limit: questionsLimit,
        })
        questionsData.push(...questions)
        questiomDataCount = questiomDataCount - questions.length
        limitCount = limitCount - questions.length
        const moreQuestions = await Questions.findAll({
          where: {
            technology_id: techId,
            experience_id: {
              [Op.ne]: experience_id,
            },
          },
          attributes: [
            'id',
            'Question',
            'technology_id',
            'experience_id',
            'questiontype_id',
          ],
          include: [
            { model: Answers, attributes: ['id', 'answer', 'Question_id'] },
          ],
          order: connection.literal('RAND()'),
          limit: limitCount,
        })
        questionsData.push(...moreQuestions)
        questiomDataCount = questiomDataCount - moreQuestions.length
        cnt--
      } else {
        const questions = await Questions.findAll({
          where: whereClause,
          attributes: [
            'id',
            'Question',
            'technology_id',
            'experience_id',
            'questiontype_id',
          ],
          include: [
            { model: Answers, attributes: ['id', 'answer', 'Question_id'] },
          ],
          order: connection.literal('RAND()'),
          limit: questionsLimit,
        })

        questiomDataCount = questiomDataCount - questions.length
        questionsData.push(...questions)
        cnt--
      }
    }
    questionsData.sort(() => Math.random() - 0.5)
    questionsData = questionsData.slice(0, question)

    return res.status(200).send({
      message: 'Questions Fetched Successfully',
      status: 200,
      data: questionsData,
    })
  } catch (error) {
    return res.status(500).send({
      message: 'Internal server error',
      status: 500,
      data: null,
    })
  }
}

export const candidateLogin = async (req, res) => {
  try {
    const { email, token } = req.body
    const candidate = await Candidates.findOne({
      where: { email },
    })
    if (!candidate || token !== candidate.generate_link) {
      return res
        .status(404)
        .send({ message: 'Candidate not exist ', status: 404, data: null })
    }

    if (candidate.test_startTime && candidate.test_endTime) {
      return res.status(402).send({
        message: 'Candidate test is already completed',
        status: 402,
        data: null,
      })
    } else if (candidate.test_startTime) {
      return res.status(403).send({
        message:
          'This link has been expired. Please contact HR for a new link and try again',
        status: 403,
        data: null,
      })
    } else {
      const responseData = {
        first_name: candidate.first_name,
        last_name: candidate.last_name,
        email: candidate.email,
        technologies: candidate.technologies,
        experience: candidate.experience,
      }
      const candidateGuid = candidate.candidateGuid
      const getToken = getJWTToken(
        { candidateGuid, email },
        { expiresIn: '24h' },
      )
      return res.status(200).send({
        message: 'Candidate Logged in Successfully',
        status: 200,
        data: responseData,
        getToken,
      })
    }
  } catch (error) {
    return res.status(500).send({
      message: 'Internal server error',
      status: 500,
      data: null,
      error: error.message,
    })
  }
}

export const candidatesTestResult = async (req, res) => {
  const { testResult, candidates, questionsData } = req.body
 
  if (!testResult || !Array.isArray(testResult)) {
    return res.status(400).send({ message: 'Missing or invalid testResult' })
  }
  if (!candidates || !candidates.candidateGuid) {
    return res.status(400).send({ message: 'Missing candidate data' })
  }
  if (!Array.isArray(questionsData)) {
    return res.status(400).send({ message: 'Missing or invalid questionsData' })
  }


  let resultArray = []
  resultArray = testResult
  questionsData.forEach((question) => {
    const exists = testResult.some(
      (result) => result.question_id === question.id,
    )
    if (!exists) {
      resultArray.push({
        question_id: question.id,
        selectedAnswers: '',
      })
    }
  })

  try {
    const endTime = new Date()
    const candidate = await Candidates.findOne({
      where: { candidateGuid: candidates.candidateGuid },
    })
    if (candidate) {
      createLog(
        logLevel.info,
        'candidatesTestResult',
        actionType.request,
        logMethod.post,
        req.body,
      )
      const resultWithCorrectAnswers = []
      let correctAnswered = 0
      let blankAnswered = 0
      let wrongAnswered = 0
      // find technologyname
      const technologyIds = candidate.technologies
        .split(',')
        .map((techId) => Number(techId.trim()))
      const technologyNames = await Technology.findAll({
        attributes: ['name', 'passingPercentage'],
        where: { id: technologyIds },
      })

      const technologyNamesArray = technologyNames.map((tech) => tech.name)
      const technologyPassingPercentageArray = technologyNames.map(
        (tech) => tech.passingPercentage,
      )

      // Calculate total using reduce sum of passingpersentage
      const totalPassingPercentage = technologyPassingPercentageArray.reduce(
        (total, percentage) => total + percentage,
        0,
      )

      // find experience name
      const experienceIds = candidate.experience
      const experienceNames = await Experience.findAll({
        attributes: ['name'],
        where: { id: experienceIds },
      })
      const experienceNamesArray = experienceNames.map((exp) => exp.name)
      for (const result of resultArray) {
        const { question_id, selectedAnswers } = result

        const data = selectedAnswers
        let answers = []
        if (typeof data === 'number') {
          answers.push(data)
        } else {
          answers = data.split(',').map(Number)
        }

        const correctAnswer = await Answers.findAll({
          where: { question_id, is_correct: 1 },
          attributes: ['id', 'answer'],
        })

        const selectedAnswerDetails = await Answers.findAll({
          where: {
            id: {
              [Op.in]: answers,
            },
          },
          attributes: ['id', 'answer'],
        })

        let selectedAnswerDetail = ''
        let selectedAnswerDetailId = ''
        if (selectedAnswerDetails && selectedAnswerDetails.length > 1) {
          selectedAnswerDetails.forEach((element) => {
            selectedAnswerDetail += element.answer + ','
            selectedAnswerDetailId += element.id + ','
          })
        } else {
          selectedAnswerDetail = selectedAnswerDetails?.[0]?.answer ?? ''
          selectedAnswerDetailId = selectedAnswerDetails?.[0]?.id ?? ''
        }

        let correctAnswers = ''
        let correctAnswersId = ''
        if (correctAnswer && correctAnswer.length > 1) {
          correctAnswer.forEach((element) => {
            correctAnswers += element.answer + ','
            correctAnswersId += element.id + ','
          })
        } else {
          correctAnswers = correctAnswer?.[0]?.answer ?? ''
          correctAnswersId = correctAnswer?.[0]?.id ?? ''
        }
        const resultObject = {
          question_id,
          selectedAnswer: selectedAnswerDetail
            ? {
                id: selectedAnswerDetailId,
                answer: selectedAnswerDetail,
              }
            : '-',

          correctAnswer: correctAnswer && {
            id: correctAnswersId,
            answer: correctAnswers,
          },
        }

        resultWithCorrectAnswers.push(resultObject)
        if (resultObject) {
          if (!resultObject?.selectedAnswer?.id) {
            blankAnswered++
          } else if (
            resultObject &&
            resultObject.selectedAnswer &&
            resultObject.selectedAnswer.answer ===
              resultObject.correctAnswer.answer
          ) {
            correctAnswered++
          } else {
            wrongAnswered++
          }
        } else {
          blankAnswered++
        }
      }

      const passingPercentage = Math.round(
        totalPassingPercentage / technologyPassingPercentageArray.length,
      )

      const totalQuestions = resultArray.length
      const stringPercentage = (
        (correctAnswered / totalQuestions) *
        100
      ).toFixed()
      const percentage = Number(stringPercentage)
      const passStatus = percentage >= passingPercentage ? 'Pass' : 'Fail'
      const passingPercentageWithSymbol = passingPercentage + '%'
      const PercentageWithSymbol = percentage + '%'
      const testResultData = {
        Testresult: resultWithCorrectAnswers,
        total_questions: totalQuestions,
        correct_answers: correctAnswered,
        blank_responses: blankAnswered,
        wrong_answers: wrongAnswered,
        pass_status: passStatus,
        percentage: PercentageWithSymbol,
        passingPercentage: passingPercentageWithSymbol,
      }
      createLog(
        logLevel.info,
        'candidatesTestResult',
        actionType.response,
        logMethod.post,
        testResultData,
      )

      const newHiringStatusId =
        passStatus === 'Pass'
          ? await HiringStatus.findOne({
              where: { name: 'Move to Next Round' },
              attributes: ['id'],
            })
          : await HiringStatus.findOne({
              where: { name: 'Rejected' },
              attributes: ['id'],
            })
      const candidateProfile = await CandidateProfile.findOne({
        where: { candidate_id: candidates.candidateGuid },
        order: [['created_at', 'DESC']],
        limit: 1,
      })
      const currentDate = candidate?.dataValues?.createdAt
      const lastExamDate = candidateProfile?.dataValues?.createdAt

      if (lastExamDate && currentDate) {
        const monthsDiff =
          (currentDate.getFullYear() - lastExamDate.getFullYear()) * 12 +
          (currentDate.getMonth() - lastExamDate.getMonth())
        if (monthsDiff >= config.REEXAM_MONTH) {
          await CandidateProfile.create({
            candidate_id: candidates.candidateGuid,
            technology: candidates.technologies,
            experience: candidates.experience,
            status: newHiringStatusId?.dataValues?.id,
            exam_date: endTime,
          })
        } else {
          await CandidateProfile.update(
            {
              candidate_id: candidates.candidateGuid,
              technology: candidates.technologies,
              experience: candidates.experience,
              status: newHiringStatusId?.dataValues?.id,
              updatedAt: endTime,
              exam_date: endTime,
            },
            { where: { id: candidateProfile.id } },
          )
        }
      }
      await Candidates.update(
        {
          test_result: JSON.stringify(testResultData),
          test_endTime: endTime,
          hiring_status: newHiringStatusId?.dataValues?.id,
        },
        { where: { candidateGuid: candidates.candidateGuid } },
      )
      const resultFind = await Candidates.findOne({
        where: { candidateGuid: candidates.candidateGuid },
      })
      const testResults = JSON.parse(resultFind.test_result)
      const findQuestionID = testResults.Testresult.map(
        (data) => data.question_id,
      )
      const questions = await Questions.findAll({
        where: { id: findQuestionID },
        attributes: ['id', 'question'],
      })
      const formattedTestResult = testResults.Testresult.map((result) => {
        const question = questions.find((q) => q.id === result.question_id)
        return {
          question_id: result.question_id,
          question: question ? question.question : '',
          selectedAnswer: result.selectedAnswer,
          correctAnswer: result.correctAnswer,
        }
      })
      try {
        await sendSuccessEmailHr(
          candidate.first_name,
          candidate.last_name,
          experienceNamesArray,
          technologyNamesArray.join(', '),
          totalQuestions,
          correctAnswered,
          wrongAnswered,
          blankAnswered,
          passStatus,
          formattedTestResult,
          percentage,
          passingPercentage,
        )
      } catch (emailError) {
        console.error('Failed to send HR email:', emailError)
        createLog(
          logLevel.error,
          'candidatesTestResult',
          actionType.logic,
          logMethod.post,
          `Email error: ${emailError?.message || emailError}`,
        )
      }
      
      return res.status(200).send({
        message: 'Your exam has been completed,HR will contact you soon!',
        status: 200,
      })
    } else {
      createLog(
        logLevel.error,
        'candidatesTestResult',
        actionType.logic,
        logMethod.post,
        'Candidate not found',
      )
      return res.status(404).send({
        message: 'Candidate is not found',
        status: 404,
        data: null,
      })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'candidatesTestResult',
      actionType.logic,
      logMethod.post,
      error,
    )
    return res.status(500).send({
      message: 'Internal server error',
      status: 500,
      data: error,
    })
  }
}

export const viewTestResult = async (req, res) => {
  const { candidateGuid } = req.params

  try {
    const candidate = await Candidates.findOne({
      where: { candidateGuid },
      include: [
        {
          model: Technology,
          as: 'Technology',
          attributes: ['id', 'name'],
          through: { attributes: [] },
        },
        { model: Experience, as: 'experiences', attributes: ['id', 'name'] },
      ],
    })

    if (!candidate) {
      return res.status(404).send({
        message: 'Candidate is not found',
        status: 404,
        data: null,
      })
    }

    const resultFind = await Candidates.findOne({ where: { candidateGuid } })
    const testResultData = JSON.parse(resultFind.test_result)
    const findQuestionID = testResultData.Testresult.map(
      (data) => data.question_id,
    )
    const questions = await Questions.findAll({
      where: { id: findQuestionID },
      attributes: ['id', 'question'],
    })

    if (!testResultData) {
      return res.status(404).send({
        message: 'Result not found!',
        status: 404,
        data: null,
      })
    }

    const formattedTestResult = testResultData.Testresult.map((result) => {
      const question = questions.find((q) => q.id === result.question_id)
      return {
        question_id: result.question_id,
        question: question ? question.question : '',
        selectedAnswer: result.selectedAnswer,
        correctAnswer: result.correctAnswer,
      }
    })

    return res.status(200).send({
      message: 'Test Result Data Fetched Successfully',
      candidate: {
        first_name: candidate.first_name,
        last_name: candidate.last_name,
        Technology: candidate.Technology,
        experiences: candidate.experiences,
      },
      testResult: [...formattedTestResult],
      totalresult: {
        total_questions: testResultData.total_questions,
        correct_answers: testResultData.correct_answers,
        blank_responses: testResultData.blank_responses,
        wrong_answers: testResultData.wrong_answers,
        pass_status: testResultData.pass_status,
        percentage: testResultData.percentage,
        passingPercentage: testResultData.passingPercentage,
      },
    })
  } catch (error) {
    return res.status(500).send({
      message: 'Internal server error',
      status: 500,
      error: error.message,
      data: null,
    })
  }
}

export const getCandidateResume = async (req, res) => {
  const { candidateGuid } = req.params

  try {
    const candidate = await Candidates.findOne({
      where: { candidateGuid },
    })
    const resumeUrl = candidate?.document
    if (!resumeUrl) {
      return res.status(404).send({
        message: 'Resume not found!',
        status: 404,
        data: null,
      })
    }
    return res.status(200).send({
      message: 'Resume Fetched Successfully',
      status: 200,
      data: resumeUrl,
    })
  } catch (error) {
    return res.status(500).send({
      message: 'Internal server error',
      data: null,
    })
  }
}

export const getCandidateProfile = async (req, res) => {
  const { candidateGuid } = req.params

  try {
    const candidate = await CandidateProfile.findAll({
      where: { candidate_id: candidateGuid },
      attributes: ['id', 'candidate_id', 'exam_date', 'technology'],
      include: [
        {
          model: Experience,
          as: 'experiences',
          attributes: ['id', 'name'],
        },
        {
          model: HiringStatus,
          attributes: ['id', 'name'],
        },
      ],
    })
    const technologyIds = candidate[0]?.technology
      .split(',')
      .map(Number)
      .filter(Boolean)
    const technologyDetails = await Technology.findAll({
      where: { id: technologyIds },
      attributes: ['id', 'name'],
    })
    candidate[0].dataValues.Technology = technologyDetails
    delete candidate[0]?.dataValues?.technology

    if (candidate.length < 1) {
      return res.status(404).send({
        message: 'Candidate is not Found',
      })
    } else {
      return res.status(200).send({
        message: 'candidateProfile Fetched Successfully',
        status: 200,
        data: candidate,
      })
    }
  } catch (error) {
    return res.status(500).send({
      message: 'Internal server error',
      error: error.message,
      data: null,
    })
  }
}
