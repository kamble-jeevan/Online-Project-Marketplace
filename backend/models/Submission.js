const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: [true, 'Please provide a submission title'],
        trim: true,
        maxlength: [100, 'Title cannot be more than 100 characters']
    },
    description: {
        type: String,
        required: [true, 'Please provide a submission description'],
        maxlength: [2000, 'Description cannot be more than 2000 characters']
    },
    files: {
        sourceCode: {
            url: String,
            size: Number,
            format: String,
            originalName: String
        },
        documentation: {
            url: String,
            size: Number,
            format: String,
            originalName: String
        },
        assets: [{
            name: String,
            url: String,
            size: Number,
            type: String,
            originalName: String
        }],
        screenshots: [{
            url: String,
            caption: String,
            size: Number
        }],
        videos: [{
            url: String,
            title: String,
            duration: Number,
            size: Number
        }]
    },
    demo: {
        url: String,
        platform: String,
        description: String
    },
    documentation: {
        readme: String,
        setup: String,
        api: String,
        deployment: String
    },
    checklist: {
        codeQuality: {
            type: Boolean,
            default: false
        },
        documentation: {
            type: Boolean,
            default: false
        },
        testing: {
            type: Boolean,
            default: false
        },
        deployment: {
            type: Boolean,
            default: false
        },
        features: {
            type: Boolean,
            default: false
        }
    },
    status: {
        type: String,
        enum: ['draft', 'submitted', 'under_review', 'approved', 'rejected', 'needs_revision'],
        default: 'draft'
    },
    score: {
        type: Number,
        min: 0,
        max: 100
    },
    feedback: {
        reviewer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        comments: [{
            section: String,
            comment: String,
            type: {
                type: String,
                enum: ['praise', 'suggestion', 'issue', 'question']
            },
            timestamp: {
                type: Date,
                default: Date.now
            }
        }],
        overallFeedback: String,
        reviewedAt: Date
    },
    metadata: {
        submissionTime: {
            type: Date,
            default: Date.now
        },
        lastModified: {
            type: Date,
            default: Date.now
        },
        version: {
            type: String,
            default: '1.0.0'
        },
        technologies: [String],
        estimatedHours: Number,
        actualHours: Number
    },
    isPublic: {
        type: Boolean,
        default: false
    },
    tags: [{
        type: String,
        trim: true
    }],
    stats: {
        views: {
            type: Number,
            default: 0
        },
        downloads: {
            type: Number,
            default: 0
        },
        likes: {
            type: Number,
            default: 0
        },
        comments: {
            type: Number,
            default: 0
        }
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for submission URL
submissionSchema.virtual('submissionUrl').get(function() {
    return `/submissions/${this._id}`;
});

// Virtual for completion percentage
submissionSchema.virtual('completionPercentage').get(function() {
    const checklistItems = Object.values(this.checklist);
    const completedItems = checklistItems.filter(item => item === true);
    return Math.round((completedItems.length / checklistItems.length) * 100);
});

// Virtual for grade
submissionSchema.virtual('grade').get(function() {
    if (!this.score) return 'Not graded';
    if (this.score >= 90) return 'A';
    if (this.score >= 80) return 'B';
    if (this.score >= 70) return 'C';
    if (this.score >= 60) return 'D';
    return 'F';
});

// Indexes
submissionSchema.index({ project: 1, user: 1 });
submissionSchema.index({ status: 1, createdAt: -1 });
submissionSchema.index({ 'metadata.submissionTime': -1 });
submissionSchema.index({ score: -1 });

// Pre-save middleware to update lastModified
submissionSchema.pre('save', function(next) {
    this.metadata.lastModified = new Date();
    next();
});

// Method to increment view count
submissionSchema.methods.incrementViews = function() {
    this.stats.views += 1;
    return this.save();
};

// Method to increment download count
submissionSchema.methods.incrementDownloads = function() {
    this.stats.downloads += 1;
    return this.save();
};

// Method to add feedback
submissionSchema.methods.addFeedback = function(reviewerId, feedback) {
    this.feedback.reviewer = reviewerId;
    this.feedback.comments.push(feedback);
    this.feedback.reviewedAt = new Date();
    return this.save();
};

// Method to update status
submissionSchema.methods.updateStatus = function(status, score = null) {
    this.status = status;
    if (score !== null) {
        this.score = score;
    }
    return this.save();
};

// Method to add tag
submissionSchema.methods.addTag = function(tag) {
    if (!this.tags.includes(tag)) {
        this.tags.push(tag);
        return this.save();
    }
    return Promise.resolve(this);
};

// Static method to find submissions by project
submissionSchema.statics.findByProject = function(projectId, limit = 20) {
    return this.find({ project: projectId })
        .populate('user', 'name avatar')
        .populate('feedback.reviewer', 'name avatar')
        .sort({ 'metadata.submissionTime': -1 })
        .limit(limit);
};

// Static method to find submissions by user
submissionSchema.statics.findByUser = function(userId, limit = 20) {
    return this.find({ user: userId })
        .populate('project', 'title category difficulty')
        .populate('feedback.reviewer', 'name avatar')
        .sort({ 'metadata.submissionTime': -1 })
        .limit(limit);
};

// Static method to find submissions by status
submissionSchema.statics.findByStatus = function(status, limit = 20) {
    return this.find({ status: status })
        .populate('user', 'name avatar')
        .populate('project', 'title category')
        .sort({ 'metadata.submissionTime': -1 })
        .limit(limit);
};

// Static method to get submission statistics
submissionSchema.statics.getStats = function() {
    return this.aggregate([
        {
            $group: {
                _id: null,
                totalSubmissions: { $sum: 1 },
                approvedSubmissions: {
                    $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] }
                },
                rejectedSubmissions: {
                    $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] }
                },
                pendingSubmissions: {
                    $sum: { $cond: [{ $eq: ['$status', 'submitted'] }, 1, 0] }
                },
                averageScore: { $avg: '$score' }
            }
        }
    ]);
};

module.exports = mongoose.model('Submission', submissionSchema); 