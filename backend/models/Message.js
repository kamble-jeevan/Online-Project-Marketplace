const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    team: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team'
    },
    type: {
        type: String,
        enum: ['direct', 'team', 'system'],
        default: 'direct'
    },
    content: {
        type: String,
        required: [true, 'Message content is required'],
        maxlength: [2000, 'Message cannot be more than 2000 characters']
    },
    attachments: [{
        name: String,
        url: String,
        size: Number,
        type: String,
        originalName: String
    }],
    messageType: {
        type: String,
        enum: ['text', 'file', 'image', 'link', 'code'],
        default: 'text'
    },
    metadata: {
        isEdited: {
            type: Boolean,
            default: false
        },
        editedAt: Date,
        isDeleted: {
            type: Boolean,
            default: false
        },
        deletedAt: Date,
        replyTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Message'
        },
        mentions: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }]
    },
    reactions: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        emoji: String,
        addedAt: {
            type: Date,
            default: Date.now
        }
    }],
    readBy: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        readAt: {
            type: Date,
            default: Date.now
        }
    }],
    isPinned: {
        type: Boolean,
        default: false
    },
    priority: {
        type: String,
        enum: ['low', 'normal', 'high', 'urgent'],
        default: 'normal'
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for message URL
messageSchema.virtual('messageUrl').get(function() {
    return `/messages/${this._id}`;
});

// Virtual for is read by user
messageSchema.virtual('isRead').get(function() {
    return this.readBy.length > 0;
});

// Virtual for reaction count
messageSchema.virtual('reactionCount').get(function() {
    return this.reactions.length;
});

// Virtual for read count
messageSchema.virtual('readCount').get(function() {
    return this.readBy.length;
});

// Indexes
messageSchema.index({ sender: 1, recipient: 1, createdAt: -1 });
messageSchema.index({ team: 1, createdAt: -1 });
messageSchema.index({ type: 1, createdAt: -1 });
messageSchema.index({ 'metadata.mentions': 1 });

// Method to mark as read
messageSchema.methods.markAsRead = function(userId) {
    const alreadyRead = this.readBy.find(
        read => read.user.toString() === userId.toString()
    );
    
    if (!alreadyRead) {
        this.readBy.push({
            user: userId,
            readAt: new Date()
        });
        return this.save();
    }
    
    return Promise.resolve(this);
};

// Method to add reaction
messageSchema.methods.addReaction = function(userId, emoji) {
    const existingReaction = this.reactions.find(
        reaction => reaction.user.toString() === userId.toString()
    );
    
    if (existingReaction) {
        existingReaction.emoji = emoji;
        existingReaction.addedAt = new Date();
    } else {
        this.reactions.push({
            user: userId,
            emoji: emoji,
            addedAt: new Date()
        });
    }
    
    return this.save();
};

// Method to remove reaction
messageSchema.methods.removeReaction = function(userId) {
    this.reactions = this.reactions.filter(
        reaction => reaction.user.toString() !== userId.toString()
    );
    return this.save();
};

// Method to edit message
messageSchema.methods.editMessage = function(newContent) {
    this.content = newContent;
    this.metadata.isEdited = true;
    this.metadata.editedAt = new Date();
    return this.save();
};

// Method to delete message
messageSchema.methods.deleteMessage = function() {
    this.metadata.isDeleted = true;
    this.metadata.deletedAt = new Date();
    return this.save();
};

// Method to pin message
messageSchema.methods.togglePin = function() {
    this.isPinned = !this.isPinned;
    return this.save();
};

// Static method to find conversation between two users
messageSchema.statics.findConversation = function(user1Id, user2Id, limit = 50) {
    return this.find({
        type: 'direct',
        $or: [
            { sender: user1Id, recipient: user2Id },
            { sender: user2Id, recipient: user1Id }
        ],
        'metadata.isDeleted': { $ne: true }
    })
        .populate('sender', 'name avatar')
        .populate('recipient', 'name avatar')
        .populate('metadata.replyTo')
        .sort({ createdAt: -1 })
        .limit(limit);
};

// Static method to find team messages
messageSchema.statics.findTeamMessages = function(teamId, limit = 50) {
    return this.find({
        team: teamId,
        type: 'team',
        'metadata.isDeleted': { $ne: true }
    })
        .populate('sender', 'name avatar')
        .populate('metadata.replyTo')
        .populate('metadata.mentions', 'name avatar')
        .sort({ createdAt: -1 })
        .limit(limit);
};

// Static method to find unread messages for user
messageSchema.statics.findUnreadMessages = async function(userId) {
    const Team = mongoose.model('Team');
    const userTeams = await Team.find({ 'members.user': userId }).distinct('_id');
    
    return this.find({
        $or: [
            { recipient: userId },
            { team: { $in: userTeams } }
        ],
        sender: { $ne: userId },
        'metadata.isDeleted': { $ne: true },
        readBy: { $not: { $elemMatch: { user: userId } } }
    })
        .populate('sender', 'name avatar')
        .populate('team', 'name')
        .sort({ createdAt: -1 });
};

// Static method to find pinned messages
messageSchema.statics.findPinnedMessages = function(teamId) {
    return this.find({
        team: teamId,
        isPinned: true,
        'metadata.isDeleted': { $ne: true }
    })
        .populate('sender', 'name avatar')
        .sort({ createdAt: -1 });
};

// Static method to search messages
messageSchema.statics.searchMessages = function(query, filters = {}, limit = 20) {
    const searchQuery = {
        content: { $regex: query, $options: 'i' },
        'metadata.isDeleted': { $ne: true }
    };

    if (filters.sender) {
        searchQuery.sender = filters.sender;
    }
    if (filters.team) {
        searchQuery.team = filters.team;
    }
    if (filters.type) {
        searchQuery.type = filters.type;
    }
    if (filters.dateFrom) {
        searchQuery.createdAt = { $gte: new Date(filters.dateFrom) };
    }
    if (filters.dateTo) {
        searchQuery.createdAt = { ...searchQuery.createdAt, $lte: new Date(filters.dateTo) };
    }

    return this.find(searchQuery)
        .populate('sender', 'name avatar')
        .populate('recipient', 'name avatar')
        .populate('team', 'name')
        .sort({ createdAt: -1 })
        .limit(limit);
};

// Static method to get message statistics
messageSchema.statics.getStats = function() {
    return this.aggregate([
        {
            $group: {
                _id: null,
                totalMessages: { $sum: 1 },
                directMessages: {
                    $sum: { $cond: [{ $eq: ['$type', 'direct'] }, 1, 0] }
                },
                teamMessages: {
                    $sum: { $cond: [{ $eq: ['$type', 'team'] }, 1, 0] }
                },
                averageReactions: { $avg: { $size: '$reactions' } },
                averageReads: { $avg: { $size: '$readBy' } }
            }
        }
    ]);
};

module.exports = mongoose.model('Message', messageSchema); 