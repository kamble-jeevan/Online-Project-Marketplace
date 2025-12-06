const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a name'],
        trim: true,
        maxlength: [50, 'Name cannot be more than 50 characters']
    },
    email: {
        type: String,
        required: [true, 'Please provide an email'],
        unique: true,
        lowercase: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Please provide a valid email'
        ]
    },
    password: {
        type: String,
        required: [true, 'Please provide a password'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false
    },
    avatar: {
        type: String,
        default: ''
    },
    role: {
        type: String,
        enum: ['student', 'instructor', 'admin'],
        default: 'student'
    },
    bio: {
        type: String,
        maxlength: [500, 'Bio cannot be more than 500 characters'],
        default: ''
    },
    skills: [{
        type: String,
        trim: true
    }],
    education: {
        institution: String,
        degree: String,
        field: String,
        graduationYear: Number
    },
    location: {
        city: String,
        country: String
    },
    socialLinks: {
        github: String,
        linkedin: String,
        portfolio: String,
        twitter: String
    },
    preferences: {
        emailNotifications: {
            type: Boolean,
            default: true
        },
        projectUpdates: {
            type: Boolean,
            default: true
        },
        collaborationRequests: {
            type: Boolean,
            default: true
        }
    },
    stats: {
        projectsCompleted: {
            type: Number,
            default: 0
        },
        certificatesEarned: {
            type: Number,
            default: 0
        },
        collaborationsJoined: {
            type: Number,
            default: 0
        },
        totalScore: {
            type: Number,
            default: 0
        }
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    },
    lastLogin: {
        type: Date,
        default: Date.now
    },
    passwordResetToken: String,
    passwordResetExpires: Date,
    emailVerificationToken: String,
    emailVerificationExpires: Date
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for full name
userSchema.virtual('fullName').get(function() {
    return `${this.name}`;
});

// Virtual for profile completion percentage
userSchema.virtual('profileCompletion').get(function() {
    const fields = ['name', 'email', 'bio', 'skills', 'education.institution', 'location.city'];
    const completedFields = fields.filter(field => {
        const value = field.includes('.') ? 
            field.split('.').reduce((obj, key) => obj && obj[key], this) : 
            this[field];
        return value && (Array.isArray(value) ? value.length > 0 : value.toString().trim() !== '');
    });
    return Math.round((completedFields.length / fields.length) * 100);
});

// Index for search functionality
userSchema.index({ name: 'text', email: 'text', skills: 'text' });

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        next();
        return;
    }

    try {
        const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_ROUNDS) || 12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Method to generate JWT token
userSchema.methods.generateAuthToken = function() {
    return jwt.sign(
        { 
            id: this._id, 
            email: this.email, 
            role: this.role 
        },
        process.env.JWT_SECRET,
        { 
            expiresIn: process.env.JWT_EXPIRE || '7d' 
        }
    );
};

// Method to generate refresh token
userSchema.methods.generateRefreshToken = function() {
    return jwt.sign(
        { 
            id: this._id, 
            type: 'refresh' 
        },
        process.env.JWT_REFRESH_SECRET,
        { 
            expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d' 
        }
    );
};

// Method to update last login
userSchema.methods.updateLastLogin = function() {
    this.lastLogin = new Date();
    return this.save();
};

// Method to increment stats
userSchema.methods.incrementStat = function(statName, increment = 1) {
    this.stats[statName] += increment;
    return this.save();
};

// Method to add skill
userSchema.methods.addSkill = function(skill) {
    if (!this.skills.includes(skill)) {
        this.skills.push(skill);
        return this.save();
    }
    return Promise.resolve(this);
};

// Method to remove skill
userSchema.methods.removeSkill = function(skill) {
    this.skills = this.skills.filter(s => s !== skill);
    return this.save();
};

// Static method to find by email
userSchema.statics.findByEmail = function(email) {
    return this.findOne({ email: email.toLowerCase() });
};

// Static method to search users
userSchema.statics.searchUsers = function(query, limit = 10) {
    return this.find({
        $or: [
            { name: { $regex: query, $options: 'i' } },
            { skills: { $in: [new RegExp(query, 'i')] } },
            { 'education.institution': { $regex: query, $options: 'i' } }
        ],
        isActive: true
    })
    .select('name email avatar skills stats role')
    .limit(limit);
};

module.exports = mongoose.model('User', userSchema); 