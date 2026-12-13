import Image from "next/image";

export default function About() {
  return (
    <>
      <section id="about" className="max-w-6xl mx-auto px-6 py-16">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
      <img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=80" alt="Team working together" className="w-full h-64 md:h-80 object-cover rounded-xl"/>
      <div>
        <h2 className="text-3xl font-bold mb-5">About Us</h2>
        <p className="text-gray-600 mb-4">BrightSpace เป็นเว็บไซต์ตัวอย่างสำหรับฝึกสร้างหน้าเว็บด้วย Tailwind CSS โดยไม่ต้องเขียนไฟล์ CSS แยก</p>
        <p className="text-gray-600">เราใช้ Flexbox, Grid, Spacing, Colors และ Typography ที่เรียนมา เพื่อประกอบเป็นเว็บไซต์ที่ใช้งานได้ทั้งบนมือถือและคอมพิวเตอร์</p>
      </div>
    </div>
  </section>
    </>
  );
}
