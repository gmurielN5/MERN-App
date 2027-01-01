// Usage: npm run seed
// Set SEED_PASSWORD to be able to log in as the sample writers.
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const seed = require('./index');

const run = async () => {
  await mongoose.connect(process.env.DB);
  const result = await seed({ password: process.env.SEED_PASSWORD });
  console.log(
    `Added ${result.writers} sample writers and ${result.articles} articles`,
  );
};

run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
