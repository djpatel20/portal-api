import { DataTypes } from 'sequelize'
import { connection } from '../index'
import Questions from './questions'

const Answers = connection.define(
  'answers',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    question_id: {
      type: DataTypes.INTEGER,
      references: {
        model: Questions,
        key: 'id',
        onDelete: 'CASCADE',
      },
    },
    answer: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    is_correct: {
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

export default Answers
