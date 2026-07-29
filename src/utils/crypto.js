import crypto from 'crypto'
import jwt from 'jsonwebtoken'

export const passwordSalt = 'sigma-solve-access-token'
export const invalidString =
  'asgdvashcsahcjbsdhcbszdjchbaasdcbHJCBKjcsacxbjkdsgdsbkcbhscbhjvbvhjvbsjbch'

const sha512 = (password, salt) => {
  const hash = crypto.createHmac('sha512', salt)
  hash.update(password)
  const value = hash.digest('hex')

  return {
    salt,
    passwordHash: value,
  }
}

export const getSaltHashPassword = (password) => {
  return sha512(password, passwordSalt)
}

export const verifyPassword = (password, hashedPassword) => {
  return sha512(password, passwordSalt).passwordHash === hashedPassword
}

export const getJWTToken = (payload, options) => {
  return jwt.sign({ data: payload }, passwordSalt, {
    expiresIn: options?.expiresIn ?? '3y',
  })
}

export const decryptJWTToken = (token) => {
  return jwt.verify(token, passwordSalt)
}
