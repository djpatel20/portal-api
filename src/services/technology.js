import { Op } from 'sequelize'
import {
  actionType,
  createLog,
  logLevel,
  logMethod,
} from '../middlewares/winstonLogger'
import Technology from '../db/models/technology'
import { idSchema } from '../validators/comman'
import {
  createTechnologySchema,
  updateTechnologySchema,
} from '../validators/technology'
import { Pagination, userType } from '../utils/helper'
import { Candidates, Questions } from '../db/models'

// Get All technology
export const getAllTechnologies = async (req, res) => {
  try {
    createLog(
      logLevel.info,
      'get all technologies',
      actionType.request,
      logMethod.get,
      req.body,
    )
    const { page, pageSize, order = 'ASC', search = '', orderBy } = req.query
    const orderObject = []
    if (orderBy && order) {
      orderObject.push([orderBy, order])
    }
    const technologies = await Pagination(
      Technology,
      {
        order: orderObject.length > 0 ? [orderObject] : undefined,
        attributes: ['id', 'name', 'passingPercentage'],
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
    if (technologies.isPagination) {
      pagination = {
        page: technologies.pages,
        pageSize: technologies.pageSizes,
        totalItems: technologies.totalItems,
        totalPages: technologies.totalPages,
      }
    }
    return res.status(200).send({
      message: 'Technologies fetched successfully',
      status: 200,
      data: technologies.items,
      pagination,
    })
  } catch (error) {
    createLog(
      logLevel.error,
      'get all technologies',
      actionType.logic,
      logMethod.get,
      error,
    )
    return res.status(500).send({
      message: 'Failed to fetch technologies',
      status: 500,
      data: null,
    })
  }
}

// Get a technology by ID
export const getTechnologyById = async (req, res) => {
  const { id } = req.params
  try {
    createLog(
      logLevel.info,
      'get technology by ID',
      actionType.request,
      logMethod.get,
      req.body,
    )
    const technology = await Technology.findByPk(id, {
      attributes: ['id', 'name', 'passingPercentage'],
    })
    if (technology) {
      return res.status(200).send({
        message: 'Technologies fetched successfully',
        data: technology,
        status: 200,
      })
    } else {
      return res
        .status(404)
        .send({ message: 'Technology not found', data: null, status: 404 })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'get technology by ID',
      actionType.logic,
      logMethod.get,
      error,
    )
    return res.status(500).send({
      message: 'Failed to fetch technologies',
      status: 500,
      data: null,
    })
  }
}

// Create a new technology
export const createTechnology = async (req, res) => {
  const { error } = createTechnologySchema.validate(req.body)
  createLog(
    logLevel.info,
    'create technology',
    actionType.request,
    logMethod.post,
    req.body,
  )
  if (error) {
    createLog(
      logLevel.error,
      'create technology',
      actionType.logic,
      logMethod.post,
      error.details[0].message,
    )
    return res
      .status(400)
      .send({ message: error.details[0].message, status: 400, data: null })
  }
  const { name, passingPercentage, user } = req.body
  if (user?.role_id === userType) {
    return res.status(401).send({ message: 'Access Denied!' })
  }
  try {
    createLog(
      logLevel.info,
      'create technology',
      actionType.request,
      logMethod.post,
      { name },
    )
    const existingTechnology = await Technology.findAll({
      where: {
        name,
      },
      attributes: ['id', 'name', 'passingPercentage'],
    })
    if (existingTechnology && existingTechnology.length <= 0) {
      const technology = await Technology.create({ name, passingPercentage })
      createLog(
        logLevel.info,
        'create technology',
        actionType.response,
        logMethod.post,
        technology,
      )
      return res.status(200).send({
        message: 'Technologies created successfully',
        data: technology,
        status: 200,
      })
    } else {
      createLog(
        logLevel.error,
        'create technology',
        actionType.logic,
        logMethod.post,
        'Technology already exist',
      )
      return res.status(401).send({
        message: 'Technology already exist',
        data: null,
        status: 401,
      })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'create technology',
      actionType.logic,
      logMethod.post,
      error,
    )
    return res.status(500).send({
      message: 'Failed to create a technology',
      status: 500,
      data: null,
    })
  }
}

// Update a technology by ID
export const updateTechnology = async (req, res) => {
  const { error } = updateTechnologySchema.validate(req.body)
  if (error) {
    createLog(
      logLevel.error,
      'update technology',
      actionType.logic,
      logMethod.put,
      error.details[0].message,
    )
    return res
      .status(400)
      .send({ message: error.details[0].message, status: 400, data: null })
  }
  const { name, id, passingPercentage, user } = req.body
  if (user?.role_id === userType) {
    return res.status(401).send({ message: 'Access Denied!' })
  }
  try {
    createLog(
      logLevel.info,
      'update technology',
      actionType.request,
      logMethod.put,
      { id, name },
    )
    const technology = await Technology.findByPk(id, {
      attributes: ['id', 'name', 'passingPercentage'],
    })
    if (technology) {
      technology.name = name
      technology.passingPercentage = passingPercentage
      await technology.save()
      createLog(
        logLevel.info,
        'update technology',
        actionType.response,
        logMethod.put,
        technology,
      )
      return res.status(200).send({
        message: 'Technologies updated successfully',
        data: technology,
        status: 200,
      })
    } else {
      createLog(
        logLevel.error,
        'update technology',
        actionType.logic,
        logMethod.put,
        'Technology not found',
      )
      return res
        .status(404)
        .send({ message: 'Technology not found', data: null, status: 404 })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'update technology',
      actionType.logic,
      logMethod.put,
      error,
    )
    return res.status(500).send({
      message: 'Failed to update the technology',
      status: 500,
      data: null,
    })
  }
}

// Delete a technology by ID
export const deleteTechnology = async (req, res) => {
  const { error } = idSchema.validate(req.params)
  if (error) {
    createLog(
      logLevel.error,
      'delete technology',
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
      'delete technology',
      actionType.request,
      logMethod.delete,
      { id },
    )
    const technology = await Technology.findByPk(id, {
      attributes: ['id', 'name', 'passingPercentage'],
    })
    if (technology) {
      const question = await Questions.count({
        where: {
          technology_id: id,
          is_deleted: false,
        },
      })

      if (question && question > 0) {
        return res.status(400).send({
          message:
            'Question is already exists with ' +
            technology.dataValues.name +
            ' so, you cannot delete this technology',
          status: 400,
          data: null,
        })
      } else {
        const candidateCount = await Candidates.count({
          where: {
            technologies: {
              [Op.like]: `%${id}%`,
            },
          },
        })

        if (candidateCount && candidateCount > 0) {
          return res.status(400).send({
            message:
              'Candidate is already exists with ' +
              technology.dataValues.name +
              ' so, you cannot delete this technology',
            status: 400,
            data: null,
          })
        } else {
          await technology.destroy()
          createLog(
            logLevel.info,
            'delete technology',
            actionType.response,
            logMethod.delete,
            technology,
          )
          return res.status(200).send({
            message: 'Technologies deleted successfully',
            status: 200,
            data: 1,
          })
        }
      }
    } else {
      createLog(
        logLevel.error,
        'delete technology',
        actionType.logic,
        logMethod.delete,
        'Technology not found',
      )
      return res
        .status(404)
        .send({ message: 'Technology not found', status: 404, data: null })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'delete technology',
      actionType.logic,
      logMethod.delete,
      error,
    )
    return res.status(500).json({
      message: 'Failed to delete the technology',
      status: 500,
      data: null,
    })
  }
}
