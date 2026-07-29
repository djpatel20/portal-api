import { Op } from 'sequelize'
import {
  actionType,
  createLog,
  logLevel,
  logMethod,
} from '../middlewares/winstonLogger'
import Setting from '../db/models/setting'
import { idSchema } from '../validators/comman'
import {
  createSettingSchema,
  updateSettingSchema,
} from '../validators/setting.js'
import { Pagination, userType } from '../utils/helper'

// Get All setting
export const getAllsettings = async (req, res) => {
  try {
    createLog(
      logLevel.info,
      'get all settings',
      actionType.request,
      logMethod.get,
      req.body,
    )

    const { page, pageSize, order = 'ASC', search = '', orderBy } = req.query
    const orderObject = []
    if (orderBy && order) {
      orderObject.push([orderBy, order])
    }
    const settings = await Pagination(
      Setting,
      {
        order: orderObject.length > 0 ? [orderObject] : undefined,
        attributes: ['id', 'questionTime', 'noOfQuestion'],
        where: {
          noOfQuestion: {
            [Op.like]: '%' + search + '%',
          },
        },
      },
      page,
      pageSize,
    )
    let pagination = {}
    if (settings.isPagination) {
      pagination = {
        page: settings.pages,
        pageSize: settings.pageSizes,
        totalItems: settings.totalItems,
        totalPages: settings.totalPages,
      }
    }
    return res.status(200).send({
      message: 'Settings fetched successfully',
      status: 200,
      data: settings.items[0],
      pagination,
    })
  } catch (error) {
    createLog(
      logLevel.error,
      'get all settings',
      actionType.logic,
      logMethod.get,
      error,
    )
    return res.status(500).send({
      message: 'Failed to fetch settings',
      status: 500,
      data: null,
    })
  }
}

// Get a setting by ID
export const getSettingById = async (req, res) => {
  const { id } = req.params
  const { user } = req.body
  if (user?.role_id === userType) {
    return res.status(401).send({ message: 'Access Denied!' })
  }
  try {
    createLog(
      logLevel.info,
      'get setting by ID',
      actionType.request,
      logMethod.get,
      req.body,
    )
    const setting = await Setting.findByPk(id, {
      attributes: ['id', 'questionTime', 'noOfQuestion'],
    })
    if (setting) {
      return res.status(200).send({
        message: 'Settings fetched successfully',
        data: setting,
        status: 200,
      })
    } else {
      return res
        .status(404)
        .send({ message: 'Setting not found', data: null, status: 404 })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'get setting by ID',
      actionType.logic,
      logMethod.get,
      error,
    )
    return res.status(500).send({
      message: 'Failed to fetch settings',
      status: 500,
      data: null,
    })
  }
}

// Create a new setting
export const createSetting = async (req, res) => {
  const { error } = createSettingSchema.validate(req.body)
  createLog(
    logLevel.info,
    'create setting',
    actionType.request,
    logMethod.post,
    req.body,
  )
  if (error) {
    createLog(
      logLevel.error,
      'create setting',
      actionType.logic,
      logMethod.post,
      error.details[0].message,
    )
    return res
      .status(400)
      .send({ message: error.details[0].message, status: 400, data: null })
  }
  const { questionTime, noOfQuestion, user } = req.body
  if (user?.role_id === userType) {
    return res.status(401).send({ message: 'Access Denied!' })
  }
  try {
    createLog(
      logLevel.info,
      'create setting',
      actionType.request,
      logMethod.post,
      { questionTime },
    )
    const existingSetting = await Setting.findAll()
    if (existingSetting && existingSetting.length <= 0) {
      const setting = await Setting.create({ questionTime, noOfQuestion })
      createLog(
        logLevel.info,
        'create setting',
        actionType.response,
        logMethod.post,
        setting,
      )
      return res.status(200).send({
        message: 'Setting created successfully',
        data: setting,
        status: 200,
      })
    } else {
      const firstSetting = existingSetting[0]
      const updatedSetting = await firstSetting.update({
        questionTime,
        noOfQuestion,
      })

      createLog(
        logLevel.info,
        'create setting',
        actionType.response,
        logMethod.post,
        updatedSetting,
      )

      return res.status(200).send({
        message: 'Setting created successfully',
        data: updatedSetting,
        status: 200,
      })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'create setting',
      actionType.logic,
      logMethod.post,
      error,
    )
    return res.status(500).send({
      message: 'Failed to create a setting',
      status: 500,
      data: null,
    })
  }
}

// Update a setting by ID
export const updateSetting = async (req, res) => {
  const { error } = updateSettingSchema.validate(req.body)
  if (error) {
    createLog(
      logLevel.error,
      'update setting',
      actionType.logic,
      logMethod.put,
      error.details[0].message,
    )
    return res
      .status(400)
      .send({ message: error.details[0].message, status: 400, data: null })
  }
  const { questionTime, id, noOfQuestion, user } = req.body
  if (user?.role_id === userType) {
    return res.status(401).send({ message: 'Access Denied!' })
  }
  try {
    createLog(
      logLevel.info,
      'update setting',
      actionType.request,
      logMethod.put,
      { id, questionTime },
    )
    const setting = await Setting.findByPk(id, {
      attributes: ['id', 'questionTime', 'noOfQuestion'],
    })
    if (setting) {
      setting.questionTime = questionTime
      setting.noOfQuestion = noOfQuestion
      await setting.save()
      createLog(
        logLevel.info,
        'update setting',
        actionType.response,
        logMethod.put,
        setting,
      )
      return res.status(200).send({
        message: 'Setting updated successfully',
        data: setting,
        status: 200,
      })
    } else {
      createLog(
        logLevel.error,
        'update setting',
        actionType.logic,
        logMethod.put,
        'Setting not found',
      )
      return res
        .status(404)
        .send({ message: 'Setting not found', data: null, status: 404 })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'update setting',
      actionType.logic,
      logMethod.put,
      error,
    )
    return res.status(500).send({
      message: 'Failed to update the setting',
      status: 500,
      data: null,
    })
  }
}

// Delete a setting by ID
export const deleteSetting = async (req, res) => {
  const { error } = idSchema.validate(req.params)
  if (error) {
    createLog(
      logLevel.error,
      'delete setting',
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
      'delete setting',
      actionType.request,
      logMethod.delete,
      { id },
    )
    const setting = await Setting.findByPk(id)
    if (setting) {
      await setting.destroy()
      createLog(
        logLevel.info,
        'delete setting',
        actionType.response,
        logMethod.delete,
        setting,
      )
      return res.status(200).send({
        message: 'Setting deleted successfully',
        status: 200,
        data: 1,
      })
    } else {
      createLog(
        logLevel.error,
        'delete setting',
        actionType.logic,
        logMethod.delete,
        'Setting not found',
      )
      return res
        .status(404)
        .send({ message: 'Setting not found', status: 404, data: null })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'delete setting',
      actionType.logic,
      logMethod.delete,
      error,
    )
    return res.status(500).json({
      message: 'Failed to delete the setting',
      status: 500,
      data: null,
    })
  }
}
