const bcrypt = require('bcryptjs');
const hash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';
const pws = ['password', 'admin', '123456', 'manager', 'viewer', 'engineer'];
async function check() {
  for (const p of pws) {
    if (await bcrypt.compare(p, hash)) {
      console.log('MATCH FOUND:', p);
      return;
    }
  }
  console.log('No match found');
}
check();
