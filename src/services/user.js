import User from '../db/models/user'
import { sendResetPasswordEmail } from '../utils/mailer'
import {
  decryptJWTToken,
  getJWTToken,
  getSaltHashPassword,
  invalidString,
  verifyPassword,
} from '../utils/crypto'
import {
  loginSchema,
  registerRequiterSchema,
  registerUserSchema,
  resetPasswordSchema,
  updatesRequiterSchema,
} from '../validators/user'
import { Op } from 'sequelize'
import {
  actionType,
  createLog,
  logLevel,
  logMethod,
} from '../middlewares/winstonLogger'
import Role from '../db/models/role'
import { userGuidSchema } from '../validators/comman'
import { Pagination, adminType, userType } from '../utils/helper'
import { Candidates } from '../db/models'

export const getUserProfileDetails = async (req, res) => {}

export const login = async (req, res) => {
  const { error } = loginSchema.validate(req.body)
  createLog(
    logLevel.info,
    'user login',
    actionType.request,
    logMethod.post,
    req.body,
  )
  if (error) {
    createLog(
      logLevel.error,
      'user login',
      actionType.logic,
      logMethod.post,
      error.details[0].message,
    )
    return res
      .status(400)
      .send({ message: error.details[0].message, status: 400 })
  }
  const { email, password } = req.body

  try {
    let user = await User.findOne({ where: { email_address: email } })
    if (!user) {
      return res.status(401).send({ message: 'User not found', status: 401 })
    }

    const isPasswordValid = verifyPassword(password, user.password)
    user = user.dataValues ?? user
    delete user.password
    delete user.userGuid
    delete user.mobile_number
    delete user.company_name
    delete user.company_url
    delete user.token

    if (isPasswordValid) {
      const token = getJWTToken({ user })
      const responseData = {
        user_name: user.user_name,
        email_address: user.email_address,
        user_type: user.role_id,
      }
      await User.update({ token }, { where: { email_address: email } })
      createLog(
        logLevel.info,
        'user login',
        actionType.response,
        logMethod.post,
        {
          data: responseData,
          token,
        },
      )
      return res.status(200).send({
        message: 'Login successfully',
        data: responseData,
        token,
        status: 200,
      })
    } else {
      createLog(
        logLevel.error,
        'user login',
        actionType.response,
        logMethod.post,
        'Invalid credentials',
      )
      return res
        .status(401)
        .send({ message: 'Invalid credentials', status: 401 })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'user login',
      actionType.response,
      logMethod.post,
      error,
    )
    return res
      .status(500)
      .send({ message: 'Internal server error', status: 500 })
  }
}

export const sendResetEmail = async (req, res) => {
  const { email } = req.body
  try {
    const user = await User.findOne({ where: { email_address: email } })
    if (!user) {
      return res.status(404).send({ message: 'User not found', status: 404 })
    }

    const resetToken = getJWTToken(email, {
      expiresIn: '1h',
    })
    try {
      await sendResetPasswordEmail(email, resetToken)
    } catch {
      return res
        .status(500)
        .send({ message: 'Got error while sending an email', status: 500 })
    }
    return res.status(200).send({
      message: 'Reset password sent to you email',
      status: 200,
      APP_URL: process.env.APP_URL,
    })
  } catch (error) {
    res.status(500).send({ message: 'Enteral server error', status: 500 })
  }
}

export const resetPassword = async (req, res) => {
  const { error } = resetPasswordSchema.validate(req.body)

  if (error) {
    return res
      .status(400)
      .send({ message: error.details[0].message, status: 400 })
  }

  const { token, password } = req.body
  try {
    const decoded = decryptJWTToken(token).data
    const user = await User.findOne({
      where: { email_address: decoded },
    })
    if (!user) {
      return res
        .status(400)
        .send({ message: 'No user found with this email', status: 400 })
    }
    user.password = getSaltHashPassword(password).passwordHash
    await user.save()

    return res
      .status(200)
      .send({ message: 'Your password has been changed successfully' })
  } catch (error) {
    return res.status(500).send({ message: error.toString(), status: 500 })
  }
}

export const registerUser = async (req, res) => {
  const { error } = registerUserSchema.validate(req.body)

  if (error) {
    return res
      .status(400)
      .send({ message: error.details[0].message, status: 400 })
  }
  const {
    email_address,
    password,
    user_name,
    mobile_number,
    company_name,
    company_url,
  } = req.body

  const encPassword = getSaltHashPassword(password).passwordHash
  try {
    const user = await User.findAll({
      where: {
        [Op.or]: [{ email_address }, { mobile_number }],
      },
    })
    if (user.length > 0) {
      return res.status(403).send({
        message:
          'User already exists, please try with another email address and phone number',
        status: 401,
      })
    }
    try {
      await User.create({
        email_address,
        password: encPassword,
        user_name,
        mobile_number,
        company_name,
        company_url,
        role_id: adminType,
      })
    } catch {
      return res
        .status(500)
        .send({ message: 'Got error while creating a user', status: 500 })
    }
    return res
      .status(200)
      .send({ message: 'User Registered Successfully', status: 200 })
  } catch (error) {
    return res
      .status(500)
      .send({ message: 'Something went wrong', status: 500 })
  }
}

export const changePassword = async (req, res) => {
  const { newPassword, user } = req.body
  try {
    const hashedPassword = getSaltHashPassword(newPassword).passwordHash
    await User.update(
      { password: hashedPassword },
      {
        where: { password: user.password },
      },
    )

    return res
      .status(200)
      .json({ message: 'Password changed successfully', status: 200 })
  } catch (error) {
    return res
      .status(500)
      .json({ message: 'Failed to update password', status: 500 })
  }
}
export const changeOldPassword = async (req, res) => {
  const { user, currentPassword, newPassword } = req.body

  try {
    // Find the user by email

    const userDetails = await User.findOne({
      where: { email_address: user.email_address },
    })

    // Check if the current password matches
    if (
      !userDetails ||
      !verifyPassword(currentPassword, userDetails.password)
    ) {
      return res
        .status(401)
        .json({ message: 'Current password is not correct' })
    }

    // Generate new hashed password and update the user's password

    userDetails.password = getSaltHashPassword(newPassword).passwordHash
    await userDetails.save()

    return res.json({ message: 'Password changed successfully' })
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' })
  }
}

export const logout = async (req, res) => {
  const { email } = req.body

  try {
    await User.findOne({ where: { email_address: email } })

    await User.update(
      { token: invalidString },
      {
        where: { email_address: email },
      },
    )

    return res
      .status(200)
      .send({ message: 'Logged out successfully', status: 200 })
  } catch (error) {
    return res.status(500).send({
      message: 'Internal server error',
      status: 500,
      error: error.message,
    })
  }
}

export const registerRequiter = async (req, res) => {
  const { error } = registerRequiterSchema.validate(req.body)

  if (error) {
    return res
      .status(400)
      .send({ message: error.details[0].message, status: 400 })
  }
  const { email_address, password, user_name, mobile_number } = req.body

  const encPassword = getSaltHashPassword(password).passwordHash
  try {
    const user = await User.findAll({
      where: {
        [Op.or]: [{ email_address }, { mobile_number }],
      },
    })
    if (user.length > 0) {
      if (user.length > 0) {
        const existingUser = user[0]

        if (existingUser.role_id === userType) {
          return res.status(401).send({
            message:
              'Recruiter already exists, please try with another email address and phone number',
            status: 401,
          })
        } else if (existingUser.role_id === 1) {
          return res.status(403).send({
            message:
              'This Email Address is Admin, please try with another email address and phone number',
            status: 403,
          })
        }
      }
    }
    try {
      const roleId = await Role.findOne({
        where: { id: 2 },
      })
      await User.create({
        email_address,
        password: encPassword,
        user_name,
        mobile_number,
        role_id: roleId.dataValues.id,
      })
    } catch (error) {
      return res.status(500).send({
        message: 'Got error while creating a user',
        status: 500,
        error: error.message,
      })
    }
    return res
      .status(200)
      .send({ message: 'Recruiter Register successfully', status: 200 })
  } catch (error) {
    return res.status(500).send({
      message: 'internal server error',
      status: 500,
    })
  }
}

export const getRecruiter = async (req, res) => {
  try {
    createLog(
      logLevel.info,
      'get Recruiter',
      actionType.request,
      logMethod.get,
      req.body,
    )

    const { page, pageSize, search = '', order = 'ASC', orderBy } = req.query
    const orderObject = []
    if (orderBy && order) {
      orderObject.push([orderBy, order])
    }

    const whereConditions = {
      [Op.and]: [
        {
          role_id: 2,
        },
        {
          [Op.or]: [
            {
              user_name: {
                [Op.like]: '%' + search + '%',
              },
            },
            {
              email_address: {
                [Op.like]: '%' + search + '%',
              },
            },
          ],
        },
      ],
    }

    const Recruiter = await Pagination(
      User,
      {
        order: orderObject.length > 0 ? [orderObject] : undefined,
        attributes: [
          'id',
          'userGuid',
          'user_name',
          'role_id',
          'email_address',
          'mobile_number',
        ],
        where: whereConditions,
        include: [],
      },
      page,
      pageSize,
    )

    let pagination = {}
    if (Recruiter.isPagination) {
      pagination = {
        page: Recruiter.pages,
        pageSize: Recruiter.pageSizes,
        totalItems: Recruiter.totalItems,
        totalPages: Recruiter.totalPages,
      }
    }

    return res.status(200).send({
      message: 'Recruiter Fetched Successfully',
      status: 200,
      data: Recruiter.items,
      pagination,
    })
  } catch (error) {
    createLog(
      logLevel.error,
      'get recruiter',
      actionType.logic,
      logMethod.get,
      error,
    )
    return res.status(500).send({
      message: 'Failed to fetch Recruiter',
      error: error.message,
      status: 500,
      data: null,
    })
  }
}

export const deleteRecruiter = async (req, res) => {
  const { error } = userGuidSchema.validate(req.params)
  if (error) {
    createLog(
      logLevel.error,
      'delete recruiter',
      actionType.logic,
      logMethod.delete,
      error.details[0].message,
    )
    return res
      .status(400)
      .send({ message: error.details[0].message, status: 400, data: null })
  }
  const { userGuid } = req.params
  try {
    createLog(
      logLevel.info,
      'delete recruiter',
      actionType.request,
      logMethod.delete,
      { userGuid },
    )
    const recruiter = await User.findOne({ where: { userGuid } })
    if (recruiter) {
      const candidates = await Candidates.count({
        where: {
          user_id: userGuid,
        },
      })
      if (candidates && candidates > 0) {
        return res.status(400).send({
          message:
            'Candidates is already exists with ' +
            recruiter.dataValues.user_name +
            ' so, you cannot delete this recruiter',
          status: 400,
          data: null,
        })
      } else {
        await recruiter.destroy()
        createLog(
          logLevel.info,
          'delete setting',
          actionType.response,
          logMethod.delete,
          recruiter,
        )
        return res.status(200).send({
          message: 'Recruiter Deleted Successfully',
          status: 200,
          data: 1,
        })
      }
    } else {
      createLog(
        logLevel.error,
        'delete recruiter',
        actionType.logic,
        logMethod.delete,
        'Recruiter not found',
      )
      return res
        .status(404)
        .send({ message: 'Recruiter not found', status: 404, data: null })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'delete Recruiter',
      actionType.logic,
      logMethod.delete,
      error,
    )
    return res.status(500).json({
      message: 'Failed To Delete The Recruiter',
      status: 500,
      data: null,
    })
  }
}

export const updatesRecruiter = async (req, res) => {
  const { error } = updatesRequiterSchema.validate(req.body)
  if (error) {
    createLog(
      logLevel.error,
      'update Recruiter',
      actionType.logic,
      logMethod.put,
      error.details[0].message,
    )
    return res
      .status(400)
      .send({ message: error.details[0].message, status: 400, data: null })
  }
  const { email_address, user_name, mobile_number } = req.body
  const { userGuid } = req.params
  try {
    const existingRecruiter = await User.findOne({
      where: {
        [Op.and]: [
          { [Op.not]: { userGuid } },
          { [Op.or]: [{ email_address }, { mobile_number }] },
        ],
      },
    })
    if (
      existingRecruiter &&
      existingRecruiter?.dataValues?.role_id === userType
    ) {
      createLog(
        logLevel.error,
        'update recruiter',
        actionType.logic,
        logMethod.put,
        'Recruiter is already Exist',
      )
      return res.status(403).send({
        message: 'Recruiter is already Exist',
        data: null,
        status: 403,
      })
    } else if (existingRecruiter?.dataValues?.role_id === 1) {
      return res.status(403).send({
        message:
          'This Email Address is Admin, please try with another email address and phone number',
        data: null,
        status: 403,
      })
    }
    createLog(
      logLevel.info,
      'update Recruiter',
      actionType.request,
      logMethod.put,
      { email_address, user_name, mobile_number },
    )
    const recruiter = await User.findOne({ where: { userGuid } })
    if (recruiter) {
      recruiter.email_address = email_address
      recruiter.user_name = user_name
      recruiter.mobile_number = mobile_number
      await recruiter.save()
      createLog(
        logLevel.info,
        'update recruiter',
        actionType.response,
        logMethod.put,
        recruiter,
      )
      return res.status(200).send({
        message: 'Recruiter Update Successfully',
        data: recruiter,
        status: 200,
      })
    } else {
      createLog(
        logLevel.error,
        'update recruiter',
        actionType.logic,
        logMethod.put,
        'Recruiter not found',
      )
      return res
        .status(404)
        .send({ message: 'Recruiter not found', data: null, status: 404 })
    }
  } catch (error) {
    createLog(
      logLevel.error,
      'update recruiter',
      actionType.logic,
      logMethod.put,
      error,
    )
    return res.status(500).send({
      message: 'Failed to update the Recruiter',
      status: 500,
      data: null,
    })
  }
}
