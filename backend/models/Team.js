const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a team name'],
        trim: true,
        maxlength: [50, 'Team name cannot be more than 50 characters']
    },
    description: {
        type: String,
        maxlength: [500, 'Description cannot be more than 500 characters'],
        default: ''
    },
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    creator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    members: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        role: {
            type: String,
            enum: ['leader', 'developer', 'designer', 'tester', 'documentation'],
            default: 'developer'
        },
        joinedAt: {
            type: Date,
            default: Date.now
        },
        isActive: {
            type: Boolean,
            default: true
        }
    }],
    maxMembers: {
        type: Number,
        default: 5,
        min: 2,
        max: 10
    },
    skills: [{
        type: String,
        trim: true
    }],
    status: {
        type: String,
        enum: ['open', 'full', 'closed', 'completed'],
        default: 'open'
    },
    requirements: {
        experience: {
            type: String,
            enum: ['beginner', 'intermediate', 'advanced'],
            default: 'beginner'
        },
        timeCommitment: {
            type: String,
            enum: ['part-time', 'full-time'],
            default: 'part-time'
        },
        communication: {
            type: String,
            enum: ['email', 'chat', 'video-call'],
            default: 'chat'
        }
    },
    joinRequests: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        message: {
            type: String,
            maxlength: [300, 'Message cannot be more than 300 characters']
        },
        skills: [String],
        requestedRole: {
            type: String,
            enum: ['developer', 'designer', 'tester', 'documentation']
        },
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending'
        },
        requestedAt: {
            type: Date,
            default: Date.now
        },
        respondedAt: Date,
        respondedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }
    }],
    communication: {
        platform: {
            type: String,
            enum: ['slack', 'discord', 'telegram', 'whatsapp', 'other'],
            default: 'discord'
        },
        channel: String,
        meetingSchedule: String
    },
    progress: {
        currentPhase: {
            type: String,
            enum: ['planning', 'development', 'testing', 'deployment', 'completed'],
            default: 'planning'
        },
        completionPercentage: {
            type: Number,
            default: 0,
            min: 0,
            max: 100
        },
        milestones: [{
            title: String,
            description: String,
            dueDate: Date,
            isCompleted: {
                type: Boolean,
                default: false
            },
            completedAt: Date
        }]
    },
    stats: {
        totalMessages: {
            type: Number,
            default: 0
        },
        totalMeetings: {
            type: Number,
            default: 0
        },
        averageResponseTime: {
            type: Number,
            default: 0
        }
    },
    isPublic: {
        type: Boolean,
        default: true
    },
    tags: [{
        type: String,
        trim: true
    }]
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for team URL
teamSchema.virtual('teamUrl').get(function() {
    return `/teams/${this._id}`;
});

// Virtual for member count
teamSchema.virtual('memberCount').get(function() {
    return this.members.filter(member => member.isActive).length;
});

// Virtual for available spots
teamSchema.virtual('availableSpots').get(function() {
    return this.maxMembers - this.memberCount;
});

// Virtual for is full
teamSchema.virtual('isFull').get(function() {
    return this.memberCount >= this.maxMembers;
});

// Virtual for pending requests count
teamSchema.virtual('pendingRequestsCount').get(function() {
    return this.joinRequests.filter(request => request.status === 'pending').length;
});

// Indexes
teamSchema.index({ project: 1, status: 1 });
teamSchema.index({ creator: 1 });
teamSchema.index({ 'members.user': 1 });
teamSchema.index({ skills: 1 });
teamSchema.index({ createdAt: -1 });

// Pre-save middleware to update status
teamSchema.pre('save', function(next) {
    if (this.memberCount >= this.maxMembers) {
        this.status = 'full';
    } else if (this.status === 'full' && this.memberCount < this.maxMembers) {
        this.status = 'open';
    }
    next();
});

// Method to add member
teamSchema.methods.addMember = function(userId, role = 'developer') {
    const existingMember = this.members.find(
        member => member.user.toString() === userId.toString()
    );
    
    if (existingMember) {
        return Promise.resolve(this);
    }
    
    if (this.memberCount >= this.maxMembers) {
        throw new Error('Team is full');
    }
    
    this.members.push({
        user: userId,
        role: role,
        joinedAt: new Date(),
        isActive: true
    });
    
    return this.save();
};

// Method to remove member
teamSchema.methods.removeMember = function(userId) {
    this.members = this.members.filter(
        member => member.user.toString() !== userId.toString()
    );
    return this.save();
};

// Method to update member role
teamSchema.methods.updateMemberRole = function(userId, newRole) {
    const member = this.members.find(
        member => member.user.toString() === userId.toString()
    );
    
    if (member) {
        member.role = newRole;
        return this.save();
    }
    
    return Promise.resolve(this);
};

// Method to add join request
teamSchema.methods.addJoinRequest = function(userId, requestData) {
    const existingRequest = this.joinRequests.find(
        request => request.user.toString() === userId.toString() && request.status === 'pending'
    );
    
    if (existingRequest) {
        throw new Error('Join request already exists');
    }
    
    this.joinRequests.push({
        user: userId,
        message: requestData.message || '',
        skills: requestData.skills || [],
        requestedRole: requestData.requestedRole || 'developer',
        status: 'pending',
        requestedAt: new Date()
    });
    
    return this.save();
};

// Method to respond to join request
teamSchema.methods.respondToJoinRequest = function(requestId, response, responderId) {
    const request = this.joinRequests.id(requestId);
    
    if (!request) {
        throw new Error('Join request not found');
    }
    
    request.status = response;
    request.respondedAt = new Date();
    request.respondedBy = responderId;
    
    if (response === 'approved') {
        return this.addMember(request.user, request.requestedRole)
            .then(() => this.save());
    }
    
    return this.save();
};

// Method to update progress
teamSchema.methods.updateProgress = function(percentage, phase = null) {
    this.progress.completionPercentage = Math.min(100, Math.max(0, percentage));
    
    if (phase) {
        this.progress.currentPhase = phase;
    }
    
    if (percentage >= 100) {
        this.status = 'completed';
    }
    
    return this.save();
};

// Method to add milestone
teamSchema.methods.addMilestone = function(milestone) {
    this.progress.milestones.push({
        title: milestone.title,
        description: milestone.description,
        dueDate: milestone.dueDate,
        isCompleted: false
    });
    return this.save();
};

// Method to complete milestone
teamSchema.methods.completeMilestone = function(milestoneId) {
    const milestone = this.progress.milestones.id(milestoneId);
    
    if (milestone) {
        milestone.isCompleted = true;
        milestone.completedAt = new Date();
        return this.save();
    }
    
    return Promise.resolve(this);
};

// Static method to find teams by project
teamSchema.statics.findByProject = function(projectId, limit = 20) {
    return this.find({ project: projectId })
        .populate('creator', 'name avatar')
        .populate('members.user', 'name avatar skills')
        .populate('joinRequests.user', 'name avatar')
        .sort({ createdAt: -1 })
        .limit(limit);
};

// Static method to find teams by user
teamSchema.statics.findByUser = function(userId, limit = 20) {
    return this.find({
        $or: [
            { creator: userId },
            { 'members.user': userId }
        ]
    })
        .populate('project', 'title category')
        .populate('creator', 'name avatar')
        .populate('members.user', 'name avatar')
        .sort({ createdAt: -1 })
        .limit(limit);
};

// Static method to find open teams
teamSchema.statics.findOpenTeams = function(limit = 20) {
    return this.find({
        status: 'open',
        isPublic: true
    })
        .populate('project', 'title category difficulty')
        .populate('creator', 'name avatar')
        .populate('members.user', 'name avatar')
        .sort({ createdAt: -1 })
        .limit(limit);
};

// Static method to search teams
teamSchema.statics.searchTeams = function(query, filters = {}, limit = 20) {
    const searchQuery = {
        $and: [
            {
                $or: [
                    { name: { $regex: query, $options: 'i' } },
                    { description: { $regex: query, $options: 'i' } },
                    { skills: { $in: [new RegExp(query, 'i')] } }
                ]
            },
            { isPublic: true }
        ]
    };

    if (filters.status) {
        searchQuery.$and.push({ status: filters.status });
    }
    if (filters.experience) {
        searchQuery.$and.push({ 'requirements.experience': filters.experience });
    }
    if (filters.skills && filters.skills.length > 0) {
        searchQuery.$and.push({ skills: { $in: filters.skills } });
    }

    return this.find(searchQuery)
        .populate('project', 'title category')
        .populate('creator', 'name avatar')
        .populate('members.user', 'name avatar')
        .sort({ createdAt: -1 })
        .limit(limit);
};

// Static method to get team statistics
teamSchema.statics.getStats = function() {
    return this.aggregate([
        {
            $group: {
                _id: null,
                totalTeams: { $sum: 1 },
                openTeams: {
                    $sum: { $cond: [{ $eq: ['$status', 'open'] }, 1, 0] }
                },
                completedTeams: {
                    $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
                },
                averageMembers: { $avg: { $size: '$members' } },
                averageCompletion: { $avg: '$progress.completionPercentage' }
            }
        }
    ]);
};

module.exports = mongoose.model('Team', teamSchema); 