const bcrypt = require('bcryptjs');
const hash = '$2a$10$ko/7Dj0GP8.c7cUb2TelUe1hoZBdzOa0JFuQi7ShmmdCKa3lX2nVa';
async function check() {
  console.log('Match for password:', await bcrypt.compare('password', hash));
}
check();
