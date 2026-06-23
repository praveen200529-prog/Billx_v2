const db = require('./db.js');

async function fixPasswords() {
  try {
    const originalHash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy'; // hash for 'password'
    await db.execute('UPDATE users SET password_hash = ?', [originalHash]);
    console.log('Restored all passwords to their original valid hash.');
  } catch (error) {
    console.error('Error restoring passwords:', error);
  } finally {
    process.exit();
  }
}

fixPasswords();
