// ═══════════════════════════════════════════════════════════
// 🌱 DATABASE SEED SCRIPT
// ═══════════════════════════════════════════════════════════
// This script populates the MongoDB database with initial prompts.
// Run this script ONCE after setting up your database.
//
// Usage: npm run seed
//
// ⚠️ WARNING: This script will add prompts to your database.
// If prompts already exist, they will not be duplicated (based on label).
// ═══════════════════════════════════════════════════════════

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { STYLE_PROMPTS } from './prompts-data.js';
import { STYLES } from './styles.js';
import { Prompt } from './prompt-model.js';

dotenv.config();

// Pass --yes to skip the "prompts already exist" confirmation, so the script
// can run in CI or any other non-interactive shell without hanging on stdin.
const AUTO_YES = process.argv.includes('--yes') || process.argv.includes('-y');

// ═══════════════════════════════════════════════════════════
// 🚀 SEED FUNCTION
// ═══════════════════════════════════════════════════════════
async function seedDatabase() {
  try {
    // Connect to MongoDB
    console.log('📡 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/freestyle-dance');
    console.log('✅ MongoDB connected');

    // Check if prompts already exist
    const existingCount = await Prompt.countDocuments({ status: 'approved' });
    if (existingCount > 0 && !AUTO_YES) {
      console.log(`⚠️  Database already contains ${existingCount} approved prompt(s).`);
      const readline = await import('readline');
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
      });
      
      const answer = await new Promise((resolve) => {
        rl.question('Do you want to continue and add more prompts? (y/n): ', resolve);
      });
      rl.close();
      
      if (answer.toLowerCase() !== 'y') {
        console.log('❌ Seeding cancelled');
        await mongoose.disconnect();
        process.exit(0);
      }
    }

    // Breaking, Popping and the cross-style Foundation set were retired.
    // Remove the seeded prompts for them (seeded prompts have no submitter);
    // dancer submissions are kept, and the API only serves current styles.
    const retired = await Prompt.deleteMany({
      $or: [{ style: { $nin: STYLES } }, { style: { $exists: false } }, { style: null }],
      submittedBy: { $exists: false }
    });
    if (retired.deletedCount > 0) {
      console.log(`🧹 Removed ${retired.deletedCount} seeded prompt(s) from retired styles`);
    }

    const ALL_PROMPTS = STYLE_PROMPTS;

    // Insert prompts
    console.log('🌱 Seeding prompts...');
    let addedCount = 0;
    let skippedCount = 0;
    let updatedCount = 0;

    for (const promptData of ALL_PROMPTS) {
      // Check if prompt with this label already exists
      const existing = await Prompt.findOne({ label: promptData.label });
      
      if (existing) {
        // Don't overwrite an existing prompt's content, but do correct its
        // style so a re-run re-categorises prompts seeded before styles existed.
        if (promptData.style && existing.style !== promptData.style) {
          existing.style = promptData.style;
          await existing.save();
          console.log(`🏷️  Re-styled "${promptData.label}" as ${promptData.style}`);
          updatedCount++;
        } else {
          console.log(`⏭️  Skipping "${promptData.label}" (already exists)`);
          skippedCount++;
        }
      } else {
        await Prompt.create({
          ...promptData,
          status: 'approved',  // All seeded prompts are pre-approved
          likes: 0,
          views: 0
        });
        console.log(`✅ Added "${promptData.label}" (${promptData.style})`);
        addedCount++;
      }
    }

    console.log('\n📊 Seeding Summary:');
    console.log(`   ✅ Added: ${addedCount} prompt(s)`);
    console.log(`   🏷️  Re-styled: ${updatedCount} prompt(s)`);
    console.log(`   ⏭️  Skipped: ${skippedCount} prompt(s) (already existed)`);
    console.log(`   📦 Total in database: ${await Prompt.countDocuments()}`);

    const byStyle = await Prompt.aggregate([
      { $group: { _id: '$style', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    console.log('\n🕺 Prompts by style:');
    for (const row of byStyle) {
      console.log(`   ${row._id || 'uncategorised'}: ${row.count}`);
    }
    console.log('\n🎉 Seeding complete!');

    await mongoose.disconnect();
    console.log('👋 Database connection closed');
    process.exit(0);

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

// Run the seed function
seedDatabase();
