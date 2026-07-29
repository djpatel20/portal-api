import {
  createHiringStatusSchema,
  updateHiringStatusSchema,
} from '../validators/hiringstatus'
import {
  actionType,
  createLog,
  logLevel,
  logMethod,
} from '../middlewares/winstonLogger'
import { HiringStatus } from '../db/models/index'
import { Pagination, userType } from '../utils/helper'
import { Op } from 'sequelize'
import { idSchema } from '../validators/comman'
const { Sequelize } = require('sequelize')

export const createHiringStatus = async (req, res) => {
  const { error } = createHiringStatusSchema.validate(req.body)
  createLog(
    logLevel.info,
    'create hiringStatus',
    actionType.request,
    logMethod.post,
    req.body,
  )
  if (error) {
    createLog(
      logLevel.error,
      'create hiringStatus',
      actionType.request,
      logMethod.post,
      error.details[0].message,
    )
    return res
      .status(400)
      .send({ message: error.details[0].message, status: 400, data: null })
  }
  const { name } = req.body
  const { user } = req.body
  if (user?.role_id === userType) {
    return res.status(401).send({ message: 'Access Denied!' })
  }
  try {
    const existingHirinStatus = await HiringStatus.findAll({
      where: {
        name,
      },
    })
    if (existingHirinStatus && existingHirinStatus.length <= 0) {
      const hiringStatus = await HiringStatus.create({ name })
      createLog(
        logLevel.info,
        'create hiringStatus',
        actionType.logic,
        logMethod.post,
        hiringStatus,
      )
      return res.status(200).send({
        message: 'Hiring Status created successfully',
        data: hiringStatus,
        status: 200,
      })
    } else {
      createLog(
        logLevel.error,
        'create hiringStatus',
        actionType.request,
        logMethod.post,
        'Hiring Status already exists',
      )
      return res.status(401).send({
        message: 'Hiring Status already exists',
        data: null,
        status: 401,
      })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'create hiringStatus',
      actionType.logic,
      logMethod.post,
      error,
    )
    return res.status(500).send({
      message: 'Failed to create a Hiring Status',
      status: 500,
      data: null,
    })
  }
}

export const updateHirigstatus = async (req, res) => {
  const { error } = updateHiringStatusSchema.validate(req.body)
  if (error) {
    createLog(
      logLevel.error,
      'update hiringStatus',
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
      'update hiringStatus',
      actionType.request,
      logMethod.put,
      { id, name },
    )
    const hiringStatus = await HiringStatus.findByPk(id, {
      attributes: ['id', 'name'],
    })
    if (hiringStatus) {
      hiringStatus.name = name
      await hiringStatus.save()
      createLog(
        logLevel.info,
        'update hiringStatus',
        actionType.response,
        logMethod.put,
        hiringStatus,
      )
      return res.status(200).send({
        message: 'Hiring Status updated successfully',
        data: hiringStatus,
        status: 200,
      })
    } else {
      createLog(
        logLevel.error,
        'update hiringStatus',
        actionType.logic,
        logMethod.put,
        'HiringStatus not found',
      )
      return res
        .status(404)
        .send({ message: 'HiringStatus not found', data: null, status: 404 })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'update hiringStatus',
      actionType.logic,
      logMethod.put,
      error,
    )
    return res.status(500).send({
      message: 'Failed to update the Hiring Status',
      status: 500,
      data: null,
    })
  }
}

export const getAllHiringStatus = async (req, res) => {
  try {
    createLog(
      logLevel.info,
      'get all hiringStatus',
      actionType.request,
      logMethod.get,
      req.body,
    )
    const { page, pageSize, order, search = '' } = req.query
    let orderConfig = []
    if (order) {
      orderConfig = [[Sequelize.literal('name'), order.toUpperCase()]]
    }
    const hiringStatus = await Pagination(
      HiringStatus,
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
    if (hiringStatus.isPagination) {
      pagination = {
        page: hiringStatus.pages,
        pageSize: hiringStatus.pageSizes,
        totalItems: hiringStatus.totalItems,
        totalPages: hiringStatus.totalPages,
      }
    }
    return res.status(200).send({
      message: 'Hiring Status fetched successfully',
      status: 200,
      data: hiringStatus.items,
      pagination,
    })
  } catch (error) {
    createLog(
      logLevel.error,
      'get all hiringStatus',
      actionType.logic,
      logMethod.get,
      error,
    )
    return res.status(500).send({
      message: 'Failed to fetch Hiring Status',
      status: 500,
      data: null,
      error: error.message,
    })
  }
}

export const getHiringStatusById = async (req, res) => {
  const { id } = req.params
  try {
    createLog(
      logLevel.info,
      'get HiringStatus by Id',
      actionType.request,
      logMethod.get,
      req.body,
    )
    const hiringStatus = await HiringStatus.findByPk(id, {
      attributes: ['id', 'name'],
    })
    if (hiringStatus) {
      return res.status(200).send({
        message: 'Hiring Status fetched successfully',
        data: hiringStatus,
        status: 200,
      })
    } else {
      return res
        .status(404)
        .send({ message: 'HiringStatus not found', data: null, status: 404 })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'get HiringStatus by Id',
      actionType.logic,
      logMethod.get,
      error,
    )
    return res.status(500).send({
      message: 'Failed to fetch Hiring Status',
      status: 500,
      data: null,
    })
  }
}

export const deleteHiringStatus = async (req, res) => {
  const { error } = idSchema.validate(req.params)
  if (error) {
    createLog(
      logLevel.error,
      'delete HiringStatus',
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
      'delete HiringStatus',
      actionType.request,
      logMethod.delete,
      { id },
    )
    const hiringStatus = await HiringStatus.findByPk(id)
    if (hiringStatus) {
      await hiringStatus.destroy()
      createLog(
        logLevel.info,
        'delete hiringStatus',
        actionType.response,
        logMethod.delete,
        hiringStatus,
      )
      return res.status(200).send({
        message: 'Hiring Status deleted successfully',
        status: 200,
        data: 1,
      })
    } else {
      createLog(
        logLevel.error,
        'delete HiringStatus',
        actionType.logic,
        logMethod.delete,
        'HiringStatus not found',
      )
      return res
        .status(404)
        .send({ message: 'HiringStatus not found', status: 404, data: null })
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
      message: 'Failed to delete the Hiring Status',
      status: 500,
      data: null,
    })
  }
}
