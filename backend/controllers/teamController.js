const Team = require('../models/Team');

exports.getTeams = async (req, res) => {
    try {
        const teams = await Team.find({ members: req.user.id });
        res.json({ success: true, data: teams });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getTeam = async (req, res) => {
    try {
        const team = await Team.findById(req.params.id);
        if (!team) {
            return res.status(404).json({ success: false, message: 'Team not found' });
        }
        res.json({ success: true, data: team });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.createTeam = async (req, res) => {
    try {
        req.body.leader = req.user.id;
        const team = await Team.create(req.body);
        res.status(201).json({ success: true, data: team });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.updateTeam = async (req, res) => {
    try {
        const team = await Team.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!team) {
            return res.status(404).json({ success: false, message: 'Team not found' });
        }
        res.json({ success: true, data: team });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.deleteTeam = async (req, res) => {
    try {
        const team = await Team.findByIdAndDelete(req.params.id);
        if (!team) {
            return res.status(404).json({ success: false, message: 'Team not found' });
        }
        res.json({ success: true, message: 'Team deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.joinTeam = async (req, res) => {
    try {
        res.json({ success: true, message: 'Join request sent' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.leaveTeam = async (req, res) => {
    try {
        res.json({ success: true, message: 'Left team' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.respondToJoinRequest = async (req, res) => {
    try {
        res.json({ success: true, message: 'Request responded to' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getTeamStats = async (req, res) => {
    try {
        res.json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
}; 