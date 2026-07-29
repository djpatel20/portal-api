import User from './user'
import Technology from './technology'
import Candidates from './candidates'
import Experience from './experience'
import CandidatesTechnology from './candidatesTechnology'
import HiringStatus from './hiringstatus'
import Questions from './questions'
import AssignmentLogs from './assignmentlogs'

Technology.belongsToMany(Candidates, {
  through: 'candidatestechnologies',
  foreignKey: 'technology_id',
  as: 'Candidates',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
})
Candidates.belongsToMany(Technology, {
  through: 'candidatestechnologies',
  foreignKey: 'candidates_id',
  as: 'Technology',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
})
Candidates.belongsTo(Experience, {
  foreignKey: 'experience',
  as: 'experiences',
})
Candidates.belongsTo(HiringStatus, { foreignKey: 'hiring_status' })

AssignmentLogs.hasMany(Experience, {
  foreignKey: 'experience',
  as: 'experiences',
})

AssignmentLogs.hasMany(Technology, {
  foreignKey: 'technology',
  // as: 'technologies',
})
export {
  User,
  Technology,
  Candidates,
  Experience,
  CandidatesTechnology,
  HiringStatus,
  Questions,
}
