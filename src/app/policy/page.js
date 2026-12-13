import Link from 'next/link'

export const metadata = {
  title: "นโยบายความเป็นส่วนตัวและข้อตกลงการใช้งาน | PetLet'scue",
  description: "ข้อกำหนด เงื่อนไขการใช้งาน และนโยบายคุ้มครองข้อมูลส่วนบุคคลของ PetLet'scue",
}

export default function PolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link
        href="/register"
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-200 hover:bg-white/10 px-4 py-2 rounded-full mb-5 transition"
      >
        ← กลับไปหน้าสมัครสมาชิก
      </Link>

      <div className="bg-white p-6 sm:p-10 rounded-[32px] shadow-xl border border-gray-100 text-gray-800 space-y-6">
        <div className="border-b border-gray-100 pb-5">
          <span className="bg-red-50 text-red-600 text-xs font-bold px-3.5 py-1.5 rounded-full">
            ข้อตกลงและนโยบาย
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-3">
            นโยบายความเป็นส่วนตัวและข้อตกลงการใช้งาน
          </h1>
          <p className="text-xs text-gray-500 mt-1.5">
            อัปเดตล่าสุด: พฤศจิกายน 2026 • แพลตฟอร์ม PetLet&apos;scue
          </p>
        </div>

        <div className="space-y-5 text-sm leading-relaxed text-gray-600">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">1. การเก็บรวบรวมและใช้ข้อมูลส่วนบุคคล</h2>
            <p>
              PetLet&apos;scue เก็บรวบรวมข้อมูลส่วนบุคคลของคุณ เช่น ชื่อ-นามสกุล, อีเมล, เบอร์โทรศัพท์, ที่อยู่, LINE ID และข้อมูลบัญชีธนาคาร (เฉพาะกรณีรับบริจาคหรือยืนยันตัวตน) เพื่อใช้ในการยืนยันตัวตน ติดต่อประสานงานการรับเลี้ยงสัตว์ และแจ้งเหตุช่วยเหลือสัตว์บาดเจ็บเท่านั้น
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">2. กฎกติกาการลงประกาศหาบ้านและการรับเลี้ยง</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>ห้ามใช้แพลตฟอร์มเพื่อการซื้อ-ขายสัตว์เลี้ยงเชิงพาณิชย์ หรือแสวงหาผลกำไรโดยมิชอบ</li>
              <li>ผู้ลงประกาศต้องให้ข้อมูลสุขภาพ นิสัย และรูปภาพของสัตว์ตามความเป็นจริง</li>
              <li>ผู้ขอรับเลี้ยงต้องมีความพร้อมในการดูแลเอาใจใส่ และยินยอมให้ผู้ลงประกาศติดตามความเป็นอยู่ของสัตว์ได้ตามสมควร</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">3. การแจ้งเหตุช่วยเหลือสัตว์และการร่วมบริจาค</h2>
            <p>
              ข้อมูลตำแหน่งและรายละเอียดการแจ้งเหตุสัตว์บาดเจ็บจะถูกเปิดเผยเฉพาะส่วนที่จำเป็นต่อการเข้าช่วยเหลือ ห้ามส่งข้อมูลเท็จหรือก่อกวนระบบ ส่วนการบริจาคสมทบทุนค่ารักษาพยาบาล ผู้ใช้งานควรตรวจสอบหลักฐานและรายละเอียดก่อนโอนเงินทุกครั้ง
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">4. การรักษาความปลอดภัยของข้อมูล</h2>
            <p>
              เราจะไม่นำข้อมูลส่วนบุคคลของคุณไปขายหรือเผยแพร่แก่บุคคลภายนอกโดยไม่ได้รับความยินยอม ยกเว้นการแสดงช่องทางติดต่อ (เช่น ชื่อผู้ลงประกาศ หรือ LINE ID) ให้แก่ผู้ที่ต้องการติดต่อรับเลี้ยงสัตว์บนแพลตฟอร์มตามที่คุณได้ระบุไว้ในโปรไฟล์
            </p>
          </section>
        </div>

        <div className="pt-4 border-t border-gray-100 flex justify-end">
          <Link
            href="/register"
            className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-6 py-3 rounded-full transition shadow-sm"
          >
            เข้าใจแล้ว กลับไปสมัครสมาชิก
          </Link>
        </div>
      </div>
    </div>
  )
}