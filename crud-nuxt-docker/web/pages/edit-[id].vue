<script setup lang="ts">
// ===================================================================
// edit-[id].vue = หน้าฟอร์มแก้ไขสินค้า
// ชื่อไฟล์มี [id] = Nuxt จะตั้งเส้นทางเป็น /edit-<รหัสสินค้า> ให้อัตโนมัติ
// เทียบเท่า edit.php + update.php เดิม (ดึงของเก่ามาโชว์ + บันทึกทับ) รวมในหน้าเดียว
// ===================================================================

const api = useApi()          // ฟังก์ชันเรียก API ที่รวมไว้
const route = useRoute()      // อ่านค่าจาก URL ปัจจุบัน (เทียบเท่า $_GET)
const router = useRouter()    // ใช้สั่งเปลี่ยนหน้าหลังบันทึกเสร็จ

const id = route.params.id    // รหัสสินค้าที่จะแก้ไข (มาจากชื่อไฟล์ [id])

const categories = ref<any[]>([])   // เก็บประเภทสินค้าไว้ทำ dropdown

// ตัวแปรฟอร์ม เริ่มต้นว่างไว้ก่อน แล้วดึงของเดิมมาเติมทีหลัง (ตอน onMounted)
const form = ref({
  category_id: null,
  product_name: '',
  price: null,
  stock: null,
  status: '',
  brand: '',
})

// โค้ดที่ทำงานทันทีที่เปิดหน้านี้: โหลดข้อมูลเดิมของสินค้า + รายการประเภททั้งหมด
onMounted(async () => {
  // ยิง 2 คำขอพร้อมกัน (เร็วกว่ายิงทีละอัน) แล้วรอทั้งคู่เสร็จ
  const [productRes, categoryRes] = await Promise.all([
    api.getProduct(id),      // ดึงข้อมูลสินค้าตัวนี้ (ของเดิม)
    api.getCategories(),     // ดึงประเภททั้งหมด (ใช้ทำ dropdown)
  ])

  form.value = productRes.data       // เอาข้อมูลเดิมมาเติมลงฟอร์ม ผู้ใช้จะเห็นค่าเก่าทันที
  categories.value = categoryRes.data // เก็บประเภทไว้ให้ dropdown เลือก
})

// ฟังก์ชันทำงานเมื่อกดปุ่ม "บันทึกการแก้ไข"
async function save() {
  await api.updateProduct(id, form.value)  // ส่งค่าที่แก้แล้วไปบันทึกทับของเดิม (PUT)
  router.push('/')                          // เสร็จแล้วกลับไปหน้าหลัก (เทียบเท่า header('location: index.php'))
}
</script>

<template>
  <v-container>
    <h1 class="text-h4 mb-4">แก้ไขสินค้า</h1>

    <v-card class="pa-4">
      <!-- dropdown เลือกประเภท: ค่าเดิมของสินค้าจะถูกเลือกไว้ให้อัตโนมัติ เพราะ form.category_id ถูกเติมค่าเดิมแล้ว -->
      <v-select
        v-model="form.category_id"
        :items="categories"
        item-title="category_name"
        item-value="category_id"
        label="ประเภทสินค้า"
        class="mb-2"
      />

      <!-- ช่องกรอกชื่อสินค้า (มีค่าเดิมโชว์อยู่แล้วจาก form.product_name) -->
      <v-text-field v-model="form.product_name" label="ชื่อสินค้า" class="mb-2" />

      <!-- ช่องกรอกราคา -->
      <v-text-field v-model.number="form.price" type="number" label="ราคา" class="mb-2" />

      <!-- ช่องกรอกจำนวนคงเหลือ -->
      <v-text-field v-model.number="form.stock" type="number" label="คงเหลือ" class="mb-2" />

      <!-- ช่องกรอกสถานะ -->
      <v-text-field v-model="form.status" label="สถานะ" class="mb-2" />

      <!-- ช่องกรอกยี่ห้อ -->
      <v-text-field v-model="form.brand" label="ยี่ห้อ" class="mb-4" />

      <!-- ปุ่มบันทึก: เรียกฟังก์ชัน save ตอนคลิก -->
      <v-btn color="primary" class="mr-2" @click="save">บันทึกการแก้ไข</v-btn>

      <!-- ปุ่มยกเลิก: กลับหน้าหลักโดยไม่บันทึกอะไร -->
      <v-btn variant="text" to="/">ยกเลิก</v-btn>
    </v-card>
  </v-container>
</template>
