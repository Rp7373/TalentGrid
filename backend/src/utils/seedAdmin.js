const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const { User } = require('../models');

/**
 * Controlled Administrative Account Provisioning.
 * Never hardcodes credentials. Reads ADMIN_EMAIL, ADMIN_PASSWORD, and ADMIN_NAME
 * from environment variables or command-line parameters.
 * Usage:
 *   ADMIN_EMAIL=admin@talentgrid.local ADMIN_PASSWORD=StrongPassword123! npm run seed:admin
 */
const seedAdmin = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('❌ [Admin Provisioning] Error: MONGODB_URI is not set in environment.');
    process.exit(1);
  }

  const email = process.env.ADMIN_EMAIL || process.argv[2];
  const password = process.env.ADMIN_PASSWORD || process.argv[3];
  const name = process.env.ADMIN_NAME || process.argv[4] || 'TalentGrid Administrator';

  if (!email || !password) {
    console.error('❌ [Admin Provisioning] Error: ADMIN_EMAIL and ADMIN_PASSWORD are required.');
    console.info('Usage:');
    console.info('  ADMIN_EMAIL=admin@talentgrid.local ADMIN_PASSWORD=SecretPassword! npm run seed:admin');
    console.info('  OR: node src/utils/seedAdmin.js <email> <password> [name]');
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('❌ [Admin Provisioning] Error: Administrative password must be at least 8 characters long.');
    process.exit(1);
  }

  const normalizedEmail = email.toLowerCase().trim();

  try {
    console.log('🔄 Connecting to MongoDB to provision administrative account...');
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      if (existingUser.role === 'admin') {
        console.log(`ℹ️ [Admin Provisioning] Admin account for "${normalizedEmail}" already exists. Updating password...`);
        existingUser.password = password;
        existingUser.name = name;
        await existingUser.save();
        console.log('✅ [Admin Provisioning] Admin account credentials updated successfully.');
      } else {
        console.error(`❌ [Admin Provisioning] Account with email "${normalizedEmail}" already exists with role "${existingUser.role}".`);
        process.exit(1);
      }
    } else {
      await User.create({
        name,
        email: normalizedEmail,
        password,
        role: 'admin',
        status: 'active',
      });
      console.log(`✅ [Admin Provisioning] Administrative account created successfully for "${normalizedEmail}".`);
    }

    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB cleanly.');
    process.exit(0);
  } catch (error) {
    console.error(`❌ [Admin Provisioning] Failed: ${error.message}`);
    process.exit(1);
  }
};

if (require.main === module) {
  seedAdmin();
}

module.exports = seedAdmin;
