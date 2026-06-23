const db = require('./db.js');

async function fixPasswords() {
  try {
    const originalHash = '$2a$10$ko/7Dj0GP8.c7cUb2TelUe1hoZBdzOa0JFuQi7ShmmdCKa3lX2nVa'; // Correct hash for 'password'
    await db.execute('UPDATE users SET password_hash = ?', [originalHash]);
    console.log('Restored all passwords to their original valid hash.');
  } catch (error) {
    console.error('Error restoring passwords:', error);
  } finally {
    process.exit();
  }
}

fixPasswords();
