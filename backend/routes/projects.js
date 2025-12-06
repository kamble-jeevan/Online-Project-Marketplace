const express = require('express');
const { protect, authorize, checkProjectAccess } = require('../middleware/auth');
const {
    getProjects,
    getProject,
    createProject,
    updateProject,
    deleteProject,
    searchProjects,
    getProjectStats,
    downloadProject,
    applyToProject
} = require('../controllers/projectController');

const router = express.Router();

// Public routes
router.get('/', getProjects);
router.get('/search', searchProjects);
router.get('/stats', getProjectStats);
router.get('/:id', checkProjectAccess, getProject);
router.get('/:id/download', checkProjectAccess, downloadProject);

// Protected routes
router.use(protect);
router.post('/', createProject);
router.put('/:id', authorize('instructor', 'admin'), updateProject);
router.delete('/:id', authorize('instructor', 'admin'), deleteProject);
router.post('/:id/apply', applyToProject);

module.exports = router; 