import { DataTypes } from 'sequelize'
import { connection } from '../index'

const Setting = connection.define(
  'setting',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    questionTime: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    noOfQuestion: {
      type: DataTypes.INTEGER,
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

export default Setting
