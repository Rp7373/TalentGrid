const dotenv = require('dotenv');
const mongoose = require('mongoose');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const { connectDB } = require('../config/db');
const { User } = require('../models');

async function authorizeUniversity() {
  console.log('====================================================');
  console.log('🏛️  TALENTGRID UNIVERSITY AUTHORIZATION CLI UTILITY');
  console.log('====================================================\n');

  // Parse email from arguments (e.g. --email=faculty@lpu.in) or environment variable
  let targetEmail = process.env.UNIVERSITY_EMAIL;

  process.argv.forEach((arg) => {
    if (arg.startsWith('--email=')) {
      targetEmail = arg.split('=')[1];
    }
  });

  if (!targetEmail) {
    console.error('❌ Error: No university email specified.');
    console.info('Usage: npm run authorize:university -- --email=faculty@university.edu');
    console.info('   or: UNIVERSITY_EMAIL=faculty@university.edu npm run authorize:university');
    process.exit(1);
  }

  const normalizedEmail = targetEmail.toLowerCase().trim();

  try {
    const connected = await connectDB();
    if (!connected) {
      console.error('❌ Error: Could not connect to MongoDB database.');
      process.exit(1);
    }

    const universityUser = await User.findOne({
      email: normalizedEmail,
      role: 'university',
    });

    if (!universityUser) {
      console.error(`❌ Error: No university account found matching email "${normalizedEmail}".`);
      process.exit(1);
    }

    if (!universityUser.universityProfile) {
      universityUser.universityProfile = {};
    }

    universityUser.universityProfile.isAuthorized = true;
    await universityUser.save();

    console.log(`✅ SUCCESS: University account authorized for student verification:`);
    console.log(`   - Name: ${universityUser.name}`);
    console.log(`   - Email: ${universityUser.email}`);
    console.log(`   - Institution: ${universityUser.universityProfile.institutionName || 'Not specified'}`);
    console.log(`   - Department: ${universityUser.universityProfile.department || 'Not specified'}`);
    console.log(`   - isAuthorized: ${universityUser.universityProfile.isAuthorized}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Unexpected error during university authorization:', err.message);
    process.exit(1);
  }
}

authorizeUniversity();
