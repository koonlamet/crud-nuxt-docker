// ===================================================================
// nuxt.config.ts = ไฟล์ตั้งค่าหลักของ Nuxt
// บอกว่าจะใช้ module อะไร (Vuetify) และตั้งค่าตัวแปรที่หน้าเว็บจะใช้ (ที่อยู่ API)
// ===================================================================

export default defineNuxtConfig({
  // เปิดใช้งาน Vuetify ผ่าน module สำเร็จรูป (จัดการปลั๊กอิน + CSS ให้อัตโนมัติ แทนการตั้งค่าเอง)
  modules: ['vuetify-nuxt-module'],

  // ปิด devtools ตอนใช้งานจริง (ไม่จำเป็นสำหรับผู้ใช้ทั่วไป)
  devtools: { enabled: false },

  // ตัวแปรฝั่ง "เบราว์เซอร์" (public) อ่านได้ — เก็บที่อยู่ของ API
  // ค่าเริ่มต้นคือ localhost:3001 แต่จะถูกแทนที่ด้วยค่าจาก docker-compose.yml (NUXT_PUBLIC_API_BASE)
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:3001',
    },
  },

  // ให้ Nuxt เปิดรับการเชื่อมต่อจากภายนอก container (ไม่ใช่แค่ localhost ภายในเครื่องเดียว)
  nitro: {
    host: '0.0.0.0',
  },

  compatibilityDate: '2024-08-01',
})
