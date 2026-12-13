'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { THAI_PROVINCES } from '@/lib/provinces'
import { createAnimalPost } from '@/lib/petService'
import FormInput from '@/components/FormInput'
import LocationMap from '@/components/LocationMap'
import toast from 'react-hot-toast'

export default function CreateAnimalPage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [files, setFiles] = useState([])

  const [formData, setFormData] = useState({
    name: '',
    species: 'สุนัข',
    breed: '',
    gender: 'ผู้',
    age_group: 'เด็ก',
    color: '',
    province: 'กรุงเทพมหานคร',
    latitude: null,
    longitude: null,
    personality: '',
    medical_notes: '',
    is_vaccinated: false,
    is_neutered: false,
    status: 'available',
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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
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
    if (!formData.name.trim()) newErrors.name = 'กรุณากรอกชื่อน้อง'
    if (!formData.species.trim()) newErrors.species = 'กรุณาเลือกชนิดสัตว์'
    if (!formData.breed.trim()) newErrors.breed = 'กรุณากรอกสายพันธุ์'
    if (!formData.gender.trim()) newErrors.gender = 'กรุณาเลือกเพศ'
    if (!formData.age_group.trim()) newErrors.age_group = 'กรุณาเลือกช่วงอายุ'
    if (!formData.color.trim()) newErrors.color = 'กรุณากรอกสีหรือลักษณะเด่น'
    if (!formData.province.trim()) newErrors.province = 'กรุณาเลือกจังหวัด'
    if (!formData.personality.trim()) newErrors.personality = 'กรุณากรอกนิสัยใจคอ'
    if (!formData.medical_notes.trim()) newErrors.medical_notes = 'กรุณากรอกข้อมูลสุขภาพหรือโรคประจำตัว'
    if (files.length === 0) newErrors.files = 'กรุณาอัปโหลดรูปภาพประกอบอย่างน้อย 1 รูป'

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      toast.error('กรุณากรอกข้อมูลให้ครบทุกช่อง')
      return
    }

    setLoading(true)
    try {
      await createAnimalPost(formData, files, user.id)

      toast.success('เพิ่มข้อมูลน้องสัตว์หาบ้านสำเร็จ!')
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
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">ลงประกาศหาบ้านให้สัตว์</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          กรอกรายละเอียดและอัปโหลดรูปภาพที่ชัดเจนเพื่อให้ผู้ใจดีติดต่อรับเลี้ยง
        </p>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="ชื่อน้อง *"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="เช่น ถุงเงิน, ส้มจี๊ด"
              error={errors.name}
            />
            <FormInput
              label="ชนิดสัตว์ *"
              name="species"
              value={formData.species}
              onChange={handleChange}
              options={['สุนัข', 'แมว', 'อื่นๆ']}
              error={errors.species}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormInput
              label="สายพันธุ์ *"
              name="breed"
              value={formData.breed}
              onChange={handleChange}
              placeholder="เช่น ไทยหลังอาน, พันธุ์ทาง"
              error={errors.breed}
            />
            <FormInput
              label="เพศ *"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              options={['ผู้', 'เมีย', 'ไม่ทราบ']}
              error={errors.gender}
            />
            <FormInput
              label="ช่วงอายุ *"
              name="age_group"
              value={formData.age_group}
              onChange={handleChange}
              options={[
                { value: 'เด็ก', label: 'เด็ก (ไม่เกิน 1 ปี)' },
                { value: 'โตเต็มวัย', label: 'โตเต็มวัย (1-7 ปี)' },
                { value: 'สูงวัย', label: 'สูงวัย (7 ปีขึ้นไป)' },
              ]}
              error={errors.age_group}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="สี / ลักษณะเด่น *"
              name="color"
              value={formData.color}
              onChange={handleChange}
              placeholder="เช่น สีน้ำตาล, ลายสลิดส้ม"
              error={errors.color}
            />
            <FormInput
              label="จังหวัดที่อยู่ปัจจุบัน *"
              name="province"
              value={formData.province}
              onChange={(e) => {
                handleChange(e)
                // รีเซ็ตพิกัด GPS เดิมหากผู้ใช้เปลี่ยนจังหวัดใหม่
                setFormData((prev) => ({ ...prev, latitude: null, longitude: null }))
              }}
              options={THAI_PROVINCES}
              error={errors.province}
            />
          </div>

          {/* ส่วนแผนที่ Google Maps + ปุ่มดึงพิกัด GPS ชัดเจน */}
          <div className="pt-1">
            <LocationMap
              location={formData.province}
              latitude={formData.latitude}
              longitude={formData.longitude}
              height="h-48"
              onSelectGPS={(lat, lng) =>
                setFormData((prev) => ({ ...prev, latitude: lat, longitude: lng }))
              }
            />
          </div>

          <div className="flex flex-wrap gap-6 py-2 px-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="is_vaccinated"
                checked={formData.is_vaccinated}
                onChange={handleChange}
                className="w-4 h-4 accent-red-600 rounded"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">ฉีดวัคซีนแล้ว</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="is_neutered"
                checked={formData.is_neutered}
                onChange={handleChange}
                className="w-4 h-4 accent-red-600 rounded"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">ทำหมันแล้ว</span>
            </label>
          </div>

          <FormInput
            label="นิสัยใจคอ *"
            name="personality"
            rows={2}
            value={formData.personality}
            onChange={handleChange}
            placeholder="เช่น ขี้อ้อน เข้ากับคนง่าย ไม่ดุ"
            error={errors.personality}
          />

          <FormInput
            label="ข้อมูลสุขภาพ / โรคประจำตัว *"
            name="medical_notes"
            rows={2}
            value={formData.medical_notes}
            onChange={handleChange}
            placeholder="เช่น แข็งแรงดี ถ่ายพยาธิแล้ว"
            error={errors.medical_notes}
          />

          <div>
            <FormInput
              label="รูปภาพประกอบ (เลือกได้หลายรูป) *"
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
            {loading ? 'กำลังอัปโหลดรูปและบันทึกข้อมูล...' : 'บันทึกข้อมูลสัตว์หาบ้าน'}
          </button>
        </form>
      </div>
    </div>
  )
}