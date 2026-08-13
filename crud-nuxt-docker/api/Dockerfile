# Dockerfile = สูตรสร้าง "image" ของ service api
# บอก Docker ว่าต้องเตรียมอะไรบ้างก่อนรัน server.js

FROM node:20-alpine
# ^ ใช้ Node.js เวอร์ชัน 20 แบบ alpine (ไฟล์เล็ก เบา) เป็นฐาน

WORKDIR /app
# ^ ตั้งโฟลเดอร์ทำงานภายใน container เป็น /app

COPY package.json ./
# ^ ก็อปไฟล์รายชื่อ dependency เข้าไปก่อน (เพื่อให้ Docker cache ขั้นตอน install ได้ ถ้าโค้ดเปลี่ยนแต่ package.json ไม่เปลี่ยน)

RUN npm install
# ^ ติดตั้ง dependency ทั้งหมด (express, mysql2, cors)

COPY . .
# ^ ก็อปไฟล์ที่เหลือทั้งหมด (db.js, server.js) เข้าไปใน container

EXPOSE 3001
# ^ บอกว่า container นี้เปิดใช้งานที่พอร์ต 3001

CMD ["npm", "start"]
# ^ คำสั่งที่จะรันเมื่อ container เริ่มทำงาน
