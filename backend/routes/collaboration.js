const express = require('express');
const { protect, checkTeamMembership, checkTeamLeadership } = require('../middleware/auth');
const {
    getTeams,
    getTeam,
    createTeam,
    updateTeam,
    deleteTeam,
    joinTeam,
    leaveTeam,
    respondToJoinRequest,
    getTeamStats
} = require('../controllers/teamController');

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/', getTeams);
router.get('/stats', getTeamStats);
router.get('/:id', checkTeamMembership, getTeam);
router.post('/', createTeam);
router.put('/:id', checkTeamLeadership, updateTeam);
router.delete('/:id', checkTeamLeadership, deleteTeam);
router.post('/:id/join', joinTeam);
router.post('/:id/leave', checkTeamMembership, leaveTeam);
router.post('/:id/requests/:requestId/respond', checkTeamLeadership, respondToJoinRequest);

module.exports = router; 