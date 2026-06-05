const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    companyLogo: { type: String, default: '' },
    description: { type: String, required: true },
    requirements: [{ type: String }],
    type: { type: String, enum: ['job', 'internship'], default: 'job' },
    locationType: { type: String, enum: ['remote', 'onsite', 'hybrid'], default: 'onsite' },
    location: { type: String, required: true },
    salaryMin: { type: Number, default: 0 },
    salaryMax: { type: Number, default: 0 },
    skills: [{ type: String }],
    deadline: { type: Date },
    openings: { type: Number, default: 1 },
    employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isActive: { type: Boolean, default: true },
    applicantsCount: { type: Number, default: 0 },
    experience: { type: String, enum: ['entry', 'mid', 'senior', 'any'], default: 'any' },
    category: { type: String, default: 'Technology' },
    paymentVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

jobSchema.index({ title: 'text', company: 'text', description: 'text' });

module.exports = mongoose.model('Job', jobSchema);
