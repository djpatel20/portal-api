import { DataTypes } from 'sequelize'
import { connection } from '../index'
import Technology from './technology'
import Experience from './experience'
import QuestionType from './questionType'
import Answers from './answers'

const Questions = connection.define(
  'questions',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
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
    questiontype_id: {
      type: DataTypes.INTEGER,
      references: {
        model: QuestionType,
        key: 'id',
        onDelete: 'CASCADE',
      },
    },
    question: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    is_deleted: {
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
Questions.hasMany(Answers, { foreignKey: 'question_id' })
Answers.belongsTo(Questions, { foreignKey: 'question_id' })
Questions.belongsTo(Technology, {
  foreignKey: 'technology_id',
  as: 'Technology',
})
Questions.belongsTo(Experience, { foreignKey: 'experience_id' })
export default Questions
