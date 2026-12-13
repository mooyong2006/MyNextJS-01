'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { submitDonation } from '@/lib/petService'
import FormInput from '@/components/FormInput'
import toast from 'react-hot-toast'

export default function DonatePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [slipFile, setSlipFile] = useState(null)
  const [formData, setFormData] = useState({
    donor_name: '',
    amount: '',
    message: '',
  })

  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSlipFile(e.target.files[0])
      if (errors.slip) setErrors((prev) => ({ ...prev, slip: '' }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    let newErrors = {}
    if (!formData.amount || isNaN(formData.amount) || Number(formData.amount) <= 0) {
      newErrors.amount = 'กรุณากรอกจำนวนเงินให้ถูกต้อง'
    }
    if (!slipFile) {
      newErrors.slip = 'กรุณาอัปโหลดสลิปหลักฐานการโอนเงิน'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      toast.error('กรุณากรอกข้อมูลและแนบสลิปให้ครบถ้วน')
      return
    }

    setLoading(true)
    try {
      // เรียกใช้คำสั่งจาก petService บรรทัดเดียว
      await submitDonation(formData, slipFile)

      toast.success('ขอบคุณสำหรับน้ำใจและการร่วมสมทบทุนครับ!')
      setFormData({ donor_name: '', amount: '', message: '' })
      setSlipFile(null)
      router.push('/dashboard')
    } catch (err) {
      toast.error('เกิดข้อผิดพลาด: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900">ร่วมบริจาคสมทบทุน</h1>
        <p className="text-gray-500 mt-1">ทุกยอดบริจาคช่วยต่อชีวิตให้น้องๆ ที่บาดเจ็บและรอคอยบ้าน</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ฝั่งซ้าย: QR Code ของตนเอง */}
        <div className="bg-gray-50 p-8 rounded-[32px] border border-gray-100 flex flex-col justify-center items-center text-center">
          <div className="bg-white p-5 rounded-3xl shadow-sm mb-5 border border-gray-100">
            <img
              src="/my-qr.jpg"
              alt="QR Code บริจาค"
              className="w-44 h-44 object-contain rounded-xl"
            />
          </div>
          <h3 className="font-bold text-lg text-gray-900">บัญชีมูลนิธิเพื่อสัตว์จรจัด (PetLet&apos;scue)</h3>
          <p className="text-gray-500 text-sm mt-1">ธนาคารกสิกรไทย (KBank)</p>
          <p className="text-2xl font-bold text-red-600 my-2 tracking-wider">123-4-56789-0</p>
          <p className="text-xs text-gray-400">สแกน QR Code แล้วแนบสลิปทางด้านขวา</p>
        </div>

        {/* ฝั่งขวา: ฟอร์มแจ้งโอน */}
        <div className="bg-white p-8 rounded-[32px] shadow-xl border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-5">แจ้งหลักฐานการโอนเงิน</h2>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <FormInput
              label="ชื่อผู้บริจาค (ไม่ระบุได้)"
              name="donor_name"
              value={formData.donor_name}
              onChange={handleChange}
              placeholder="เช่น คุณสมหญิง ใจดี"
            />

            <FormInput
              label="จำนวนเงิน (บาท) *"
              name="amount"
              type="number"
              value={formData.amount}
              onChange={handleChange}
              placeholder="เช่น 100, 500"
              error={errors.amount}
            />

            <div>
              <FormInput
                label="อัปโหลดสลิปโอนเงิน *"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                error={errors.slip}
              />
              {slipFile && (
                <p className="text-xs text-green-600 mt-1.5 ml-1">เลือกไฟล์แล้ว: {slipFile.name}</p>
              )}
            </div>

            <FormInput
              label="ข้อความให้กำลังใจน้องๆ"
              name="message"
              rows={2}
              value={formData.message}
              onChange={handleChange}
              placeholder="ขอให้น้องๆ หายไวๆ และได้บ้านที่อบอุ่นนะ"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 text-white py-3.5 rounded-full font-semibold transition shadow-sm disabled:opacity-50"
            >
              {loading ? 'กำลังส่งข้อมูล...' : 'ยืนยันการแจ้งบริจาค'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}