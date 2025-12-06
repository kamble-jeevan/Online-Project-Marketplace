const mongoose = require('mongoose');
const User = require('./models/User');
const Project = require('./models/Project');
const Certificate = require('./models/Certificate');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/projectworld')
    .then(() => {
        console.log('✅ Connected to MongoDB');
        console.log('📊 Database: projectworld');
        console.log('📍 Location: mongodb://localhost:27017/projectworld');
    })
    .catch(err => {
        console.error('❌ MongoDB connection error:', err);
        process.exit(1);
    });

// Sample data for demonstration
const sampleUsers = [
    {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        role: 'student',
        bio: 'Full-stack developer passionate about web technologies',
        skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
        location: 'New York, USA'
    },
    {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password123',
        role: 'instructor',
        bio: 'Senior developer with 10+ years of experience',
        skills: ['Python', 'Django', 'AWS', 'Docker'],
        location: 'San Francisco, USA'
    }
];

const sampleProjects = [
    {
        title: 'E-Commerce Platform',
        description: 'A full-stack e-commerce platform built with React and Node.js',
        category: 'Web Development',
        difficulty: 'intermediate',
        technologies: ['React', 'Node.js', 'MongoDB', 'Express'],
        requirements: ['Basic JavaScript knowledge', 'Understanding of REST APIs'],
        isPublic: true,
        status: 'published',
        views: 150,
        downloads: 45,
        applications: 12
    },
    {
        title: 'Task Management App',
        description: 'A collaborative task management application with real-time updates',
        category: 'Mobile Development',
        difficulty: 'beginner',
        technologies: ['React Native', 'Firebase', 'Redux'],
        requirements: ['React basics', 'JavaScript fundamentals'],
        isPublic: true,
        status: 'published',
        views: 89,
        downloads: 23,
        applications: 8
    }
];

// Function to create sample data
async function createSampleData() {
    try {
        console.log('\n🔄 Creating sample data...\n');

        // Clear existing data
        await User.deleteMany({});
        await Project.deleteMany({});
        await Certificate.deleteMany({});

        console.log('🗑️  Cleared existing data');

        // Create users
        const createdUsers = await User.create(sampleUsers);
        console.log(`👥 Created ${createdUsers.length} users`);

        // Create projects (assign to first user)
        const projectsWithAuthor = sampleProjects.map(project => ({
            ...project,
            author: createdUsers[0]._id
        }));
        const createdProjects = await Project.create(projectsWithAuthor);
        console.log(`📁 Created ${createdProjects.length} projects`);

        // Create sample certificate
        const sampleCertificate = {
            user: createdUsers[0]._id,
            title: 'Web Development Certificate',
            description: 'Certificate for completing the E-Commerce Platform project',
            template: 'modern',
            issuedDate: new Date(),
            expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
            verificationCode: 'CERT-' + Math.random().toString(36).substr(2, 9).toUpperCase()
        };
        await Certificate.create(sampleCertificate);
        console.log('🏆 Created 1 certificate');

        console.log('\n✅ Sample data created successfully!');
        console.log('\n📊 Database Collections:');
        console.log('   • users - Stores user accounts, login info, profiles');
        console.log('   • projects - Stores project details, search data');
        console.log('   • certificates - Stores generated certificates');
        console.log('   • submissions - Stores project submissions');
        console.log('   • teams - Stores team collaboration data');
        console.log('   • messages - Stores team communication');

        console.log('\n🔍 Sample Data:');
        console.log(`   • Users: ${createdUsers.length} (john@example.com, jane@example.com)`);
        console.log(`   • Projects: ${createdProjects.length} (E-Commerce, Task Management)`);
        console.log('   • Certificates: 1 (Web Development Certificate)');

        console.log('\n🔗 You can now:');
        console.log('   1. Login with john@example.com / password123');
        console.log('   2. Browse projects at http://localhost:5000');
        console.log('   3. Search projects using the search functionality');
        console.log('   4. Generate certificates for completed projects');

    } catch (error) {
        console.error('❌ Error creating sample data:', error);
    } finally {
        mongoose.connection.close();
        console.log('\n🔌 Database connection closed');
    }
}

// Run the setup
createSampleData(); 