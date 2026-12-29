// Usage: node scripts/hash.js somePassword
const bcrypt = require('bcryptjs');
const password = process.argv[2];
if (!password) {
  console.log('Usage: node scripts/hash.js somePassword');
  process.exit(1);
}
bcrypt.hash(password, 12).then((hash) => console.log(hash));
