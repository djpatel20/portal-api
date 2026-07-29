import { DataTypes } from 'sequelize'
import { connection } from '../index'
import Candidates from './candidates'
const CandiatesTechnologyId = connection.define(
  'candidatestechnologyid',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    candidates_id: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: Candidates,
        key: 'candidateGuid',
      },
    },
    technology_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Candidates,
        key: 'technologies',
      },
    },
    experience_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Candidates,
        key: 'experience',
      },
    },
  },
  {
    timestamps: false, // Disable timestamps
  },
)

CandiatesTechnologyId.belongsTo(Candidates, {
  foreignKey: 'candidates_id',
  targetKey: 'candidateGuid',
})
CandiatesTechnologyId.belongsTo(Candidates, {
  foreignKey: 'technology_id',
  targetKey: 'technologies',
})
CandiatesTechnologyId.belongsTo(Candidates, {
  foreignKey: 'experience_id',
  targetKey: 'experience',
})
export default CandiatesTechnologyId
