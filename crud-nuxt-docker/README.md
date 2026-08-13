# ระบบจัดการสินค้า (Node.js + Nuxt + Vuetify + Docker)

เว็บไซต์ CRUD (เพิ่ม/ดู/แก้/ลบ สินค้า) เวอร์ชันต่อยอดจากที่เรียน PHP มา
ใช้เทคโนโลยีสมัยใหม่: **Node.js, Nuxt 3, Vuetify 3, RESTful API, axios, MySQL**
รันทุกอย่างอยู่ใน **Docker** — ไม่ต้องติดตั้ง Node หรือ MySQL ในเครื่องเลย

> 📖 อยากรู้ว่าโค้ดแต่ละไฟล์ทำงานยังไง อ่าน [`lesson.html`](./lesson.html) (เปิดด้วยเบราว์เซอร์)
> 📋 อยากรู้ภาพรวมสถาปัตยกรรมและแผนการสร้าง อ่าน [`implementation-plan.md`](./implementation-plan.md)

---

## สิ่งที่ต้องมีก่อนเริ่ม

ติดตั้ง **[Docker Desktop](https://www.docker.com/products/docker-desktop/)** แล้วเปิดโปรแกรมทิ้งไว้ (เห็นไอคอนวาฬที่มุมจอ)

ไม่ต้องติดตั้ง Node.js / MySQL / npm เพิ่มเอง — Docker จัดการให้หมด

---

## วิธีรัน (3 ขั้นตอน)

### 1) ตั้งค่าฐานข้อมูลของตัวเอง

ก็อปไฟล์ `.env.example` เป็น `.env`:

```bash
cp .env.example .env
```

เปิดไฟล์ `.env` แก้บรรทัด `MYSQL_DATABASE=shop` เป็นชื่อเว็บของตัวเอง (ภาษาอังกฤษ ไม่เว้นวรรค)

### 2) สั่งรันทั้งระบบ

```bash
docker compose up -d
```

ครั้งแรกจะช้าหน่อย (ดาวน์โหลด + build ประมาณ 2-5 นาที) ครั้งถัดไปจะเร็วมาก

### 3) เปิดใช้งาน

| ส่วน | ที่อยู่ | ใช้ทำอะไร |
|------|---------|-----------|
| 🖼️ เว็บไซต์ | http://localhost:3000 | หน้าเว็บที่ผู้ใช้เห็น |
| ⚙️ API | http://localhost:3001/api/products | ข้อมูลดิบแบบ JSON (ไว้เช็คตอน debug) |
| 🗄️ phpMyAdmin | http://localhost:8080 | ดู/แก้ฐานข้อมูลโดยตรง (user: `root`, password: ตามที่ตั้งใน `.env`) |

---

## คำสั่งที่ใช้บ่อย

```bash
# ดูว่า service ไหนกำลังรันอยู่บ้าง
docker compose ps

# ดู log ของ service ใดก็ได้ (ไว้ debug เวลามีปัญหา)
docker compose logs api
docker compose logs web

# หยุดทั้งระบบ (ข้อมูลในฐานข้อมูลยังอยู่ ไม่หาย)
docker compose down

# แก้โค้ดแล้ว ต้อง build ใหม่ค่อยรัน (เฉพาะ service ที่แก้)
docker compose up -d --build api
docker compose up -d --build web

# ล้างข้อมูลทั้งหมด เริ่มนับหนึ่งใหม่ (ระวัง! ข้อมูลหายถาวร)
docker compose down -v
```

---

## โครงสร้างโปรเจกต์

```
crud-nuxt-docker/
├── README.md                  # ไฟล์นี้
├── implementation-plan.md     # แผนการสร้างระบบ (สถาปัตยกรรม, เหตุผลการเลือกเทคโนโลยี)
├── lesson.html                # คู่มือสอนอ่านโค้ดทีละไฟล์ (เปิดด้วยเบราว์เซอร์)
├── docker-compose.yml         # ตัวสั่งรันทุก service พร้อมกัน
├── .env.example                # ตัวอย่างค่าตั้งต้น (ก็อปเป็น .env แล้วแก้เอา)
│
├── db/
│   └── init.sql               # สร้างตาราง + ข้อมูลตัวอย่าง (รันอัตโนมัติครั้งแรก)
│
├── api/                        # หลังบ้าน (Node.js + Express)
│   ├── db.js                   # เชื่อมต่อฐานข้อมูล
│   └── server.js               # เส้นทาง API ทั้งหมด (CRUD)
│
└── web/                        # หน้าบ้าน (Nuxt 3 + Vuetify)
    ├── composables/useApi.ts   # รวมคำสั่งเรียก API
    └── pages/
        ├── index.vue           # หน้ารายการ + เพิ่มสินค้า
        └── edit-[id].vue       # หน้าแก้ไขสินค้า
```

---

## ปัญหาที่เจอบ่อย

| อาการ | สาเหตุที่เป็นไปได้ | วิธีแก้ |
|-------|---------------------|---------|
| เปิด `localhost:3000` ไม่ขึ้น | ยังไม่ได้รัน `docker compose up -d` หรือ build ยังไม่เสร็จ | รอสักครู่แล้วรีเฟรช หรือเช็ค `docker compose ps` |
| เพิ่ม/แก้สินค้าไม่ได้ | ฐานข้อมูลยังไม่มีตาราง `product_category` (ต้องมีอย่างน้อย 1 ประเภทก่อน) | เข้า phpMyAdmin เช็คว่ามีข้อมูลในตาราง `product_category` |
| แก้โค้ดแล้วเว็บไม่เปลี่ยน | ลืม build ใหม่ (โค้ดถูก build เป็นไฟล์ตายตัวไว้ใน image) | รัน `docker compose up -d --build web` (หรือ `api`) |
| พอร์ตชนกับโปรแกรมอื่น | มีโปรแกรมอื่นใช้พอร์ต 3000/3001/3306/8080 อยู่แล้ว | แก้เลขพอร์ตฝั่งซ้ายใน `docker-compose.yml` เช่น `"3050:3000"` |
