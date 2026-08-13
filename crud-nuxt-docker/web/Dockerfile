# Dockerfile ของ web ใช้ "multi-stage build" = สร้าง 2 ขั้นตอน
# ขั้นที่ 1 ใช้สำหรับ build โปรเจกต์ (ใช้เครื่องมือเยอะ ไฟล์ใหญ่)
# ขั้นที่ 2 เอาแค่ผลลัพธ์ที่ build เสร็จแล้วมาไว้ใน image เล็ก ๆ สำหรับรันจริง

# ---------- ขั้นที่ 1: build ----------
FROM node:20-alpine AS build
WORKDIR /app

COPY package.json ./
RUN npm install --legacy-peer-deps
# ^ ติดตั้ง dependency ทั้งหมด (nuxt, vuetify, axios)
#   ใช้ --legacy-peer-deps เพราะ vuetify-nuxt-module ประกาศ peer dependency ซับซ้อน
#   ที่ทำให้ npm เวอร์ชันใหม่คำนวณ dependency tree พังบางครั้ง

COPY . .
# ^ ก็อปไฟล์โค้ดทั้งหมด (nuxt.config.ts, pages/, composables/) เข้าไป

RUN npm run build
# ^ สั่ง Nuxt "build" โปรเจกต์ ผลลัพธ์จะออกมาที่โฟลเดอร์ .output

# ---------- ขั้นที่ 2: run จริง ----------
FROM node:20-alpine
WORKDIR /app

COPY --from=build /app/.output ./.output
# ^ เอาเฉพาะผลลัพธ์จากขั้นที่ 1 มาใช้ (ไม่เอา node_modules/source code ดิบมาด้วย ทำให้ image เล็กลงมาก)

ENV HOST=0.0.0.0
ENV PORT=3000
# ^ บอกให้เซิร์ฟเวอร์รับการเชื่อมต่อจากภายนอก container ไม่ใช่แค่ในเครื่องตัวเอง

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
# ^ คำสั่งรันเว็บที่ build เสร็จแล้ว (ไม่ต้องมี Nuxt/npm ติดตั้งในขั้นนี้เลย เร็วและเบา)
