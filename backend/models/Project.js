const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please provide a project title'],
        trim: true,
        maxlength: [100, 'Title cannot be more than 100 characters']
    },
    description: {
        type: String,
        required: [true, 'Please provide a project description'],
        maxlength: [2000, 'Description cannot be more than 2000 characters']
    },
    shortDescription: {
        type: String,
        maxlength: [200, 'Short description cannot be more than 200 characters']
    },
    category: {
        type: String,
        required: [true, 'Please provide a category'],
        enum: [
            'Web Development',
            'Mobile Development',
            'Data Science',
            'Machine Learning',
            'IoT',
            'Game Development',
            'UI/UX Design',
            'DevOps',
            'Cybersecurity',
            'Blockchain',
            'Other'
        ]
    },
    difficulty: {
        type: String,
        required: [true, 'Please provide difficulty level'],
        enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert']
    },
    technologies: [{
        type: String,
        trim: true
    }],
    requirements: {
        prerequisites: [String],
        tools: [String],
        software: [String],
        hardware: [String]
    },
    features: [{
        title: String,
        description: String,
        isRequired: {
            type: Boolean,
            default: true
        }
    }],
    deliverables: [{
        type: String,
        description: String,
        format: String
    }],
    timeline: {
        estimatedHours: {
            type: Number,
            min: 1
        },
        deadline: Date,
        milestones: [{
            title: String,
            description: String,
            dueDate: Date,
            isCompleted: {
                type: Boolean,
                default: false
            }
        }]
    },
    resources: {
        documentation: [{
            title: String,
            url: String,
            type: String
        }],
        tutorials: [{
            title: String,
            url: String,
            platform: String
        }],
        tools: [{
            name: String,
            url: String,
            description: String
        }]
    },
    files: {
        sourceCode: {
            url: String,
            size: Number,
            format: String,
            lastUpdated: Date
        },
        documentation: {
            url: String,
            size: Number,
            format: String,
            lastUpdated: Date
        },
        assets: [{
            name: String,
            url: String,
            size: Number,
            type: String
        }]
    },
    media: {
        images: [{
            url: String,
            alt: String,
            caption: String
        }],
        videos: [{
            url: String,
            title: String,
            duration: Number
        }],
        demos: [{
            url: String,
            title: String,
            description: String
        }]
    },
    stats: {
        views: {
            type: Number,
            default: 0
        },
        downloads: {
            type: Number,
            default: 0
        },
        applications: {
            type: Number,
            default: 0
        },
        completions: {
            type: Number,
            default: 0
        },
        averageRating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        },
        totalRatings: {
            type: Number,
            default: 0
        }
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    collaborators: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        role: {
            type: String,
            enum: ['creator', 'contributor', 'reviewer']
        },
        joinedAt: {
            type: Date,
            default: Date.now
        }
    }],
    tags: [{
        type: String,
        trim: true
    }],
    status: {
        type: String,
        enum: ['draft', 'published', 'archived', 'featured'],
        default: 'draft'
    },
    isPublic: {
        type: Boolean,
        default: true
    },
    isFree: {
        type: Boolean,
        default: true
    },
    price: {
        type: Number,
        min: 0,
        default: 0
    },
    license: {
        type: String,
        enum: ['MIT', 'Apache', 'GPL', 'BSD', 'Custom', 'None'],
        default: 'MIT'
    },
    language: {
        type: String,
        default: 'English'
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    },
    featuredUntil: Date,
    seo: {
        metaTitle: String,
        metaDescription: String,
        keywords: [String]
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for project URL
projectSchema.virtual('projectUrl').get(function() {
    return `/projects/${this._id}`;
});

// Virtual for completion rate
projectSchema.virtual('completionRate').get(function() {
    if (this.stats.applications === 0) return 0;
    return Math.round((this.stats.completions / this.stats.applications) * 100);
});

// Virtual for popularity score
projectSchema.virtual('popularityScore').get(function() {
    return this.stats.views + (this.stats.downloads * 2) + (this.stats.applications * 3);
});

// Indexes for search and filtering
projectSchema.index({ title: 'text', description: 'text', tags: 'text' });
projectSchema.index({ category: 1, difficulty: 1, status: 1 });
projectSchema.index({ 'stats.views': -1 });
projectSchema.index({ 'stats.averageRating': -1 });
projectSchema.index({ createdAt: -1 });

// Pre-save middleware to update lastUpdated
projectSchema.pre('save', function(next) {
    this.lastUpdated = new Date();
    next();
});

// Method to increment view count
projectSchema.methods.incrementViews = function() {
    this.stats.views += 1;
    return this.save();
};

// Method to increment download count
projectSchema.methods.incrementDownloads = function() {
    this.stats.downloads += 1;
    return this.save();
};

// Method to increment application count
projectSchema.methods.incrementApplications = function() {
    this.stats.applications += 1;
    return this.save();
};

// Method to increment completion count
projectSchema.methods.incrementCompletions = function() {
    this.stats.completions += 1;
    return this.save();
};

// Method to add rating
projectSchema.methods.addRating = function(rating) {
    const totalRating = this.stats.averageRating * this.stats.totalRatings + rating;
    this.stats.totalRatings += 1;
    this.stats.averageRating = totalRating / this.stats.totalRatings;
    return this.save();
};

// Method to add collaborator
projectSchema.methods.addCollaborator = function(userId, role = 'contributor') {
    const existingCollaborator = this.collaborators.find(
        collab => collab.user.toString() === userId.toString()
    );
    
    if (!existingCollaborator) {
        this.collaborators.push({
            user: userId,
            role: role,
            joinedAt: new Date()
        });
        return this.save();
    }
    return Promise.resolve(this);
};

// Method to remove collaborator
projectSchema.methods.removeCollaborator = function(userId) {
    this.collaborators = this.collaborators.filter(
        collab => collab.user.toString() !== userId.toString()
    );
    return this.save();
};

// Method to add tag
projectSchema.methods.addTag = function(tag) {
    if (!this.tags.includes(tag)) {
        this.tags.push(tag);
        return this.save();
    }
    return Promise.resolve(this);
};

// Method to remove tag
projectSchema.methods.removeTag = function(tag) {
    this.tags = this.tags.filter(t => t !== tag);
    return this.save();
};

// Static method to find featured projects
projectSchema.statics.findFeatured = function(limit = 10) {
    return this.find({
        $or: [
            { status: 'featured' },
            { featuredUntil: { $gt: new Date() } }
        ],
        isPublic: true
    })
    .populate('author', 'name avatar')
    .sort({ 'stats.views': -1 })
    .limit(limit);
};

// Static method to find projects by category
projectSchema.statics.findByCategory = function(category, limit = 20) {
    return this.find({
        category: category,
        isPublic: true
    })
    .populate('author', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Static method to search projects
projectSchema.statics.searchProjects = function(query, filters = {}, limit = 20) {
    const searchQuery = {
        $and: [
            {
                $or: [
                    { title: { $regex: query, $options: 'i' } },
                    { description: { $regex: query, $options: 'i' } },
                    { tags: { $in: [new RegExp(query, 'i')] } },
                    { technologies: { $in: [new RegExp(query, 'i')] } }
                ]
            },
            { isPublic: true }
        ]
    };

    // Add filters
    if (filters.category) {
        searchQuery.$and.push({ category: filters.category });
    }
    if (filters.difficulty) {
        searchQuery.$and.push({ difficulty: filters.difficulty });
    }
    if (filters.technologies && filters.technologies.length > 0) {
        searchQuery.$and.push({ technologies: { $in: filters.technologies } });
    }

    return this.find(searchQuery)
        .populate('author', 'name avatar')
        .sort({ 'stats.views': -1 })
        .limit(limit);
};

// Static method to get project statistics
projectSchema.statics.getStats = function() {
    return this.aggregate([
        {
            $group: {
                _id: null,
                totalProjects: { $sum: 1 },
                totalViews: { $sum: '$stats.views' },
                totalDownloads: { $sum: '$stats.downloads' },
                totalApplications: { $sum: '$stats.applications' },
                totalCompletions: { $sum: '$stats.completions' },
                averageRating: { $avg: '$stats.averageRating' }
            }
        }
    ]);
};

module.exports = mongoose.model('Project', projectSchema); 