const express = require('express');
const { protect, checkSubmissionAccess, checkReviewerAccess } = require('../middleware/auth');
const {
    getSubmissions,
    getSubmission,
    createSubmission,
    updateSubmission,
    deleteSubmission,
    reviewSubmission,
    getSubmissionStats
} = require('../controllers/submissionController');

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/', getSubmissions);
router.get('/stats', getSubmissionStats);
router.get('/:id', getSubmission);
router.post('/', createSubmission);
router.put('/:id', updateSubmission);
router.delete('/:id', deleteSubmission);
router.post('/:id/review', checkReviewerAccess, reviewSubmission);

module.exports = router; 