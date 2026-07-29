import { Candidates } from '../db/models'
import User from '../db/models/user'
import { decryptJWTToken } from '../utils/crypto'

export const checkAuthorization = async (req, res, next) => {
  const token = req.headers?.authorization
  const bToken = token?.split('Bearer ')[1]
  if (!bToken || !token) {
    return res.status(401).send({ message: 'User is unauthorize', status: 401 })
  } else {
    try {
      const decodeToken = decryptJWTToken(bToken).data
      const user = await User.findOne({
        where: {
          email_address: decodeToken.user.email_address,
          id: decodeToken.user.id,
          token: bToken,
        },
      })
      if (!user) {
        return res
          .status(401)
          .send({ message: 'User is unauthorize', status: 401 })
      }
      req.body = { ...req.body, user: user.dataValues ?? user }
    } catch {
      return res.status(500).send({ message: 'Token is invalid', status: 500 })
    }
  }
  next()
}

export const checkCandidateAuthorization = async (req, res, next) => {
  const token = req.headers?.authorization
  const bToken = token?.split('Bearer ')[1]
  if (!bToken || !token) {
    return res.status(401).send({ message: 'User is unauthorize', status: 401 })
  } else {
    try {
      const decodeToken = decryptJWTToken(bToken).data
      const candidates = await Candidates.findOne({
        where: {
          email: decodeToken.email,
          candidateGuid: decodeToken.candidateGuid,
        },
      })
      if (!candidates) {
        return res
          .status(401)
          .send({ message: 'User is unauthorize', status: 401 })
      }
      req.body = {
        ...req.body,
        candidates: candidates.dataValues ?? candidates,
      }
    } catch {
      return res.status(500).send({
        message: 'Token is invalid',
        status: 500,
      })
    }
  }
  next()
}
