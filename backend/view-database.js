const mongoose = require('mongoose');
const User = require('./models/User');
const Project = require('./models/Project');
const Certificate = require('./models/Certificate');
const Submission = require('./models/Submission');
const Team = require('./models/Team');
const Message = require('./models/Message');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/projectworld')
    .then(() => {
        console.log('✅ Connected to MongoDB');
        console.log('📊 Database: projectworld');
    })
    .catch(err => {
        console.error('❌ MongoDB connection error:', err);
        process.exit(1);
    });

async function viewDatabase() {
    try {
        console.log('\n🔍 VIEWING DATABASE CONTENTS\n');
        console.log('=' .repeat(50));

        // View Users
        console.log('\n👥 USERS COLLECTION:');
        console.log('-'.repeat(30));
        const users = await User.find().select('-password');
        if (users.length === 0) {
            console.log('   No users found');
        } else {
            users.forEach((user, index) => {
                console.log(`   ${index + 1}. ${user.name} (${user.email})`);
                console.log(`      Role: ${user.role}`);
                console.log(`      Skills: ${user.skills?.join(', ') || 'None'}`);
                console.log(`      Location: ${user.location || 'Not specified'}`);
                console.log(`      Created: ${user.createdAt.toLocaleDateString()}`);
                console.log('');
            });
        }

        // View Projects
        console.log('\n📁 PROJECTS COLLECTION:');
        console.log('-'.repeat(30));
        const projects = await Project.find().populate('author', 'name email');
        if (projects.length === 0) {
            console.log('   No projects found');
        } else {
            projects.forEach((project, index) => {
                console.log(`   ${index + 1}. ${project.title}`);
                console.log(`      Category: ${project.category}`);
                console.log(`      Difficulty: ${project.difficulty}`);
                console.log(`      Author: ${project.author?.name || 'Unknown'}`);
                console.log(`      Views: ${project.views || 0}`);
                console.log(`      Downloads: ${project.downloads || 0}`);
                console.log(`      Status: ${project.status}`);
                console.log('');
            });
        }

        // View Certificates
        console.log('\n🏆 CERTIFICATES COLLECTION:');
        console.log('-'.repeat(30));
        const certificates = await Certificate.find().populate('user', 'name email');
        if (certificates.length === 0) {
            console.log('   No certificates found');
        } else {
            certificates.forEach((cert, index) => {
                console.log(`   ${index + 1}. ${cert.title}`);
                console.log(`      User: ${cert.user?.name || 'Unknown'}`);
                console.log(`      Template: ${cert.template}`);
                console.log(`      Issued: ${cert.issuedDate.toLocaleDateString()}`);
                console.log(`      Verification Code: ${cert.verificationCode}`);
                console.log('');
            });
        }

        // View Submissions
        console.log('\n📝 SUBMISSIONS COLLECTION:');
        console.log('-'.repeat(30));
        const submissions = await Submission.find().populate('user', 'name email').populate('project', 'title');
        if (submissions.length === 0) {
            console.log('   No submissions found');
        } else {
            submissions.forEach((sub, index) => {
                console.log(`   ${index + 1}. ${sub.project?.title || 'Unknown Project'}`);
                console.log(`      User: ${sub.user?.name || 'Unknown'}`);
                console.log(`      Status: ${sub.status}`);
                console.log(`      Submitted: ${sub.submittedAt.toLocaleDateString()}`);
                console.log('');
            });
        }

        // View Teams
        console.log('\n👥 TEAMS COLLECTION:');
        console.log('-'.repeat(30));
        const teams = await Team.find().populate('leader', 'name email').populate('members.user', 'name email');
        if (teams.length === 0) {
            console.log('   No teams found');
        } else {
            teams.forEach((team, index) => {
                console.log(`   ${index + 1}. ${team.name}`);
                console.log(`      Leader: ${team.leader?.name || 'Unknown'}`);
                console.log(`      Members: ${team.members?.length || 0}`);
                console.log(`      Description: ${team.description || 'No description'}`);
                console.log('');
            });
        }

        // View Messages
        console.log('\n💬 MESSAGES COLLECTION:');
        console.log('-'.repeat(30));
        const messages = await Message.find().populate('sender', 'name email').populate('team', 'name');
        if (messages.length === 0) {
            console.log('   No messages found');
        } else {
            messages.forEach((msg, index) => {
                console.log(`   ${index + 1}. ${msg.sender?.name || 'Unknown'}`);
                console.log(`      Team: ${msg.team?.name || 'Unknown'}`);
                console.log(`      Message: ${msg.content.substring(0, 50)}${msg.content.length > 50 ? '...' : ''}`);
                console.log(`      Sent: ${msg.sentAt.toLocaleDateString()}`);
                console.log('');
            });
        }

        console.log('=' .repeat(50));
        console.log('\n📊 DATABASE SUMMARY:');
        console.log(`   • Users: ${users.length}`);
        console.log(`   • Projects: ${projects.length}`);
        console.log(`   • Certificates: ${certificates.length}`);
        console.log(`   • Submissions: ${submissions.length}`);
        console.log(`   • Teams: ${teams.length}`);
        console.log(`   • Messages: ${messages.length}`);

        console.log('\n🔗 Database Location: mongodb://localhost:27017/projectworld');
        console.log('💡 Use MongoDB Compass or Studio 3T to view data visually');

    } catch (error) {
        console.error('❌ Error viewing database:', error);
    } finally {
        mongoose.connection.close();
        console.log('\n🔌 Database connection closed');
    }
}

// Run the viewer
viewDatabase(); 