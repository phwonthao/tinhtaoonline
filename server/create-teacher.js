const readline = require('readline');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const db = require('./database');

function ask(rl, promptText) {
  return new Promise((resolve) => rl.question(promptText, resolve));
}

async function main() {
  const args = process.argv.slice(2);
  let username = (args[0] || '').trim();
  let password = args[1] || '';
  let role = (args[2] || '').trim().toLowerCase();
  let fullName = (args[3] || '').trim();

  let rl = null;
  if (!username || !password) {
    rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    if (!username) {
      username = (await ask(rl, 'Nhập tên đăng nhập (3-50 ký tự): ')).trim();
    }
    if (!password) {
      password = await ask(rl, 'Nhập mật khẩu (tối thiểu 6 ký tự): ');
    }
    if (!role) {
      role = ((await ask(rl, 'Chọn vai trò (admin / teacher) [mặc định: admin]: ')) || 'admin').trim().toLowerCase();
    }
    if (!fullName) {
      fullName = (await ask(rl, 'Nhập họ tên hiển thị [mặc định theo vai trò]: ')).trim();
    }
    rl.close();
  }

  if (!['admin', 'teacher'].includes(role)) role = 'teacher';
  if (!fullName) fullName = role === 'admin' ? 'Quản trị viên Hệ thống' : 'Giáo viên';

  if (!/^[a-zA-Z0-9._-]{3,50}$/.test(username)) {
    console.error('Lỗi: Tên đăng nhập chỉ gồm chữ cái không dấu, số, dấu chấm (.), gạch dưới (_), gạch nối (-), dài 3–50 ký tự.');
    process.exitCode = 1;
    await db.end();
    return;
  }

  if (!password || password.length < 6) {
    console.error('Lỗi: Mật khẩu phải có ít nhất 6 ký tự.');
    process.exitCode = 1;
    await db.end();
    return;
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    await db.query(
      `INSERT INTO teachers (username, password_hash, full_name, role, is_active)
       VALUES (?, ?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE
         password_hash = VALUES(password_hash),
         full_name = VALUES(full_name),
         role = VALUES(role),
         is_active = 1`,
      [username, hash, fullName, role]
    );
    console.log(`✅ Đã tạo/cập nhật tài khoản ${role.toUpperCase()} "${username}" (${fullName}) thành công.`);
  } catch (err) {
    console.error('❌ Không thể tạo tài khoản. Vui lòng kiểm tra kết nối MySQL và đã import database/schema.sql.');
    console.error('Chi tiết kỹ thuật:', err.message);
    process.exitCode = 1;
  } finally {
    await db.end();
  }
}

main();
