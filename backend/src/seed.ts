import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User';
import Project from './models/Project';
import bcrypt from 'bcryptjs';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/buildhub';

const seedData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Project.deleteMany({});
    console.log('Cleared existing data');

    // Create password hash
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('password123', salt);

    // Create Users
    const users = await User.create([
      {
        username: 'frontend_dev',
        email: 'frontend@example.com',
        password: passwordHash,
        skills: ['React', 'TypeScript', 'Tailwind'],
        bio: 'Passionate frontend developer',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=frontend',
        profileComplete: true
      },
      {
        username: 'backend_dev',
        email: 'backend@example.com',
        password: passwordHash,
        skills: ['Node.js', 'Express', 'MongoDB'],
        bio: 'Backend specialist building scalable APIs',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=backend',
        profileComplete: true
      },
      {
        username: 'fullstack_pro',
        email: 'fullstack@example.com',
        password: passwordHash,
        skills: ['React', 'Node.js', 'Python', 'AWS'],
        bio: 'Full stack developer with cloud experience',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=fullstack',
        profileComplete: true
      },
      {
        username: 'designer_ui',
        email: 'design@example.com',
        password: passwordHash,
        skills: ['Figma', 'UI/UX', 'CSS'],
        bio: 'Creative designer focused on user experience',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=design',
        profileComplete: true
      }
    ]);

    console.log('Created users');

    // Create Projects
    const projects = await Project.create([
      {
        title: 'E-commerce Platform',
        description: 'Building a modern e-commerce platform with React and Node.js. Need help with the payment integration and frontend UI.',
        owner: users[2]._id, // fullstack_pro
        members: [users[2]._id],
        requiredTechStack: ['React', 'Node.js', 'Stripe'],
        status: 'OPEN'
      },
      {
        title: 'Task Management App',
        description: 'A collaborative task manager for remote teams. Looking for a frontend developer to implement the drag-and-drop interface.',
        owner: users[1]._id, // backend_dev
        members: [users[1]._id],
        requiredTechStack: ['React', 'Redux', 'TypeScript'],
        status: 'OPEN'
      },
      {
        title: 'AI Chat Interface',
        description: 'Creating a beautiful chat interface for an AI backend. Need a designer/developer who knows Tailwind well.',
        owner: users[0]._id, // frontend_dev
        members: [users[0]._id],
        requiredTechStack: ['Tailwind', 'React', 'OpenAI'],
        status: 'OPEN'
      }
    ]);

    console.log('Created projects');

    // Create a Join Request
    // frontend_dev requests to join 'Task Management App' owned by backend_dev
    const projectToJoin = projects[1];
    projectToJoin.joinRequests.push({
      userId: users[0]._id,
      status: 'PENDING',
      createdAt: new Date()
    });
    await projectToJoin.save();

    console.log('Created sample join request');

    console.log('Seed completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seedData();
