const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Application = require('../models/Application');
const Certificate = require('../models/Certificate');
const requireAdmin = require('../middleware/auth');

// 4. Admin Login
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ message: 'username and password are required' });
    const admin = await Admin.findOne({ username });
    if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) return res.status(401).json({ message: 'Invalid username or password' });
    const token = jwt.sign({ id: admin._id, username: admin.username }, process.env.JWT_SECRET || 'development_only_secret', { expiresIn: '8h' });
    res.json({ message: 'Login successful', token, expiresIn: '8h' });
  } catch (err) { next(err); }
});

router.use(requireAdmin);

// 5. Admin List Applications
router.get('/applications', async (_req, res, next) => {
  try { res.json(await Application.find().sort({ createdAt: -1 }).populate('certificate')); }
  catch (err) { next(err); }
});

// 6. Admin Approve Application (creates certificate)
router.patch('/applications/:applicationId/approve', async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.applicationId);
    if (!application) return res.status(404).json({ message: 'Application not found' });
    if (application.status !== 'Pending') return res.status(409).json({ message: `Application is already ${application.status}` });
    const certificateId = `CV-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const certificate = await Certificate.create({ certificateId, application: application._id, holderName: application.applicantName, course: application.course });
    application.status = 'Approved';
    application.certificate = certificate._id;
    await application.save();
    res.json({ message: 'Application approved and certificate issued', application, certificate });
  } catch (err) { next(err); }
});

// 7. Admin Reject Application
router.patch('/applications/:applicationId/reject', async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.applicationId);
    if (!application) return res.status(404).json({ message: 'Application not found' });
    if (application.status !== 'Pending') return res.status(409).json({ message: `Application is already ${application.status}` });
    application.status = 'Rejected';
    application.rejectionReason = req.body.reason || 'Not specified';
    await application.save();
    res.json({ message: 'Application rejected', application });
  } catch (err) { next(err); }
});

// 8. Admin List Certificates
router.get('/certificates', async (_req, res, next) => {
  try { res.json(await Certificate.find().sort({ issuedAt: -1 }).populate('application', 'applicantName email')); }
  catch (err) { next(err); }
});

// 9. Admin Revoke Certificate
router.patch('/certificates/:certificateId/revoke', async (req, res, next) => {
  try {
    const certificate = await Certificate.findOne({ certificateId: req.params.certificateId });
    if (!certificate) return res.status(404).json({ message: 'Certificate not found' });
    if (certificate.status === 'Revoked') return res.status(409).json({ message: 'Certificate is already revoked' });
    certificate.status = 'Revoked';
    certificate.revokedAt = new Date();
    certificate.revokeReason = req.body.reason || 'Not specified';
    await certificate.save();
    res.json({ message: 'Certificate revoked', certificate });
  } catch (err) { next(err); }
});
module.exports = router;
