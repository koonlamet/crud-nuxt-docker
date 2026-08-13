-- ===================================================================
-- init.sql = ไฟล์นี้จะถูกรันอัตโนมัติ "ครั้งแรก" ที่ container ฐานข้อมูลถูกสร้าง
-- ทำหน้าที่: สร้างตาราง + ใส่ข้อมูลตัวอย่าง (เหมือน neon_tech.sql เดิม แต่ตัดให้เหลือแค่ 2 ตาราง)
-- ===================================================================

-- สร้างตาราง "ประเภทสินค้า" (ตารางแม่)
CREATE TABLE product_category (
  category_id   INT AUTO_INCREMENT PRIMARY KEY,  -- รหัสประเภท (เพิ่มเลขให้อัตโนมัติ)
  category_name VARCHAR(150) NOT NULL             -- ชื่อประเภท
);

-- สร้างตาราง "สินค้า" (ตารางลูก เชื่อมกับตารางประเภทด้วย category_id)
CREATE TABLE product (
  product_id   INT AUTO_INCREMENT PRIMARY KEY,   -- รหัสสินค้า (เพิ่มเลขให้อัตโนมัติ)
  category_id  INT NOT NULL,                     -- รหัสประเภท (อ้างอิงไปตารางแม่)
  product_name VARCHAR(200) NOT NULL,             -- ชื่อสินค้า
  price        DECIMAL(10,2) NOT NULL,            -- ราคา
  stock        INT NOT NULL DEFAULT 0,            -- จำนวนคงเหลือ
  status       VARCHAR(50) DEFAULT 'Active',      -- สถานะ
  brand        VARCHAR(200),                      -- ยี่ห้อ

  -- กติกา Foreign Key: category_id ทุกแถวในตารางนี้ ต้องมีอยู่จริงในตาราง product_category
  -- (ถ้าตารางแม่ถูกลบแถวไหน ห้ามลบถ้ายังมีสินค้าอ้างอิงอยู่ = RESTRICT)
  FOREIGN KEY (category_id) REFERENCES product_category(category_id)
);

-- ใส่ข้อมูลตัวอย่างในตารางประเภท
INSERT INTO product_category (category_name) VALUES
  ('Gaming Gear'),
  ('Cooling Fan'),
  ('Liquid Cooling'),
  ('Monitor');

-- ใส่ข้อมูลตัวอย่างในตารางสินค้า
INSERT INTO product (category_id, product_name, price, stock, status, brand) VALUES
  (1, 'Logitech G102', 600.00, 50, 'Active', 'Logitech'),
  (3, 'DeepCool LE520', 2290.00, 20, 'Active', 'DeepCool'),
  (4, 'AOC 24G2', 4990.00, 15, 'Active', 'AOC'),
  (2, 'Cooler Master Sicklerflow120', 290.00, 100, 'Active', 'Cooler Master');
