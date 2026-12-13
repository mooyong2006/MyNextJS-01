'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { getAnimalById, submitAdoptionRequest } from '@/lib/petService'
import LocationMap from '@/components/LocationMap'
import DirectChatBox from '@/components/DirectChatBox'
import toast from 'react-hot-toast'

export default function AnimalDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [animal, setAnimal] = useState(null)
  const [selectedImg, setSelectedImg] = useState('')
  const [user, setUser] = useState(null)
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showChat, setShowChat] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)

      const data = await getAnimalById(id)
      if (data) {
        setAnimal(data)
        if (data.images && data.images.length > 0) {
          setSelectedImg(data.images[0])
        }
      }
    }
    if (id) fetchData()
  }, [id])

  const handleAdopt = async (e) => {
    e.preventDefault()

    if (!user) {
      toast.error('กรุณาเข้าสู่ระบบก่อนส่งคำขอรับเลี้ยงครับ')
      router.push('/login')
      return
    }

    if (animal.created_by === user.id) {
      toast.error('คุณไม่สามารถส่งคำขอรับเลี้ยงสัตว์ที่คุณลงประกาศเองได้ครับ')
      return
    }

    setSubmitting(true)
    const { error } = await submitAdoptionRequest({
      animalId: animal.id,
      applicantId: user.id,
      reason,
    })

    if (error) {
      toast.error('เกิดข้อผิดพลาด: ' + error.message)
    } else {
      toast.success('ส่งคำขอรับเลี้ยงเรียบร้อยแล้ว! เจ้าหน้าที่จะติดต่อกลับโดยเร็วที่สุด')
      setReason('')
    }
    setSubmitting(false)
  }

  if (!animal) {
    return <div className="text-center py-24 text-gray-500 dark:text-gray-400">กำลังโหลดข้อมูล...</div>
  }

  const ownerName =
    animal.profile?.full_name ||
    (animal.profile?.username ? `@${animal.profile.username}` : 'ผู้ใช้งานทั่วไป')
  const ownerInitial = ownerName.replace('@', '').charAt(0).toUpperCase()

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* ปุ่มย้อนกลับทรงกลมแบบ Pinterest */}
      <Link
        href="/animals"
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-200/60 dark:hover:bg-neutral-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md px-4 py-2 rounded-full mb-5 transition border border-gray-200 dark:border-white/10 shadow-xs"
      >
        ← กลับไปหน้าสำรวจ
      </Link>

      {/* การ์ด Pin View */}
      <div className="bg-white dark:bg-zinc-900 rounded-[32px] shadow-xl border border-gray-100 dark:border-white/10 overflow-hidden grid grid-cols-1 md:grid-cols-2 transition-colors duration-300">
        {/* ฝั่งซ้าย: แกลเลอรีรูปภาพ */}
        <div className="bg-gray-50 dark:bg-zinc-950/60 p-4 sm:p-6 flex flex-col justify-between">
          <div className="rounded-2xl overflow-hidden bg-gray-100 dark:bg-neutral-800">
            <img
              src={selectedImg || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=80'}
              alt={animal.name}
              className="w-full h-auto max-h-[550px] object-cover"
            />
          </div>

          {animal.images && animal.images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pt-4">
              {animal.images.map((img, idx) => (
                <img
                  key={idx}
                  src={img}
                  alt={`${animal.name} ${idx + 1}`}
                  onClick={() => setSelectedImg(img)}
                  className={`w-16 h-16 object-cover rounded-xl cursor-pointer transition ${
                    selectedImg === img
                      ? 'ring-2 ring-red-600 scale-105'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* ฝั่งขวา: รายละเอียด แผนที่ แชท และฟอร์มขอรับเลี้ยง */}
        <div className="p-6 sm:p-8 flex flex-col justify-between">
          <div>
            {/* แถบป้ายบนสุด */}
            <div className="flex items-center justify-between mb-4 gap-2">
              <span className="bg-gray-100 dark:bg-neutral-800 text-gray-800 dark:text-gray-200 text-xs font-semibold px-3.5 py-1.5 rounded-full">
                {animal.species} • {animal.breed || 'ไม่ระบุสายพันธุ์'}
              </span>
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 shrink-0">
                📍 {animal.province}
              </span>
            </div>

            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">{animal.name}</h1>

            {/* แสดงชื่อผู้ลงประกาศ + ปุ่มทักแชท */}
            <div className="flex items-center justify-between gap-2 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-gray-900 dark:bg-red-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {ownerInitial}
                </div>
                <div>
                  <p className="text-xs text-gray-400">ลงประกาศโดย</p>
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{ownerName}</p>
                </div>
              </div>

              {user && user.id !== animal.created_by && (
                <button
                  type="button"
                  onClick={() => setShowChat(!showChat)}
                  className="text-xs font-semibold bg-gray-100 hover:bg-gray-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-gray-900 dark:text-white px-4 py-2 rounded-full transition cursor-pointer shrink-0"
                >
                  {showChat ? '✕ ปิดแชท' : '💬 ทักแชทสอบถาม'}
                </button>
              )}
            </div>

            {/* กล่องแชท Direct Message (เปิดเมื่อกดปุ่มทักแชท) */}
            {showChat && user && user.id !== animal.created_by && (
              <div className="mb-6">
                <DirectChatBox
                  animalId={animal.id}
                  receiverId={animal.created_by}
                  receiverName={ownerName}
                />
              </div>
            )}

            {/* ป้าย Tag คุณสมบัติทรงแคปซูล */}
            <div className="flex flex-wrap gap-2 mb-6">
              <span className="bg-gray-100 dark:bg-neutral-800 text-gray-700 dark:text-gray-300 text-xs font-medium px-3 py-1.5 rounded-full">
                เพศ{animal.gender}
              </span>
              <span className="bg-gray-100 dark:bg-neutral-800 text-gray-700 dark:text-gray-300 text-xs font-medium px-3 py-1.5 rounded-full">
                วัย{animal.age_group}
              </span>
              {animal.color && (
                <span className="bg-gray-100 dark:bg-neutral-800 text-gray-700 dark:text-gray-300 text-xs font-medium px-3 py-1.5 rounded-full">
                  สี{animal.color}
                </span>
              )}
              <span
                className={`text-xs font-medium px-3 py-1.5 rounded-full ${
                  animal.is_vaccinated
                    ? 'bg-green-50 dark:bg-green-500/15 text-green-700 dark:text-green-400'
                    : 'bg-gray-100 dark:bg-neutral-800 text-gray-500 dark:text-gray-400'
                }`}
              >
                {animal.is_vaccinated ? '✓ ฉีดวัคซีนแล้ว' : 'ยังไม่ฉีดวัคซีน'}
              </span>
              <span
                className={`text-xs font-medium px-3 py-1.5 rounded-full ${
                  animal.is_neutered
                    ? 'bg-green-50 dark:bg-green-500/15 text-green-700 dark:text-green-400'
                    : 'bg-gray-100 dark:bg-neutral-800 text-gray-500 dark:text-gray-400'
                }`}
              >
                {animal.is_neutered ? '✓ ทำหมันแล้ว' : 'ยังไม่ทำหมัน'}
              </span>
            </div>

            {/* กล่องข้อมูลนิสัยและสุขภาพ */}
            <div className="space-y-4 text-sm text-gray-700 dark:text-gray-300 mb-5 bg-gray-50 dark:bg-neutral-800/70 p-4 rounded-2xl">
              <div>
                <p className="font-semibold text-gray-900 dark:text-white mb-0.5">นิสัยใจคอ</p>
                <p className="text-gray-600 dark:text-gray-300">{animal.personality || 'น้องน่ารัก อ่อนโยน รอคอยครอบครัวใหม่'}</p>
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white mb-0.5">ข้อมูลสุขภาพ</p>
                <p className="text-gray-600 dark:text-gray-300">{animal.medical_notes || 'สุขภาพแข็งแรงดี'}</p>
              </div>
            </div>

            {/* แผนที่แสดงพิกัด GPS ชัดเจน (หรือพื้นที่จังหวัดของน้อง) */}
            <div className="mb-6">
              <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 ml-1">
                พิกัดที่น้องอยู่ปัจจุบัน
              </p>
              <LocationMap
                location={animal.province}
                latitude={animal.latitude}
                longitude={animal.longitude}
                height="h-44"
              />
            </div>
          </div>

          {/* ฟอร์มส่งคำขอรับเลี้ยง */}
          <form onSubmit={handleAdopt} className="border-t border-gray-100 dark:border-white/10 pt-5 space-y-3">
            <label className="block text-sm font-semibold text-gray-900 dark:text-white">
              ส่งคำขอรับเลี้ยง {animal.name}
            </label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="แนะนำตัวสั้นๆ ความพร้อมในการดูแล และเบอร์โทรติดต่อกลับ..."
              className="w-full bg-gray-100 dark:bg-neutral-800 focus:bg-white dark:focus:bg-neutral-900 border border-transparent focus:border-gray-300 dark:focus:border-neutral-600 rounded-2xl p-3.5 text-sm text-gray-900 dark:text-gray-100 focus:outline-none transition"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-red-600 hover:bg-red-700 text-white py-3.5 rounded-full font-semibold transition shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'กำลังส่งคำขอ...' : 'ส่งคำขอรับเลี้ยง'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}