const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const Job = require('../models/Job');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');

// POST /api/applications/:jobId — student applies
router.post('/:jobId', protect, requireRole('student'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (!job.isActive) return res.status(400).json({ message: 'This job is no longer active' });

    const existing = await Application.findOne({ job: req.params.jobId, student: req.user._id });
    if (existing) return res.status(400).json({ message: 'You have already applied to this job' });

    const application = await Application.create({
      job: req.params.jobId,
      student: req.user._id,
      coverLetter: req.body.coverLetter || '',
    });

    await Job.findByIdAndUpdate(req.params.jobId, { $inc: { applicantsCount: 1 } });

    res.status(201).json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/applications/my — student's own applications
router.get('/my', protect, requireRole('student'), async (req, res) => {
  try {
    const applications = await Application.find({ student: req.user._id })
      .populate('job', 'title company location type locationType salaryMin salaryMax skills isActive')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/applications/job/:jobId — employer sees applicants
router.get('/job/:jobId', protect, requireRole('employer'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const applications = await Application.find({ job: req.params.jobId })
      .populate('student', 'name email skills bio')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/applications/:id/status — employer updates status
router.put('/:id/status', protect, requireRole('employer'), async (req, res) => {
  try {
    const application = await Application.findById(req.params.id).populate('job');
    if (!application) return res.status(404).json({ message: 'Application not found' });
    if (application.job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { status } = req.body;
    if (!['pending', 'accepted', 'rejected', 'shortlisted'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    application.status = status;
    await application.save();
    res.json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/applications/stats — employer dashboard stats
router.get('/stats/employer', protect, requireRole('employer'), async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user._id });
    const jobIds = jobs.map((j) => j._id);

    const totalApplicants = await Application.countDocuments({ job: { $in: jobIds } });
    const shortlisted = await Application.countDocuments({ job: { $in: jobIds }, status: 'shortlisted' });
    const activeListings = jobs.filter((j) => j.isActive).length;

    res.json({ activeListings, totalApplicants, shortlisted, totalListings: jobs.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
