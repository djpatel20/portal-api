import { DataTypes } from 'sequelize'
import { connection } from '../index'
import Technology from './technology'
import Experience from './experience'
import HiringStatus from './hiringstatus'

const CandidateProfile = connection.define(
  'candidates_profile',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    candidate_id: {
      type: DataTypes.UUIDV4,
      allowNull: true,
    },

    technology: {
      type: DataTypes.STRING(DataTypes.INTEGER),
      allowNull: true,
      references: {
        model: Technology,
        key: 'id',
      },
    },
    experience: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Experience,
        key: 'id',
      },
    },
    status: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    exam_date: {
      type: DataTypes.DATE,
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
CandidateProfile.belongsTo(Experience, {
  foreignKey: 'experience',
  targetKey: 'id',
  as: 'experiences',
})
CandidateProfile.belongsTo(HiringStatus, {
  foreignKey: 'status',
  targetKey: 'id',
})

export default CandidateProfile
