const router = require('express').Router();
const Application = require('../models/Application');

// 1. Request Certificate
router.post('/', async (req, res, next) => {
  try {
    const { applicantName, email, course } = req.body;
    if (!applicantName || !email || !course) return res.status(400).json({ message: 'applicantName, email and course are required' });
    const application = await Application.create(req.body);
    res.status(201).json({ message: 'Application submitted successfully', applicationId: application._id, status: application.status, application });
  } catch (err) { next(err); }
});

// 2. Track Application
router.get('/track/:applicationId', async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.applicationId).select('-__v');
    if (!application) return res.status(404).json({ message: 'Application not found' });
    res.json({ applicationId: application._id, applicantName: application.applicantName, course: application.course, status: application.status, rejectionReason: application.rejectionReason || null, certificateId: application.certificate || null, createdAt: application.createdAt });
  } catch (err) { next(err); }
});
module.exports = router;
