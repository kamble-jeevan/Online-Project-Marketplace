const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const path = require('path');

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure storage for different file types
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'project-world',
        allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'pdf', 'doc', 'docx', 'zip', 'rar', 'txt', 'js', 'css', 'html', 'py', 'java', 'cpp', 'c', 'php', 'rb', 'go', 'rs', 'swift', 'kt', 'ts', 'jsx', 'tsx', 'vue', 'svelte']
    }
});

// Configure multer for file uploads
const upload = multer({
    storage: storage,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB default
        files: 10 // Maximum 10 files
    },
    fileFilter: (req, file, cb) => {
        // Check file type
        const allowedTypes = [
            'image/jpeg', 'image/jpg', 'image/png', 'image/gif',
            'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/zip', 'application/x-rar-compressed', 'text/plain',
            'text/javascript', 'text/css', 'text/html', 'text/x-python',
            'text/x-java-source', 'text/x-c++src', 'text/x-csrc',
            'text/x-php', 'text/x-ruby', 'text/x-go', 'text/x-rust',
            'text/x-swift', 'text/x-kotlin', 'text/typescript',
            'text/javascript', 'text/jsx', 'text/tsx', 'text/vue',
            'text/svelte'
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type'), false);
        }
    }
});

// Single file upload
const uploadSingle = upload.single('file');

// Multiple files upload
const uploadMultiple = upload.array('files', 10);

// Specific file type uploads
const uploadImage = multer({
    storage: new CloudinaryStorage({
        cloudinary: cloudinary,
        params: {
            folder: 'project-world/images',
            allowed_formats: ['jpg', 'jpeg', 'png', 'gif'],
            transformation: [
                { width: 800, height: 600, crop: 'limit' },
                { quality: 'auto' }
            ]
        }
    }),
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB for images
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'), false);
        }
    }
}).single('image');

const uploadDocument = multer({
    storage: new CloudinaryStorage({
        cloudinary: cloudinary,
        params: {
            folder: 'project-world/documents',
            allowed_formats: ['pdf', 'doc', 'docx', 'txt']
        }
    }),
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB for documents
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'text/plain'
        ];
        
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only document files are allowed'), false);
        }
    }
}).single('document');

const uploadCode = multer({
    storage: new CloudinaryStorage({
        cloudinary: cloudinary,
        params: {
            folder: 'project-world/code',
            allowed_formats: ['zip', 'rar', 'js', 'css', 'html', 'py', 'java', 'cpp', 'c', 'php', 'rb', 'go', 'rs', 'swift', 'kt', 'ts', 'jsx', 'tsx', 'vue', 'svelte']
        }
    }),
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB for code files
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            'application/zip', 'application/x-rar-compressed',
            'text/javascript', 'text/css', 'text/html', 'text/x-python',
            'text/x-java-source', 'text/x-c++src', 'text/x-csrc',
            'text/x-php', 'text/x-ruby', 'text/x-go', 'text/x-rust',
            'text/x-swift', 'text/x-kotlin', 'text/typescript',
            'text/javascript', 'text/jsx', 'text/tsx', 'text/vue',
            'text/svelte'
        ];
        
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only code files are allowed'), false);
        }
    }
}).single('code');

// Avatar upload
const uploadAvatar = multer({
    storage: new CloudinaryStorage({
        cloudinary: cloudinary,
        params: {
            folder: 'project-world/avatars',
            allowed_formats: ['jpg', 'jpeg', 'png'],
            transformation: [
                { width: 200, height: 200, crop: 'fill', gravity: 'face' },
                { quality: 'auto' }
            ]
        }
    }),
    limits: {
        fileSize: 2 * 1024 * 1024 // 2MB for avatars
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'), false);
        }
    }
}).single('avatar');

// Certificate upload
const uploadCertificate = multer({
    storage: new CloudinaryStorage({
        cloudinary: cloudinary,
        params: {
            folder: 'project-world/certificates',
            allowed_formats: ['pdf', 'png', 'jpg', 'jpeg'],
            transformation: [
                { quality: 'auto' }
            ]
        }
    }),
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB for certificates
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            'application/pdf',
            'image/png', 'image/jpeg', 'image/jpg'
        ];
        
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only PDF and image files are allowed'), false);
        }
    }
}).single('certificate');

// Error handling wrapper
const handleUpload = (uploadFunction) => {
    return (req, res, next) => {
        uploadFunction(req, res, (err) => {
            if (err instanceof multer.MulterError) {
                if (err.code === 'LIMIT_FILE_SIZE') {
                    return res.status(400).json({
                        success: false,
                        error: 'File too large'
                    });
                }
                if (err.code === 'LIMIT_FILE_COUNT') {
                    return res.status(400).json({
                        success: false,
                        error: 'Too many files'
                    });
                }
                if (err.code === 'LIMIT_UNEXPECTED_FILE') {
                    return res.status(400).json({
                        success: false,
                        error: 'Unexpected file field'
                    });
                }
            }
            
            if (err) {
                return res.status(400).json({
                    success: false,
                    error: err.message
                });
            }
            
            next();
        });
    };
};

// Helper function to delete file from Cloudinary
const deleteFile = async (publicId) => {
    try {
        const result = await cloudinary.uploader.destroy(publicId);
        return result;
    } catch (error) {
        console.error('Error deleting file from Cloudinary:', error);
        throw error;
    }
};

// Helper function to get file info
const getFileInfo = (file) => {
    if (!file) return null;
    
    return {
        originalName: file.originalname,
        filename: file.filename,
        url: file.path,
        size: file.size,
        mimetype: file.mimetype,
        publicId: file.filename.split('/').pop().split('.')[0]
    };
};

module.exports = {
    upload,
    uploadSingle: handleUpload(uploadSingle),
    uploadMultiple: handleUpload(uploadMultiple),
    uploadImage: handleUpload(uploadImage),
    uploadDocument: handleUpload(uploadDocument),
    uploadCode: handleUpload(uploadCode),
    uploadAvatar: handleUpload(uploadAvatar),
    uploadCertificate: handleUpload(uploadCertificate),
    deleteFile,
    getFileInfo,
    cloudinary
}; 