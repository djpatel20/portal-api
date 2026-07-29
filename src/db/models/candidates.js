import { DataTypes } from 'sequelize'
import { connection } from '../index'
import User from './user'

const Candidates = connection.define(
  'candidates',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    candidateGuid: {
      type: DataTypes.UUIDV4,
      allowNull: true,
    },
    recruiter_id: {
      type: DataTypes.INTEGER,
      references: {
        model: User,
        key: 'role_id',
      },
    },
    user_id: {
      type: DataTypes.STRING,
      references: {
        model: User,
        key: 'userGuid',
      },
    },
    first_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    last_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    mobile_number: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
    technologies: {
      type: DataTypes.STRING(DataTypes.INTEGER),
      allowNull: true,
    },
    experience: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Experience',
        key: 'id',
      },
    },
    hiring_status: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    document: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    generate_link: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    test_result: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    test_startTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    test_endTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      field: 'updated_at',
    },
    invited_on: {
      type: DataTypes.DATE,
    },
    applied_on: {
      type: DataTypes.DATE,
    },
  },
  {
    timestamps: false, // Disable timestamps
  },
)

export default Candidates
