'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import toast from 'react-hot-toast'
import { getIncomingAdoptionRequests, reviewAdoptionRequest } from '@/lib/petService'

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [profileName, setprofileName] = useState('')
  const [activeTab, setActiveTab] = useState('my-animals')
  const [loading, setLoading] = useState(true)

  const [myAnimals, setMyAnimals] = useState([])
  const [myRequests, setMyRequests] = useState([])
  const [rescueReports, setRescueReports] = useState([])
  const [incomingRequests, setIncomingRequests] = useState([])
  const [processingReqId, setProcessingReqId] = useState(null)

  useEffect(() => {
    const loadDashboard = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      setUser(user)

      // 1. ดึงชื่อโปรไฟล์
      const { data: profileData } = await supabase
        .from('profile')
        .select('full_name')
        .eq('id', user.id)
        .single()
      if (profileData?.full_name) setprofileName(profileData.full_name)

      // 2. ดึงสัตว์ที่เราลงประกาศ
      const { data: animalsData } = await supabase
        .from('animal')
        .select('*')
        .eq('created_by', user.id)
        .order('created_at', { ascending: false })
      if (animalsData) setMyAnimals(animalsData)

      // 3. ดึงคำขอรับเลี้ยงที่คนอื่นส่งเข้ามาขอรับเลี้ยงสัตว์ของเรา
      try {
        const incomingData = await getIncomingAdoptionRequests(user.id)
        if (incomingData) setIncomingRequests(incomingData)
      } catch (err) {
        console.error('โหลดคำขอรับเลี้ยงที่ส่งเข้ามาไม่สำเร็จ:', err)
      }

      // 4. ดึงคำขอรับเลี้ยงที่เราส่งไป (พร้อมข้อมูลสัตว์)
      const { data: requestsData } = await supabase
        .from('adoption_requests')
        .select('*, animal(name, species, images, province)')
        .eq('applicant_id', user.id)
        .order('created_at', { ascending: false })
      if (requestsData) setMyRequests(requestsData)

      // 5. ดึงรายการแจ้งเหตุสัตว์เจ็บล่าสุด
      const { data: rescueData } = await supabase
        .from('rescue_reports')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10)
      if (rescueData) setRescueReports(rescueData)

      setLoading(false)
    }

    loadDashboard()
  }, [router])

  // อนุมัติหรือปฏิเสธคำขอรับเลี้ยงที่ส่งเข้ามา
  const handleReviewRequest = async (req, newStatus) => {
    const actionLabel = newStatus === 'approved' ? 'อนุมัติให้รับเลี้ยง' : 'ปฏิเสธคำขอ'
    if (!window.confirm(`ยืนยันการ${actionLabel} "${req.animal?.name}" ใช่หรือไม่?`)) return

    setProcessingReqId(req.id)
    try {
      await reviewAdoptionRequest({
        requestId: req.id,
        animalId: req.animal_id,
        status: newStatus,
        reviewerId: user.id,
      })

      toast.success(
        newStatus === 'approved'
          ? `อนุมัติคำขอรับเลี้ยงน้อง${req.animal?.name} เรียบร้อยแล้ว!`
          : 'ปฏิเสธคำขอเรียบร้อยแล้ว'
      )

      // โหลดรายการคำขอและอัปเดตสถานะสัตว์บนหน้าจอทันที
      const updatedRequests = await getIncomingAdoptionRequests(user.id)
      setIncomingRequests(updatedRequests)

      if (newStatus === 'approved') {
        setMyAnimals((prev) =>
          prev.map((a) => (a.id === req.animal_id ? { ...a, status: 'adopted' } : a))
        )
      }
    } catch (err) {
      toast.error('เกิดข้อผิดพลาด: ' + err.message)
    } finally {
      setProcessingReqId(null)
    }
  }

  const handleToggleStatus = async (animal) => {
    const newStatus = animal.status === 'available' ? 'adopted' : 'available'
    const { error } = await supabase
      .from('animal')
      .update({ status: newStatus })
      .eq('id', animal.id)

    if (!error) {
      setMyAnimals((prev) =>
        prev.map((item) => (item.id === animal.id ? { ...item, status: newStatus } : item))
      )
      toast.success(
        newStatus === 'adopted'
          ? `เปลี่ยนสถานะน้อง "${animal.name}" เป็นได้บ้านแล้ว`
          : `เปิดประกาศหาบ้านให้น้อง "${animal.name}" อีกครั้ง`
      )
    } else {
      toast.error('อัปเดตสถานะไม่สำเร็จ: ' + error.message)
    }
  }

  const handleDeleteAnimal = async (id, name) => {
    if (!confirm(`ต้องการลบประกาศของน้อง "${name}" ใช่หรือไม่?`)) return
    const { error } = await supabase.from('animal').delete().eq('id', id)
    if (!error) {
      setMyAnimals((prev) => prev.filter((item) => item.id !== id))
      toast.success(`ลบประกาศของน้อง "${name}" เรียบร้อยแล้ว`)
    } else {
      toast.error('ลบประกาศไม่สำเร็จ: ' + error.message)
    }
  }

  if (loading) {
    return <div className="text-center py-24 text-gray-400">กำลังโหลดหน้า Dashboard...</div>
  }

  const availableCount = myAnimals.filter((a) => a.status === 'available').length
  const adoptedCount = myAnimals.filter((a) => a.status === 'adopted').length
  const pendingIncomingCount = incomingRequests.filter((r) => r.status === 'pending').length

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* แถบต้อนรับด้านบน + ปุ่มทางลัด */}
      <div className="bg-white p-6 sm:p-8 rounded-[32px] shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-red-600 bg-red-50 px-3 py-1 rounded-full">
            Dashboard ภาพรวม
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">
            สวัสดี, {profileName || user?.email} 👋
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            จัดการประกาศหาบ้าน ติดตามสถานะคำขอรับเลี้ยง และดูรายการแจ้งเหตุช่วยเหลือ
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/animals/create"
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-full text-sm font-semibold transition shadow-sm"
          >
            + ลงประกาศสัตว์หาบ้าน
          </Link>
          <Link
            href="/profile"
            className="bg-gray-100 hover:bg-gray-200 text-gray-900 px-5 py-3 rounded-full text-sm font-semibold transition"
          >
            ตั้งค่าโปรไฟล์
          </Link>
        </div>
      </div>

      {/* การ์ดสถิติ 4 ช่องสไตล์ Pinterest */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-[28px] border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold text-gray-500">ประกาศของคุณทั้งหมด</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{myAnimals.length}</p>
          <p className="text-xs text-gray-400 mt-1">รายการ</p>
        </div>

        <div className="bg-white p-6 rounded-[28px] border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold text-gray-500">กำลังรอหาบ้าน</p>
          <p className="text-3xl font-bold text-orange-600 mt-2">{availableCount}</p>
          <p className="text-xs text-gray-400 mt-1">ตัว</p>
        </div>

        <div className="bg-white p-6 rounded-[28px] border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold text-gray-500">ได้บ้านที่อบอุ่นแล้ว</p>
          <p className="text-3xl font-bold text-green-600 mt-2">{adoptedCount}</p>
          <p className="text-xs text-gray-400 mt-1">ตัว</p>
        </div>

        <div className="bg-white p-6 rounded-[28px] border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold text-gray-500">คำขอรับเลี้ยงของคุณ</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{myRequests.length}</p>
          <p className="text-xs text-gray-400 mt-1">คำขอ</p>
        </div>
      </div>

      {/* ส่วนจัดการคำขอรับเลี้ยงที่ส่งเข้ามา */}
      <div className="bg-white p-6 sm:p-8 rounded-[32px] shadow-sm border border-gray-100">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-bold text-gray-900">
                คำขอรับเลี้ยงที่ส่งเข้ามา
              </h2>
              {pendingIncomingCount > 0 && (
                <span className="bg-red-600 text-white text-xs font-bold px-2.5 py-0.5 rounded-full">
                  รอพิจารณา {pendingIncomingCount}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              ตรวจสอบความพร้อมของผู้ขอรับเลี้ยง และกดอนุมัติเพื่อมอบบ้านใหม่ให้น้องๆ
            </p>
          </div>
        </div>

        {incomingRequests.length === 0 ? (
          <div className="text-center py-10 bg-gray-50 rounded-2xl text-gray-500 text-sm">
            ยังไม่มีคำขอรับเลี้ยงส่งเข้ามาในขณะนี้
          </div>
        ) : (
          <div className="space-y-4">
            {incomingRequests.map((req) => {
              const petImg =
                req.animal?.images?.[0] ||
                'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=400&q=80'
              const applicantName =
                req.applicant?.full_name ||
                (req.applicant?.username ? `@${req.applicant.username}` : 'ผู้ใช้งานทั่วไป')

              return (
                <div
                  key={req.id}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-gray-50 border border-gray-100"
                >
                  {/* ฝั่งซ้าย: รูปน้องสัตว์ + ข้อมูลผู้ขอ + เหตุผล */}
                  <div className="flex items-start gap-4">
                    <Link href={`/animals/${req.animal?.id}`} className="shrink-0">
                      <img
                        src={petImg}
                        alt={req.animal?.name || 'สัตว์เลี้ยง'}
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-gray-200"
                      />
                    </Link>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/animals/${req.animal?.id}`}
                          className="font-bold text-gray-900 hover:text-red-600 transition"
                        >
                          ขอรับเลี้ยง: {req.animal?.name}
                        </Link>
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            req.status === 'pending'
                              ? 'bg-amber-100 text-amber-800'
                              : req.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-gray-200 text-gray-700'
                          }`}
                        >
                          {req.status === 'pending'
                            ? '⏳ รอพิจารณา'
                            : req.status === 'approved'
                            ? '✅ อนุมัติแล้ว'
                            : '❌ ปฏิเสธแล้ว'}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-gray-700 font-medium">
                        ผู้ขอรับเลี้ยง: <span className="font-bold">{applicantName}</span>
                        {req.applicant?.phone && ` • โทร: ${req.applicant.phone}`}
                        {req.applicant?.line_id && ` • LINE: ${req.applicant.line_id}`}
                      </p>

                      <p className="text-xs sm:text-sm text-gray-600 bg-white px-3 py-2 rounded-xl border border-gray-100">
                        “{req.reason || 'ไม่ได้ระบุเหตุผลเพิ่มเติม'}”
                      </p>

                      <p className="text-[11px] text-gray-400">
                        ส่งคำขอเมื่อ{' '}
                        {new Date(req.created_at).toLocaleDateString('th-TH', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>

                  {/* ฝั่งขวา: ปุ่มอนุมัติ / ปฏิเสธ / แชท */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 self-end md:self-center">
                    <Link
                      href="/messages"
                      className="text-xs font-semibold px-3.5 py-2 rounded-full bg-gray-200/80 hover:bg-gray-300 text-gray-800 transition"
                    >
                      💬 ทักแชท
                    </Link>

                    {req.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          disabled={processingReqId === req.id}
                          onClick={() => handleReviewRequest(req, 'approved')}
                          className="text-xs font-bold px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white transition shadow-sm disabled:opacity-50 cursor-pointer"
                        >
                          {processingReqId === req.id ? 'กำลังบันทึก...' : '✅ อนุมัติ'}
                        </button>
                        <button
                          type="button"
                          disabled={processingReqId === req.id}
                          onClick={() => handleReviewRequest(req, 'rejected')}
                          className="text-xs font-bold px-4 py-2 rounded-full bg-red-600/10 hover:bg-red-600 text-red-600 hover:text-white border border-red-600/20 transition disabled:opacity-50 cursor-pointer"
                        >
                          ปฏิเสธ
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* แท็บเมนูสลับข้อมูลทรงแคปซูล */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('my-animals')}
          className={`px-5 py-2.5 rounded-full text-sm font-semibold transition whitespace-nowrap ${
            activeTab === 'my-animals'
              ? 'bg-gray-900 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-100'
          }`}
        >
          🐾 สัตว์ที่คุณลงประกาศ ({myAnimals.length})
        </button>

        <button
          onClick={() => setActiveTab('my-requests')}
          className={`px-5 py-2.5 rounded-full text-sm font-semibold transition whitespace-nowrap ${
            activeTab === 'my-requests'
              ? 'bg-gray-900 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-100'
          }`}
        >
          💌 คำขอรับเลี้ยงที่ส่งไป ({myRequests.length})
        </button>

        <button
          onClick={() => setActiveTab('rescues')}
          className={`px-5 py-2.5 rounded-full text-sm font-semibold transition whitespace-nowrap ${
            activeTab === 'rescues'
              ? 'bg-gray-900 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-100'
          }`}
        >
          🚨 แจ้งเหตุสัตว์บาดเจ็บล่าสุด ({rescueReports.length})
        </button>
      </div>

      {/* เนื้อหาตามแท็บที่เลือก */}
      {activeTab === 'my-animals' && (
        <div>
          {myAnimals.length === 0 ? (
            <div className="bg-white rounded-[32px] p-16 text-center border border-gray-100">
              <p className="text-gray-500 mb-4">คุณยังไม่มีรายการประกาศสัตว์หาบ้าน</p>
              <Link
                href="/animals/create"
                className="inline-block bg-red-600 text-white px-6 py-3 rounded-full text-sm font-semibold hover:bg-red-700 transition"
              >
                + ลงประกาศตัวแรกเลย
              </Link>
            </div>
          ) : (
            <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4">
              {myAnimals.map((animal) => {
                const coverImg =
                  animal.images && animal.images.length > 0
                    ? animal.images[0]
                    : 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80'

                return (
                  <div
                    key={animal.id}
                    className="break-inside-avoid mb-4 bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm"
                  >
                    <div className="relative">
                      <Link href={`/animals/${animal.id}`}>
                        <img src={coverImg} alt={animal.name} className="w-full h-auto object-cover" />
                      </Link>
                      <span
                        className={`absolute top-3 left-3 text-xs font-bold px-3 py-1 rounded-full ${
                          animal.status === 'available'
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-900 text-white'
                        }`}
                      >
                        {animal.status === 'available' ? 'รอหาบ้าน' : 'ได้บ้านแล้ว'}
                      </span>
                    </div>

                    <div className="p-4">
                      <h3 className="font-bold text-gray-900">{animal.name}</h3>
                      <p className="text-xs text-gray-500 mb-3">
                        {animal.species} • {animal.province}
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleToggleStatus(animal)}
                          className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-semibold py-2 rounded-full transition"
                        >
                          {animal.status === 'available' ? 'ได้บ้านแล้ว' : 'เปิดหาบ้าน'}
                        </button>
                        <button
                          onClick={() => handleDeleteAnimal(animal.id, animal.name)}
                          className="bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold px-3.5 py-2 rounded-full transition"
                        >
                          ลบ
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'my-requests' && (
        <div className="bg-white rounded-[32px] p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
          {myRequests.length === 0 ? (
            <p className="text-center text-gray-500 py-10">คุณยังไม่เคยส่งคำขอรับเลี้ยงสัตว์</p>
          ) : (
            myRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-gray-50 rounded-2xl"
              >
                <div>
                  <p className="font-bold text-gray-900">
                    ขอรับเลี้ยง: {req.animal?.name || 'ไม่ระบุชื่อ'} ({req.animal?.species})
                  </p>
                  <p className="text-xs text-gray-500 mt-1">เหตุผล/ความพร้อม: {req.reason}</p>
                </div>
                <span
                  className={`self-start sm:self-center text-xs font-bold px-3.5 py-1.5 rounded-full ${
                    req.status === 'approved'
                      ? 'bg-emerald-100 text-emerald-700'
                      : req.status === 'rejected'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-orange-100 text-orange-700'
                  }`}
                >
                  สถานะ:{' '}
                  {req.status === 'pending'
                    ? 'รอการติดต่อกลับ'
                    : req.status === 'approved'
                    ? 'ได้รับการอนุมัติแล้ว'
                    : req.status === 'rejected'
                    ? 'ไม่ผ่านการอนุมัติ'
                    : req.status}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'rescues' && (
        <div className="bg-white rounded-[32px] p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
          {rescueReports.length === 0 ? (
            <p className="text-center text-gray-500 py-10">ยังไม่มีรายการแจ้งเหตุฉุกเฉิน</p>
          ) : (
            rescueReports.map((item) => (
              <div
                key={item.id}
                className="p-4 bg-gray-50 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <span className="text-xs font-bold text-red-600">{item.urgency}</span>
                  <p className="font-bold text-gray-900 mt-0.5">{item.location_text}</p>
                  <p className="text-xs text-gray-600 mt-1">{item.description}</p>
                  <p className="text-xs text-gray-400 mt-1">ติดต่อผู้แจ้ง: {item.contact_id}</p>
                </div>
                <span className="self-start sm:self-center bg-white border text-gray-700 text-xs font-semibold px-3.5 py-1.5 rounded-full">
                  {item.status === 'pending' ? 'รอช่วยเหลือ' : item.status}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}