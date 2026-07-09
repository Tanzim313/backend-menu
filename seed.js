/**
 * Seed script to create initial admin user
 * Run: node seed.js
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from './models/User.js';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });


const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Check if admin exists
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log('ℹ️  Admin already exists:', existingAdmin.email);
      process.exit(0);
    }

    // Create default admin
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@menufinder.com',
      password: 'admin123',
      role: 'admin',
    });

    console.log('✅ Admin created successfully!');
    console.log('📧 Email:', admin.email);
    console.log('🔑 Password: admin123');
    console.log('⚠️  Change the password after first login!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  }
};

seedAdmin();
