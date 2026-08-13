// ===================================================================
// server.js = ไฟล์หลักของหลังบ้าน (API) รวมเส้นทาง CRUD ทั้งหมดไว้ที่นี่
// เทียบเท่า add.php + update.php + delete.php + index.php (ส่วน SELECT) รวมกัน
// ===================================================================

// ดึงเครื่องมือที่ต้องใช้
import express from 'express';   // ตัวสร้างเว็บเซิร์ฟเวอร์ + จัดการเส้นทาง (route)
import cors from 'cors';         // อนุญาตให้หน้าเว็บ (คนละพอร์ต) เรียก API นี้ได้
import pool from './db.js';      // ตัวเชื่อมต่อฐานข้อมูลที่เตรียมไว้

const app = express();           // สร้างแอปเซิร์ฟเวอร์

app.use(cors());                 // เปิดให้ web (port 3000) เรียก api (port 3001) ได้
app.use(express.json());         // ให้เซิร์ฟเวอร์อ่านข้อมูลแบบ JSON ที่ส่งมาจากฟอร์ม (แทนการอ่าน $_POST)

// ตัวช่วยดัก error ของ route แบบ async ทุกเส้นทาง
// เหตุผลที่ต้องมี: ถ้า SQL ผิดพลาด (เช่น ใส่รหัสประเภทที่ไม่มีจริง) แล้วไม่ดักไว้
// Node.js จะ "ทั้ง process ล่ม" กระทบผู้ใช้ทุกคนที่กำลังใช้ระบบอยู่ ไม่ใช่แค่คำขอนั้นพัง
// ฟังก์ชันนี้ห่อ route handler ไว้ ถ้า error ให้ตอบกลับเป็น JSON แทนที่จะปล่อยให้ process ตาย
function asyncHandler(handler) {
  return async (req, res) => {
    try {
      await handler(req, res); // ทำงานตามปกติ
    } catch (err) {
      console.error(err); // แสดง error ใน log ของ container (ครูดูตอน debug ได้)
      // ตอบกลับสถานะ 400 พร้อมข้อความสาเหตุ (เทียบเท่า die($conn->error) ฝั่ง PHP)
      res.status(400).json({ error: err.sqlMessage || err.message });
    }
  };
}

// -------------------------------------------------------------
// GET /api/categories = ดึง "ประเภทสินค้าทั้งหมด" (สำหรับทำ dropdown)
// -------------------------------------------------------------
app.get('/api/categories', asyncHandler(async (req, res) => {
  // สั่ง SQL: ขอทุกแถวจากตาราง product_category เรียงตามรหัส
  const [rows] = await pool.query('SELECT * FROM product_category ORDER BY category_id');
  // ส่งผลลัพธ์กลับเป็น JSON ให้หน้าบ้าน
  res.json(rows);
}));

// -------------------------------------------------------------
// GET /api/products = ดึง "สินค้าทั้งหมด" (เทียบเท่า SELECT * ใน index.php)
// -------------------------------------------------------------
app.get('/api/products', asyncHandler(async (req, res) => {
  // JOIN = ดึงข้อมูลจาก 2 ตารางมารวมกัน เอา "ชื่อประเภท" มาแสดงด้วย ไม่ใช่แค่รหัส
  const [rows] = await pool.query(`
    SELECT p.*, c.category_name
    FROM product p
    JOIN product_category c ON p.category_id = c.category_id
    ORDER BY p.product_id
  `);
  res.json(rows);
}));

// -------------------------------------------------------------
// GET /api/products/:id = ดึงสินค้า "ตัวเดียว" ตามรหัส (เทียบเท่า edit.php ส่วน SELECT)
// -------------------------------------------------------------
app.get('/api/products/:id', asyncHandler(async (req, res) => {
  // req.params.id = ค่าที่ส่งมาทาง URL (เทียบเท่า $_GET['id'])
  const [rows] = await pool.query('SELECT * FROM product WHERE product_id = ?', [req.params.id]);

  // ถ้าไม่เจอสินค้ารหัสนี้ ให้ตอบกลับสถานะ 404 (ไม่พบ)
  if (rows.length === 0) return res.status(404).json({ error: 'ไม่พบสินค้า' });

  res.json(rows[0]); // ส่งข้อมูลแถวแรก (มีแถวเดียวอยู่แล้วเพราะ id ไม่ซ้ำ)
}));

// -------------------------------------------------------------
// POST /api/products = เพิ่มสินค้าใหม่ (เทียบเท่า add.php)
// -------------------------------------------------------------
app.post('/api/products', asyncHandler(async (req, res) => {
  // req.body = ข้อมูลที่หน้าบ้านส่งมา (เทียบเท่า $_POST)
  const { category_id, product_name, price, stock, status, brand } = req.body;

  // เช็คก่อนว่าฟิลด์จำเป็นถูกส่งมาครบ (กันบันทึกครึ่ง ๆ กลาง ๆ)
  if (!category_id || !product_name) {
    return res.status(400).json({ error: 'กรุณาเลือกประเภทสินค้า และกรอกชื่อสินค้า' });
  }

  // ใช้ "?" แทนค่าแล้วส่งค่าแยกมาต่างหาก (ป้องกัน SQL Injection ต่างจากของเดิมที่แปะตัวแปรตรง ๆ)
  const [result] = await pool.query(
    'INSERT INTO product (category_id, product_name, price, stock, status, brand) VALUES (?, ?, ?, ?, ?, ?)',
    [category_id, product_name, price, stock, status, brand]
  );

  // ส่งกลับรหัสสินค้าที่เพิ่งสร้าง พร้อมสถานะ 201 (สร้างสำเร็จ)
  res.status(201).json({ product_id: result.insertId });
}));

// -------------------------------------------------------------
// PUT /api/products/:id = แก้ไขสินค้า (เทียบเท่า update.php)
// -------------------------------------------------------------
app.put('/api/products/:id', asyncHandler(async (req, res) => {
  const { category_id, product_name, price, stock, status, brand } = req.body;

  // WHERE product_id = ? สำคัญมาก ไม่งั้นจะแก้ทับทุกแถว (เหมือนกฎเดิมใน PHP)
  await pool.query(
    `UPDATE product
     SET category_id = ?, product_name = ?, price = ?, stock = ?, status = ?, brand = ?
     WHERE product_id = ?`,
    [category_id, product_name, price, stock, status, brand, req.params.id]
  );

  res.json({ message: 'แก้ไขสำเร็จ' });
}));

// -------------------------------------------------------------
// DELETE /api/products/:id = ลบสินค้า (เทียบเท่า delete.php)
// -------------------------------------------------------------
app.delete('/api/products/:id', asyncHandler(async (req, res) => {
  // ลบเฉพาะแถวที่รหัสตรงกัน (มี WHERE เสมอ)
  await pool.query('DELETE FROM product WHERE product_id = ?', [req.params.id]);
  res.json({ message: 'ลบสำเร็จ' });
}));

// -------------------------------------------------------------
// เปิดเซิร์ฟเวอร์ให้รอรับคำขอที่พอร์ต 3001
// -------------------------------------------------------------
app.listen(3001, () => {
  console.log('API พร้อมทำงานที่ http://localhost:3001');
});
