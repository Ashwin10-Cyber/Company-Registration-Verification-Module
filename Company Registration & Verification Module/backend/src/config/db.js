const { Pool } = require('pg');
let pool;
async function initDb() {
  pool = new Pool({ connectionString: process.env.DATABASE_URL });
  await pool.query('SELECT 1');
}
function getPool() {
  if (!pool) throw new Error('DB not initialized');
  return pool;
}
module.exports = { initDb, getPool };
