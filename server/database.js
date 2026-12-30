const mysql = require('mysql2/promise');
require('dotenv').config();

function buildPoolConfig() {
  const useSsl = ['true', '1', 'yes', 'required'].includes(
    String(process.env.DB_SSL || '').trim().toLowerCase()
  );
  const rejectUnauthorized = String(process.env.DB_SSL_REJECT_UNAUTHORIZED || 'false').toLowerCase() === 'true';
  const sslOption = useSsl ? { rejectUnauthorized } : undefined;

  const connUrl = (process.env.DATABASE_URL || process.env.MYSQL_URL || '').trim();
  if (connUrl) {
    try {
      const parsed = new URL(connUrl);
      const isCloudHost = !['localhost', '127.0.0.1'].includes(parsed.hostname);
      return {
        host: parsed.hostname,
        port: Number(parsed.port) || 3306,
        user: decodeURIComponent(parsed.username),
        password: decodeURIComponent(parsed.password),
        database: parsed.pathname.replace(/^\//, '') || 'tinhtaoonline',
        waitForConnections: true,
        connectionLimit: 10,
        charset: 'utf8mb4',
        ssl: sslOption || (isCloudHost ? { rejectUnauthorized: false } : undefined)
      };
    } catch (err) {
      console.warn('⚠️ DATABASE_URL không hợp lệ, chuyển sang dùng biến DB_HOST/DB_USER...', err.message);
    }
  }

  return {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'tinhtaoonline',
    waitForConnections: true,
    connectionLimit: 10,
    charset: 'utf8mb4',
    ...(sslOption ? { ssl: sslOption } : {})
  };
}

const pool = mysql.createPool(buildPoolConfig());

module.exports = pool;
