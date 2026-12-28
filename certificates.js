const router = require('express').Router();
const Certificate = require('../models/Certificate');

// 3. Verify Certificate
router.get('/verify/:certificateId', async (req, res, next) => {
  try {
    const certificate = await Certificate.findOne({ certificateId: req.params.certificateId }).select('-__v');
    if (!certificate) return res.status(404).json({ verified: false, message: 'Certificate not found' });
    res.json({ verified: certificate.status === 'Valid', certificateId: certificate.certificateId, holderName: certificate.holderName, course: certificate.course, status: certificate.status, issuedAt: certificate.issuedAt, revokedAt: certificate.revokedAt || null });
  } catch (err) { next(err); }
});
module.exports = router;
