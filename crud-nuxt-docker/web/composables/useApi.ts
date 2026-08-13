// ===================================================================
// useApi.ts = รวมคำสั่งเรียก API ไว้ที่เดียว (composable)
// หน้าอื่น ๆ import ไปใช้ได้เลย ไม่ต้องเขียน axios ซ้ำทุกหน้า
// เทียบเท่ากับการ include 'db.php' ของเดิม แต่ฝั่งนี้คือ "ยืมฟังก์ชันเรียก API"
// ===================================================================

import axios from 'axios'

export function useApi() {
  // อ่านค่า "ที่อยู่ API" จากการตั้งค่าของ Nuxt (มาจาก runtimeConfig.public.apiBase)
  const config = useRuntimeConfig()

  // สร้าง instance ของ axios โดยผูกที่อยู่ฐาน (baseURL) ไว้ล่วงหน้า
  // ทำให้เวลาเรียกใช้ ไม่ต้องพิมพ์ http://localhost:3001 ซ้ำทุกครั้ง
  const api = axios.create({ baseURL: config.public.apiBase })

  return {
    // ดึงสินค้าทั้งหมด (GET) — เทียบเท่า SELECT * FROM product เดิม
    getProducts: () => api.get('/api/products'),

    // ดึงสินค้าทีละตัวตามรหัส (GET) — เทียบเท่า SELECT ... WHERE id = ...
    getProduct: (id: string | number) => api.get(`/api/products/${id}`),

    // ดึงประเภทสินค้าทั้งหมด (ใช้ทำ dropdown)
    getCategories: () => api.get('/api/categories'),

    // เพิ่มสินค้าใหม่ (POST) — เทียบเท่า INSERT เดิม
    addProduct: (data: object) => api.post('/api/products', data),

    // แก้ไขสินค้า (PUT) — เทียบเท่า UPDATE เดิม
    updateProduct: (id: string | number, data: object) => api.put(`/api/products/${id}`, data),

    // ลบสินค้า (DELETE) — เทียบเท่า DELETE เดิม
    deleteProduct: (id: string | number) => api.delete(`/api/products/${id}`),
  }
}
