import { DataTypes } from 'sequelize'
import { connection } from '../index'
import Technology from './technology'
import Experience from './experience'

const AssignmentLogs = connection.define(
  'assignmentlogs',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    index_no: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    technology_id: {
      type: DataTypes.INTEGER,
      references: {
        model: Technology,
        key: 'id',
        onDelete: 'CASCADE',
      },
    },
    experience_id: {
      type: DataTypes.INTEGER,
      references: {
        model: Experience,
        key: 'id',
        onDelete: 'CASCADE',
      },
    },
    message: {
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

AssignmentLogs.belongsTo(Experience, { foreignKey: 'experience_id' })
AssignmentLogs.belongsTo(Technology, { foreignKey: 'technology_id' })
export default AssignmentLogs
