import { DataTypes } from 'sequelize'

import { connection } from '../index'
const HiringStatus = connection.define(
  'hiringstatus',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    createdAt: {
      type: DataTypes.DATE,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      field: 'updated_at',
    },
  },
  {
    timestamps: false, // Disable timestamps
  },
)

export default HiringStatus
