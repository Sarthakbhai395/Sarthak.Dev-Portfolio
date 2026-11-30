import mongoose from 'mongoose';

export const SKILL_CATEGORY_ENUM = [
  'Frontend Development',
  'Backend Development',
  'Database Management',
  'Authentication',
  'API Development',
  'State Management',
  'Animation',
  'Testing',
  'DevOps and Deployment',
];

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    category: {
      type: String,
      required: true,
      enum: SKILL_CATEGORY_ENUM,
      index: true,
    },
    proficiencyLevel: {
      type: String,
      enum: ['Core', 'Proficient', 'Familiar', ''],
      default: 'Core',
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'published',
      index: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'skills',
  }
);

skillSchema.index({ isDeleted: 1, status: 1, category: 1, displayOrder: 1 });

export const Skill = mongoose.model('Skill', skillSchema);
