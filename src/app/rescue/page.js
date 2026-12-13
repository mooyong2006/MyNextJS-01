'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { submitRescueRequest } from '@/lib/petService'
import FormInput from '@/components/FormInput'
import LocationMap from '@/components/LocationMap'
import toast from 'react-hot-toast'

export default function RescueRequestPage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [files, setFiles] = useState([])
  const [debouncedLocation, setDebouncedLocation] = useState('')

  const [formData, setFormData] = useState({
    subject: '',
    category: 'ขอรับการสนับสนุนอาหาร/รักษาพยาบาลฉุกเฉิน',
    urgency: 'ด่วน',
    details: '',
    location_address: '',
    latitude: null,
    longitude: null,
    contact_name: '',
    contact_phone: '',
  })

  const [errors, setErrors] = useState({})

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) router.push('/login')
      else setUser(user)
    }
    checkUser()
  }, [router])

  // หน่วงเวลา 0.6 วินาทีหลังหยุดพิมพ์ ก่อนอัปเดตแผนที่เพื่อความลื่นไหล
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedLocation(formData.location_address)
    }, 600)
    return () => clearTimeout(timer)
  }, [formData.location_address])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      // หากผู้ใช้พิมพ์แก้ไขสถานที่เอง ให้ล้างพิกัด GPS เก่าเพื่อให้แผนที่ค้นหาตามข้อความใหม่
      ...(name === 'location_address' ? { latitude: null, longitude: null } : {}),
    }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleFileChange = (e) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files))
      if (errors.files) setErrors((prev) => ({ ...prev, files: '' }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) return

    let newErrors = {}
    if (!formData.subject.trim()) newErrors.subject = 'กรุณากรอกหัวข้อเรื่องที่ขอความช่วยเหลือ'
    if (!formData.category.trim()) newErrors.category = 'กรุณาเลือกประเภทความช่วยเหลือ'
    if (!formData.urgency.trim()) newErrors.urgency = 'กรุณาเลือกระดับความเร่งด่วน'
    if (!formData.details.trim()) newErrors.details = 'กรุณาระบุรายละเอียดคำขอความช่วยเหลือ'
    if (!formData.location_address.trim()) newErrors.location_address = 'กรุณากรอกสถานที่หรือพื้นที่ที่ต้องการความช่วยเหลือ'
    if (!formData.contact_name.trim()) newErrors.contact_name = 'กรุณากรอกชื่อผู้ติดต่อ'
    if (!formData.contact_phone.trim()) newErrors.contact_phone = 'กรุณากรอกเบอร์โทรศัพท์ติดต่อ'

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      toast.error('กรุณากรอกข้อมูลให้ครบถ้วนทุกช่อง')
      return
    }

    setLoading(true)
    try {
      await submitRescueRequest(formData, files, user.id)

      toast.success('ส่งคำขอความช่วยเหลือสำเร็จ! แอดมินจะรีบตรวจสอบโดยเร็ว')
      router.push('/dashboard')
    } catch (error) {
      toast.error('เกิดข้อผิดพลาด: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return <div className="text-center py-24 text-gray-500 dark:text-gray-400">กำลังตรวจสอบสิทธิ์...</div>
  }

  return (
    <div className="w-full px-4 sm:px-6 py-8">
      <div className="max-w-[1600px] mx-auto mb-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-200/60 dark:hover:bg-neutral-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md px-4 py-2 rounded-full transition border border-gray-200 dark:border-white/10 shadow-sm"
        >
          ← กลับไปหน้า Dashboard
        </Link>
      </div>

      <div className="max-w-3xl mx-auto bg-white dark:bg-zinc-900 p-6 sm:p-10 rounded-[32px] shadow-xl border border-gray-100 dark:border-white/10 transition-colors duration-300">
        <div className="text-center mb-6">
          <span className="inline-block bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-bold px-4 py-1.5 rounded-full mb-3">
            🤝 ขอรับความช่วยเหลือ
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            ยื่นเรื่องขอความช่วยเหลือ
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            กรอกรายละเอียดความช่วยเหลือด้านเคสสัตว์ อาหาร หรือการรักษาพยาบาล เพื่อให้ทีมงานประสานงานต่อ
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <FormInput
            label="หัวข้อเรื่อง *"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            placeholder="เช่น ขอรับเคสช่วยเหลือสุนัขจรจัดป่วยหนักในพื้นที่..."
            error={errors.subject}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="ประเภทความช่วยเหลือ *"
              name="category"
              value={formData.category}
              onChange={handleChange}
              options={[
                'ขอรับการสนับสนุนอาหาร/รักษาพยาบาลฉุกเฉิน',
                'เคสพักพิงชั่วคราว',
                'อื่นๆ',
              ]}
              error={errors.category}
            />
            <FormInput
              label="ระดับความเร่งด่วน *"
              name="urgency"
              value={formData.urgency}
              onChange={handleChange}
              options={['ด่วน', 'ปานกลาง', 'ทั่วไป']}
              error={errors.urgency}
            />
          </div>

          <FormInput
            label="รายละเอียดคำขอความช่วยเหลือ *"
            name="details"
            rows={3}
            value={formData.details}
            onChange={handleChange}
            placeholder="อธิบายรายละเอียดปัญหา จำนวนสัตว์ อาการ หรือสิ่งที่ต้องการความช่วยเหลือ..."
            error={errors.details}
          />

          <div className="space-y-2">
            <FormInput
              label="สถานที่ / พื้นที่ที่ต้องการความช่วยเหลือ *"
              name="location_address"
              value={formData.location_address}
              onChange={handleChange}
              placeholder="เช่น ซอยรามคำแหง 39 เขตวังทองหลาง กรุงเทพฯ"
              error={errors.location_address}
            />

            {/* แผนที่ Google Maps + ปุ่มดึงพิกัด GPS ปัจจุบัน */}
            <LocationMap
              location={debouncedLocation}
              latitude={formData.latitude}
              longitude={formData.longitude}
              height="h-56"
              onSelectGPS={(lat, lng) => {
                setFormData((prev) => ({
                  ...prev,
                  latitude: lat,
                  longitude: lng,
                  location_address: prev.location_address.trim() || `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
                }))
                if (errors.location_address) {
                  setErrors((prev) => ({ ...prev, location_address: '' }))
                }
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="ชื่อผู้ติดต่อ *"
              name="contact_name"
              value={formData.contact_name}
              onChange={handleChange}
              placeholder="เช่น คุณสมชาย ใจดี"
              error={errors.contact_name}
            />
            <FormInput
              label="เบอร์โทรศัพท์ติดต่อ *"
              name="contact_phone"
              type="tel"
              value={formData.contact_phone}
              onChange={(e) => {
                const numericValue = e.target.value.replace(/\D/g, '')
                setFormData((prev) => ({ ...prev, contact_phone: numericValue }))
                if (errors.contact_phone) setErrors((prev) => ({ ...prev, contact_phone: '' }))
              }}
              maxLength={15}
              placeholder="0812345678"
              error={errors.contact_phone}
            />
          </div>

          <div>
            <FormInput
              label="รูปภาพประกอบ / หลักฐาน (เลือกได้หลายรูป)"
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              error={errors.files}
            />
            {files.length > 0 && (
              <p className="text-xs text-green-600 dark:text-green-400 mt-1.5 ml-1">เลือกไฟล์แล้ว {files.length} รูป</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-3.5 rounded-full font-semibold transition shadow-sm disabled:opacity-50 mt-2 cursor-pointer"
          >
            {loading ? 'กำลังส่งคำขอ...' : 'ส่งคำขอความช่วยเหลือ'}
          </button>
        </form>
      </div>
    </div>
  )
}