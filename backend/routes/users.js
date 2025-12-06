const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
    getUsers,
    getUser,
    updateUser,
    deleteUser,
    getUserStats,
    searchUsers
} = require('../controllers/userController');

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/', authorize('admin'), getUsers);
router.get('/search', searchUsers);
router.get('/stats', getUserStats);
router.get('/:id', getUser);
router.put('/:id', updateUser);
router.delete('/:id', authorize('admin'), deleteUser);

module.exports = router; 