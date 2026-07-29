/* eslint-disable no-console */
import config from '../config'

const { Sequelize } = require('sequelize')

export const connection = new Sequelize(
  config.DB_NAME,
  config.DB_USERNAME,
  config.DB_PASSWORD,
  {
    host: config.DB_HOST,
    dialect: 'mysql',
    logging: false,
    sync: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 100000,
    },
    define: {
      freezeTableName: true,
    },
  },
)

export const initializeDatabase = async () => {
  try {
    await connection.authenticate()
    console.log(
      'Connection has been established with db and models synced successfully',
    )
  } catch (error) {
    console.error('Unable to connect to the database', error)
  }
}
