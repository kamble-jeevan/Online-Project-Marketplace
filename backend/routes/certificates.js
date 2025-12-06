const express = require('express');
const { protect } = require('../middleware/auth');
const {
    getCertificates,
    getCertificate,
    createCertificate,
    downloadCertificate,
    verifyCertificate,
    deleteCertificate,
    getCertificateStats
} = require('../controllers/certificateController');

const router = express.Router();

// Public routes
router.get('/verify/:code', verifyCertificate);

// Protected routes
router.use(protect);
router.get('/', getCertificates);
router.get('/stats', getCertificateStats);
router.get('/:id', getCertificate);
router.post('/', createCertificate);
router.get('/:id/download', downloadCertificate);
router.delete('/:id', deleteCertificate);

module.exports = router; 