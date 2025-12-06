const mongoose = require('mongoose');
const crypto = require('crypto');

const certificateSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    name: {
        type: String,
        required: [true, 'Please provide the certificate holder name'],
        trim: true
    },
    projectName: {
        type: String,
        required: [true, 'Please provide the project name'],
        trim: true
    },
    completionDate: {
        type: Date,
        required: [true, 'Please provide the completion date']
    },
    score: {
        type: Number,
        min: 0,
        max: 100
    },
    instructor: {
        type: String,
        trim: true
    },
    skills: {
        type: String,
        maxlength: [1000, 'Skills description cannot be more than 1000 characters']
    },
    personalMessage: {
        type: String,
        maxlength: [500, 'Personal message cannot be more than 500 characters']
    },
    template: {
        type: String,
        enum: ['classic', 'modern', 'creative', 'minimal'],
        default: 'classic'
    },
    customization: {
        primaryColor: {
            type: String,
            default: '#667eea'
        },
        fontStyle: {
            type: String,
            enum: ['serif', 'sans-serif', 'cursive', 'monospace'],
            default: 'serif'
        }
    },
    verificationCode: {
        type: String,
        unique: true,
        required: true
    },
    certificateUrl: {
        type: String
    },
    pdfUrl: {
        type: String
    },
    status: {
        type: String,
        enum: ['generated', 'verified', 'revoked'],
        default: 'generated'
    },
    metadata: {
        generatedAt: {
            type: Date,
            default: Date.now
        },
        verifiedAt: Date,
        revokedAt: Date,
        revokedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        revokedReason: String,
        downloadCount: {
            type: Number,
            default: 0
        },
        shareCount: {
            type: Number,
            default: 0
        },
        viewCount: {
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

// Virtual for certificate URL
certificateSchema.virtual('certificateUrl').get(function() {
    return `/certificates/${this._id}`;
});

// Virtual for verification URL
certificateSchema.virtual('verificationUrl').get(function() {
    return `/verify/${this.verificationCode}`;
});

// Virtual for grade
certificateSchema.virtual('grade').get(function() {
    if (!this.score) return 'Not graded';
    if (this.score >= 90) return 'A';
    if (this.score >= 80) return 'B';
    if (this.score >= 70) return 'C';
    if (this.score >= 60) return 'D';
    return 'F';
});

// Virtual for certificate age
certificateSchema.virtual('age').get(function() {
    const now = new Date();
    const generated = new Date(this.metadata.generatedAt);
    const diffTime = Math.abs(now - generated);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
});

// Indexes
certificateSchema.index({ verificationCode: 1 });
certificateSchema.index({ user: 1, project: 1 });
certificateSchema.index({ status: 1, 'metadata.generatedAt': -1 });
certificateSchema.index({ 'metadata.generatedAt': -1 });

// Pre-save middleware to generate verification code
certificateSchema.pre('save', function(next) {
    if (!this.verificationCode) {
        this.verificationCode = this.generateVerificationCode();
    }
    next();
});

// Method to generate verification code
certificateSchema.methods.generateVerificationCode = function() {
    const data = `${this.name}-${this.projectName}-${this.completionDate}-${Date.now()}`;
    return crypto.createHash('sha256').update(data).digest('hex').substring(0, 16).toUpperCase();
};

// Method to increment download count
certificateSchema.methods.incrementDownloadCount = function() {
    this.metadata.downloadCount += 1;
    return this.save();
};

// Method to increment share count
certificateSchema.methods.incrementShareCount = function() {
    this.metadata.shareCount += 1;
    return this.save();
};

// Method to increment view count
certificateSchema.methods.incrementViewCount = function() {
    this.metadata.viewCount += 1;
    return this.save();
};

// Method to verify certificate
certificateSchema.methods.verify = function() {
    this.status = 'verified';
    this.metadata.verifiedAt = new Date();
    return this.save();
};

// Method to revoke certificate
certificateSchema.methods.revoke = function(userId, reason) {
    this.status = 'revoked';
    this.metadata.revokedAt = new Date();
    this.metadata.revokedBy = userId;
    this.metadata.revokedReason = reason;
    return this.save();
};

// Method to add tag
certificateSchema.methods.addTag = function(tag) {
    if (!this.tags.includes(tag)) {
        this.tags.push(tag);
        return this.save();
    }
    return Promise.resolve(this);
};

// Static method to find by verification code
certificateSchema.statics.findByVerificationCode = function(code) {
    return this.findOne({ verificationCode: code.toUpperCase() })
        .populate('user', 'name email avatar')
        .populate('project', 'title category difficulty');
};

// Static method to find certificates by user
certificateSchema.statics.findByUser = function(userId, limit = 20) {
    return this.find({ user: userId })
        .populate('project', 'title category difficulty')
        .sort({ 'metadata.generatedAt': -1 })
        .limit(limit);
};

// Static method to find certificates by project
certificateSchema.statics.findByProject = function(projectId, limit = 20) {
    return this.find({ project: projectId })
        .populate('user', 'name avatar')
        .sort({ 'metadata.generatedAt': -1 })
        .limit(limit);
};

// Static method to find public certificates
certificateSchema.statics.findPublic = function(limit = 20) {
    return this.find({ 
        isPublic: true, 
        status: 'generated' 
    })
        .populate('user', 'name avatar')
        .populate('project', 'title category')
        .sort({ 'metadata.generatedAt': -1 })
        .limit(limit);
};

// Static method to get certificate statistics
certificateSchema.statics.getStats = function() {
    return this.aggregate([
        {
            $group: {
                _id: null,
                totalCertificates: { $sum: 1 },
                verifiedCertificates: {
                    $sum: { $cond: [{ $eq: ['$status', 'verified'] }, 1, 0] }
                },
                revokedCertificates: {
                    $sum: { $cond: [{ $eq: ['$status', 'revoked'] }, 1, 0] }
                },
                totalDownloads: { $sum: '$metadata.downloadCount' },
                totalShares: { $sum: '$metadata.shareCount' },
                totalViews: { $sum: '$metadata.viewCount' },
                averageScore: { $avg: '$score' }
            }
        }
    ]);
};

// Static method to get certificates by template
certificateSchema.statics.getByTemplate = function(template, limit = 20) {
    return this.find({ template: template })
        .populate('user', 'name avatar')
        .populate('project', 'title category')
        .sort({ 'metadata.generatedAt': -1 })
        .limit(limit);
};

// Static method to search certificates
certificateSchema.statics.searchCertificates = function(query, limit = 20) {
    return this.find({
        $or: [
            { name: { $regex: query, $options: 'i' } },
            { projectName: { $regex: query, $options: 'i' } },
            { instructor: { $regex: query, $options: 'i' } },
            { skills: { $regex: query, $options: 'i' } }
        ],
        isPublic: true,
        status: 'generated'
    })
        .populate('user', 'name avatar')
        .populate('project', 'title category')
        .sort({ 'metadata.generatedAt': -1 })
        .limit(limit);
};

module.exports = mongoose.model('Certificate', certificateSchema); 