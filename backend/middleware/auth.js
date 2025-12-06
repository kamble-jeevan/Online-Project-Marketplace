const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to protect routes
const protect = async (req, res, next) => {
    let token;

    // Check for token in headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    // Check if token exists
    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route'
        });
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Get user from token
        const user = await User.findById(decoded.id).select('-password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not found'
            });
        }

        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'User account is deactivated'
            });
        }

        // Add user to request object
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route'
        });
    }
};

// Middleware to authorize specific roles
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to access this route'
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `User role ${req.user.role} is not authorized to access this route`
            });
        }

        next();
    };
};

// Middleware to check if user owns the resource
const checkOwnership = (model, paramName = 'id') => {
    return async (req, res, next) => {
        try {
            const resourceId = req.params[paramName];
            const resource = await model.findById(resourceId);

            if (!resource) {
                return res.status(404).json({
                    success: false,
                    message: 'Resource not found'
                });
            }

            // Check if user is admin or owns the resource
            if (req.user.role === 'admin' || resource.user?.toString() === req.user._id.toString() || resource.author?.toString() === req.user._id.toString()) {
                req.resource = resource;
                next();
            } else {
                return res.status(403).json({
                    success: false,
                    message: 'Not authorized to access this resource'
                });
            }
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }
    };
};

// Middleware to check if user is team member
const checkTeamMembership = async (req, res, next) => {
    try {
        const teamId = req.params.teamId;
        const Team = require('../models/Team');
        
        const team = await Team.findById(teamId);
        
        if (!team) {
            return res.status(404).json({
                success: false,
                message: 'Team not found'
            });
        }

        const isMember = team.members.some(member => 
            member.user.toString() === req.user._id.toString() && member.isActive
        );

        if (!isMember && team.creator.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not a member of this team'
            });
        }

        req.team = team;
        next();
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Middleware to check if user is team leader
const checkTeamLeadership = async (req, res, next) => {
    try {
        const teamId = req.params.teamId;
        const Team = require('../models/Team');
        
        const team = await Team.findById(teamId);
        
        if (!team) {
            return res.status(404).json({
                success: false,
                message: 'Team not found'
            });
        }

        const isLeader = team.creator.toString() === req.user._id.toString() || 
                        team.members.some(member => 
                            member.user.toString() === req.user._id.toString() && 
                            member.role === 'leader' && 
                            member.isActive
                        );

        if (!isLeader) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to perform this action'
            });
        }

        req.team = team;
        next();
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Middleware to check if user can access project
const checkProjectAccess = async (req, res, next) => {
    try {
        const projectId = req.params.projectId;
        const Project = require('../models/Project');
        
        const project = await Project.findById(projectId);
        
        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        // Check if project is public or user has access
        if (project.isPublic || 
            project.author.toString() === req.user._id.toString() ||
            project.collaborators.some(collab => collab.user.toString() === req.user._id.toString())) {
            req.project = project;
            next();
        } else {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this project'
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Middleware to check if user can submit to project
const checkSubmissionAccess = async (req, res, next) => {
    try {
        const projectId = req.params.projectId;
        const Project = require('../models/Project');
        
        const project = await Project.findById(projectId);
        
        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        // Check if project is published and user can submit
        if (project.status === 'published' && project.isPublic) {
            req.project = project;
            next();
        } else {
            return res.status(403).json({
                success: false,
                message: 'Project is not available for submissions'
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Middleware to check if user can review submissions
const checkReviewerAccess = async (req, res, next) => {
    try {
        const submissionId = req.params.submissionId;
        const Submission = require('../models/Submission');
        
        const submission = await Submission.findById(submissionId).populate('project');
        
        if (!submission) {
            return res.status(404).json({
                success: false,
                message: 'Submission not found'
            });
        }

        // Check if user is admin, project author, or assigned reviewer
        if (req.user.role === 'admin' || 
            submission.project.author.toString() === req.user._id.toString() ||
            submission.project.collaborators.some(collab => 
                collab.user.toString() === req.user._id.toString() && 
                collab.role === 'reviewer'
            )) {
            req.submission = submission;
            next();
        } else {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to review this submission'
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

module.exports = {
    protect,
    authorize,
    checkOwnership,
    checkTeamMembership,
    checkTeamLeadership,
    checkProjectAccess,
    checkSubmissionAccess,
    checkReviewerAccess
}; 