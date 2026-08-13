<script setup lang="ts">
// ===================================================================
// index.vue = หน้าหลัก แสดงสินค้าทั้งหมด + ฟอร์มเพิ่มสินค้าใหม่
// เทียบเท่า index.php เดิม (ส่วน SELECT + ฟอร์ม add)
// ===================================================================

// ดึงฟังก์ชันเรียก API ที่รวมไว้ใน composables/useApi.ts
const api = useApi()

// ตัวแปรเก็บ "รายการสินค้าทั้งหมด" ที่ดึงมาจาก API (เริ่มต้นเป็น array ว่าง)
const products = ref<any[]>([])

// ตัวแปรเก็บ "รายการประเภทสินค้า" สำหรับทำ dropdown ในฟอร์ม
const categories = ref<any[]>([])

// ตัวแปรเก็บค่าที่ผู้ใช้กำลังกรอกในฟอร์มเพิ่มสินค้า (เทียบเท่าช่อง input ในฟอร์ม PHP เดิม)
const form = ref({
  category_id: null,   // ประเภทที่เลือกจาก dropdown
  product_name: '',    // ชื่อสินค้า
  price: null,          // ราคา
  stock: null,           // จำนวนคงเหลือ
  status: 'Active',      // สถานะ (ตั้งค่าเริ่มต้นให้เลย)
  brand: '',              // ยี่ห้อ
})

// หัวตาราง สำหรับ v-data-table ของ Vuetify (key ต้องตรงกับชื่อ field ที่ได้จาก API)
const headers = [
  { title: 'รหัส', key: 'product_id' },
  { title: 'ประเภท', key: 'category_name' },
  { title: 'ชื่อสินค้า', key: 'product_name' },
  { title: 'ราคา', key: 'price' },
  { title: 'คงเหลือ', key: 'stock' },
  { title: 'สถานะ', key: 'status' },
  { title: 'ยี่ห้อ', key: 'brand' },
  { title: 'จัดการ', key: 'actions', sortable: false }, // คอลัมน์นี้ไม่ต้องกดเรียงลำดับได้
]

// ฟังก์ชันดึงสินค้าทั้งหมดมาใส่ตัวแปร products (ใช้ตอนเปิดหน้า และหลังเพิ่ม/ลบสำเร็จ)
async function loadProducts() {
  const res = await api.getProducts()   // ยิง GET /api/products แล้วรอผลลัพธ์
  products.value = res.data              // เอาข้อมูล (array) มาเก็บไว้แสดงในตาราง
}

// ฟังก์ชันดึงประเภทสินค้าทั้งหมด มาใส่ dropdown
async function loadCategories() {
  const res = await api.getCategories() // ยิง GET /api/categories
  categories.value = res.data            // เก็บผลลัพธ์ไว้ใช้ทำ v-select
}

// ฟังก์ชันทำงานเมื่อกดปุ่ม "เพิ่มสินค้า"
async function addProduct() {
  await api.addProduct(form.value)   // ส่งข้อมูลในฟอร์มไปบันทึก (POST) รอจนบันทึกเสร็จ

  // เคลียร์ฟอร์มกลับเป็นค่าว่าง หลังบันทึกสำเร็จ (ผู้ใช้จะได้กรอกสินค้าถัดไปได้เลย)
  form.value = { category_id: null, product_name: '', price: null, stock: null, status: 'Active', brand: '' }

  await loadProducts()   // โหลดตารางใหม่ ให้เห็นแถวที่เพิ่งเพิ่มทันที
}

// ฟังก์ชันทำงานเมื่อกดปุ่ม "ลบ" ที่แถวใดแถวหนึ่ง
async function removeProduct(id: number) {
  // ถามยืนยันก่อนลบเสมอ (เหมือนของเดิมที่ใช้ confirm() ในปุ่มลบ)
  if (!confirm('ต้องการลบสินค้านี้ใช่หรือไม่?')) return

  await api.deleteProduct(id)   // ยิง DELETE /api/products/:id
  await loadProducts()           // โหลดตารางใหม่ ให้แถวที่ลบหายไปทันที
}

// onMounted = โค้ดที่ทำงาน "ทันทีที่หน้าเว็บถูกเปิด" (โหลดข้อมูลตั้งต้นทั้งหมด)
onMounted(async () => {
  await loadCategories()  // โหลดประเภทก่อน (ฟอร์มต้องใช้)
  await loadProducts()     // แล้วค่อยโหลดสินค้า
})
</script>

<template>
  <v-container>
    <!-- หัวข้อหน้า -->
    <h1 class="text-h4 mb-4">ระบบจัดการสินค้า</h1>

    <!-- การ์ดฟอร์มเพิ่มสินค้าใหม่ -->
    <v-card class="mb-6 pa-4">
      <v-card-title>เพิ่มสินค้าใหม่</v-card-title>

      <v-row>
        <!-- dropdown เลือกประเภทสินค้า ดึงตัวเลือกมาจาก categories -->
        <v-col cols="12" sm="6" md="3">
          <v-select
            v-model="form.category_id"
            :items="categories"
            item-title="category_name"
            item-value="category_id"
            label="ประเภทสินค้า"
          />
        </v-col>

        <!-- ช่องกรอกชื่อสินค้า -->
        <v-col cols="12" sm="6" md="3">
          <v-text-field v-model="form.product_name" label="ชื่อสินค้า" />
        </v-col>

        <!-- ช่องกรอกราคา (type number จำกัดให้พิมพ์ได้แต่ตัวเลข) -->
        <v-col cols="6" sm="3" md="2">
          <v-text-field v-model.number="form.price" type="number" label="ราคา" />
        </v-col>

        <!-- ช่องกรอกจำนวนคงเหลือ -->
        <v-col cols="6" sm="3" md="2">
          <v-text-field v-model.number="form.stock" type="number" label="คงเหลือ" />
        </v-col>

        <!-- ช่องกรอกยี่ห้อ -->
        <v-col cols="12" sm="6" md="2">
          <v-text-field v-model="form.brand" label="ยี่ห้อ" />
        </v-col>
      </v-row>

      <!-- ปุ่มกดเพิ่มสินค้า เรียกฟังก์ชัน addProduct ตอนคลิก -->
      <v-btn color="primary" @click="addProduct">+ เพิ่มสินค้า</v-btn>
    </v-card>

    <!-- ตารางแสดงสินค้าทั้งหมด (Vuetify data table จัดหน้าตาให้อัตโนมัติ) -->
    <v-data-table :headers="headers" :items="products" item-value="product_id">
      <!-- กำหนดหน้าตาคอลัมน์ "จัดการ" เอง ให้มีปุ่มแก้ไข/ลบ -->
      <template #item.actions="{ item }">
        <!-- ปุ่มแก้ไข: พาไปหน้า edit-[รหัสสินค้า] -->
        <v-btn size="small" color="warning" class="mr-2" :to="`/edit-${item.product_id}`">แก้ไข</v-btn>
        <!-- ปุ่มลบ: เรียกฟังก์ชัน removeProduct พร้อมส่งรหัสสินค้าแถวนี้ -->
        <v-btn size="small" color="error" @click="removeProduct(item.product_id)">ลบ</v-btn>
      </template>
    </v-data-table>
  </v-container>
</template>
