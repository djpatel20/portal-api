import {
  actionType,
  createLog,
  logLevel,
  logMethod,
} from '../middlewares/winstonLogger'
import Experience from '../db/models/experience'
import {
  createExperienceSchema,
  updateExperienceSchema,
} from '../validators/experience'
import { idSchema } from '../validators/comman'
import { Pagination, userType } from '../utils/helper'
import { Op, Sequelize } from 'sequelize'
import { Questions } from '../db/models'

// Create a new experience
export const createExperience = async (req, res) => {
  const { error } = createExperienceSchema.validate(req.body)
  createLog(
    logLevel.info,
    'create experience',
    actionType.request,
    logMethod.post,
    req.body,
  )
  if (error) {
    createLog(
      logLevel.error,
      'create experience',
      actionType.request,
      logMethod.post,
      error.details[0].message,
    )
    return res
      .status(400)
      .send({ message: error.details[0].message, status: 400, data: null })
  }
  const { name, user } = req.body
  if (user?.role_id === userType) {
    return res.status(401).send({ message: 'Access Denied!' })
  }
  try {
    const existingExperience = await Experience.findAll({
      where: {
        name,
      },
      attributes: ['id', 'name'],
    })
    if (existingExperience && existingExperience.length <= 0) {
      const experience = await Experience.create({ name })
      createLog(
        logLevel.info,
        'create experience',
        actionType.logic,
        logMethod.post,
        experience,
      )
      return res.status(200).send({
        message: 'Experience created successfully',
        data: experience,
        status: 200,
      })
    } else {
      createLog(
        logLevel.error,
        'create experience',
        actionType.request,
        logMethod.post,
        'Experience already exists',
      )
      return res.status(401).send({
        message: 'Experience already exists',
        data: null,
        status: 401,
      })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'create experience',
      actionType.logic,
      logMethod.post,
      error,
    )
    return res.status(500).send({
      message: 'Failed to create an experience',
      status: 500,
      data: null,
    })
  }
}

export const updatesExperience = async (req, res) => {
  const { error } = updateExperienceSchema.validate(req.body)
  if (error) {
    createLog(
      logLevel.error,
      'update experience',
      actionType.logic,
      logMethod.put,
      error.details[0].message,
    )
    return res
      .status(400)
      .send({ message: error.details[0].message, status: 400, data: null })
  }
  const { name, id, user } = req.body
  if (user?.role_id === userType) {
    return res.status(401).send({ message: 'Access Denied!' })
  }
  try {
    createLog(
      logLevel.info,
      'update experience',
      actionType.request,
      logMethod.put,
      { id, name },
    )
    const experience = await Experience.findByPk(id, {
      attributes: ['id', 'name'],
    })
    if (experience) {
      experience.name = name
      await experience.save()
      createLog(
        logLevel.info,
        'update experience',
        actionType.response,
        logMethod.put,
        experience,
      )
      return res.status(200).send({
        message: 'Experience updated successfully',
        data: experience,
        status: 200,
      })
    } else {
      createLog(
        logLevel.error,
        'update experience',
        actionType.logic,
        logMethod.put,
        'Experience not found',
      )
      return res
        .status(404)
        .send({ message: 'Experience not found', data: null, status: 404 })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'update experience',
      actionType.logic,
      logMethod.put,
      error,
    )
    return res.status(500).send({
      message: 'Failed to update the experience',
      status: 500,
      data: null,
    })
  }
}

// Get All experience
export const getAllExperience = async (req, res) => {
  try {
    createLog(
      logLevel.info,
      'get all experiences',
      actionType.request,
      logMethod.get,
      req.body,
    )
    const { page, pageSize, order, search = '' } = req.query
    let orderConfig = []
    if (order) {
      orderConfig = [[Sequelize.literal('name'), order.toUpperCase()]]
    }
    const experiences = await Pagination(
      Experience,
      {
        attributes: ['id', 'name'],
        order: orderConfig,
        where: {
          name: {
            [Op.like]: '%' + search + '%',
          },
        },
      },
      page,
      pageSize,
    )
    let pagination = {}
    if (experiences.isPagination) {
      pagination = {
        page: experiences.pages,
        pageSize: experiences.pageSizes,
        totalItems: experiences.totalItems,
        totalPages: experiences.totalPages,
      }
    }
    return res.status(200).send({
      message: 'Experiences fetched successfully',
      status: 200,
      data: experiences.items,
      pagination,
    })
  } catch (error) {
    createLog(
      logLevel.error,
      'get all experiences',
      actionType.logic,
      logMethod.get,
      error,
    )
    return res.status(500).send({
      message: 'Failed to fetch experiences',
      status: 500,
      data: null,
    })
  }
}

// Get a experience by Id
export const getExperienceById = async (req, res) => {
  const { id } = req.params
  try {
    createLog(
      logLevel.info,
      'get experience by Id',
      actionType.request,
      logMethod.get,
      req.body,
    )
    const experience = await Experience.findByPk(id, {
      attributes: ['id', 'name'],
    })
    if (experience) {
      return res.status(200).send({
        message: 'Experiences fetched successfully',
        data: experience,
        status: 200,
      })
    } else {
      return res
        .status(404)
        .send({ message: 'Experience not found', data: null, status: 404 })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'get experience by Id',
      actionType.logic,
      logMethod.get,
      error,
    )
    return res.status(500).send({
      message: 'Failed to fetch experiences',
      status: 500,
      data: null,
    })
  }
}

// Delete experience by id
export const deleteExperience = async (req, res) => {
  const { error } = idSchema.validate(req.params)
  if (error) {
    createLog(
      logLevel.error,
      'delete experience',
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
  if (user?.role_id === userType) {
    return res.status(401).send({ message: 'Access Denied!' })
  }
  try {
    createLog(
      logLevel.info,
      'delete experience',
      actionType.request,
      logMethod.delete,
      { id },
    )
    const experience = await Experience.findByPk(id, {
      attributes: ['id', 'name'],
    })
    if (experience) {
      const question = await Questions.count({
        where: {
          experience_id: id,
          is_deleted: false,
        },
      })

      if (question && question > 0) {
        return res.status(400).send({
          message:
            'Question is already exists with ' +
            experience.dataValues.name +
            ' so, you cannot delete this experiance',
          status: 400,
          data: null,
        })
      } else {
        await experience.destroy()
        createLog(
          logLevel.info,
          'delete experience',
          actionType.response,
          logMethod.delete,
          experience,
        )
        return res.status(200).send({
          message: 'Experience deleted successfully',
          status: 200,
          data: 1,
        })
      }
    } else {
      createLog(
        logLevel.error,
        'delete experience',
        actionType.logic,
        logMethod.delete,
        'Experience not found',
      )
      return res
        .status(404)
        .send({ message: 'Experience not found', status: 404, data: null })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'delete experience',
      actionType.logic,
      logMethod.delete,
      error,
    )
    return res.status(500).json({
      message: 'Failed to delete the experience',
      status: 500,
      data: null,
    })
  }
}
