import { DataTypes } from 'sequelize'
import { connection } from '../index'
import { Candidates } from './candidates'
import Technology from './technology'
const CandidatesTechnology = connection.define(
  'candidatestechnologies',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    candidates_id: {
      type: DataTypes.INTEGER,
      references: {
        model: Candidates,
        key: 'id',
        onDelete: 'CASCADE',
      },
    },

    technology_id: {
      type: DataTypes.INTEGER,
      references: {
        model: Technology,
        key: 'id',
        onDelete: 'CASCADE',
      },
    },
  },

  {
    timestamps: false, // Disable timestamps
    freezeTableName: true,
    tableName: 'candidatestechnologies',
  },
)

export default CandidatesTechnology
