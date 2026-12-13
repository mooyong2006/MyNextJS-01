'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [identities, setIdentities] = useState([])
  const [myAnimals, setMyAnimals] = useState([])
  const [originalUsername, setOriginalUsername] = useState('')

  // State สำหรับอัปโหลดรูปโปรไฟล์
  const [avatarFile, setAvatarFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')

  const [profile, setProfile] = useState({
    username: '',
    full_name: '',
    birth_date: '',
    avatar_url: '',
    phone: '',
    address: '',
    line_id: '',
    bank_name: '',
    bank_account_number: '',
    bank_account_name: '',
  })

  // ฟังก์ชันดึงรายการสัตว์ที่ผู้ใช้คนนี้โพสต์ไว้
  const fetchMyAnimals = async (userId) => {
    const { data } = await supabase
      .from('animal')
      .select('*')
      .eq('created_by', userId)
      .order('created_at', { ascending: false })

    if (data) setMyAnimals(data)
  }

  useEffect(() => {
    const loadProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/')
        return
      }
      setUser(user)
      setIdentities(user.identities || [])

      const { data } = await supabase
        .from('profile')
        .select('*')
        .eq('id', user.id)
        .single()

      if (data) {
        setOriginalUsername(data.username || '')
        setPreviewUrl(data.avatar_url || '')
        setProfile({
          username: data.username || '',
          full_name: data.full_name || '',
          birth_date: data.birth_date || '',
          avatar_url: data.avatar_url || '',
          phone: data.phone || '',
          address: data.address || '',
          line_id: data.line_id || '',
          bank_name: data.bank_name || '',
          bank_account_number: data.bank_account_number || '',
          bank_account_name: data.bank_account_name || '',
        })
      }

      // ดึงข้อมูลสัตว์ของฉัน
      await fetchMyAnimals(user.id)
      setLoading(false)
    }
    loadProfile()
  }, [router])

  // เมื่อเลือกรูปโปรไฟล์ใหม่
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      setAvatarFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!user) return
    setSaving(true)

    try {
      const cleanUsername = profile.username.trim().toLowerCase()

      // หากมีการเปลี่ยน Username ใหม่ ให้เช็กก่อนว่าซ้ำกับคนอื่นในระบบไหม
      if (cleanUsername && cleanUsername !== originalUsername.toLowerCase()) {
        const { data: existingEmail } = await supabase.rpc('get_email_by_username', {
          p_username: cleanUsername,
        })

        if (existingEmail) {
          toast.error('ชื่อผู้ใช้งาน (Username) นี้ถูกใช้ไปแล้ว กรุณาเลือกชื่ออื่นครับ')
          setSaving(false)
          return
        }
      }

      let finalAvatarUrl = profile.avatar_url

      // หากมีการเลือกรูปโปรไฟล์ใหม่ ให้อัปโหลดขึ้น Supabase Storage (bucket: avatars)
      if (avatarFile) {
        const fileExt = avatarFile.name.split('.').pop()
        const fileName = `${user.id}-${Date.now()}.${fileExt}`

        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(fileName, avatarFile, { upsert: true })

        if (uploadError) throw uploadError

        const { data: urlData } = supabase.storage
          .from('avatars')
          .getPublicUrl(fileName)

        finalAvatarUrl = urlData.publicUrl
      }

      const updatedData = {
        ...profile,
        username: cleanUsername || null,
        birth_date: profile.birth_date || null,
        avatar_url: finalAvatarUrl || null,
      }

      const { error } = await supabase
        .from('profile')
        .update(updatedData)
        .eq('id', user.id)

      if (error) throw error

      setOriginalUsername(cleanUsername)
      setAvatarFile(null)
      setProfile((prev) => ({
        ...prev,
        username: cleanUsername,
        avatar_url: finalAvatarUrl,
      }))
      toast.success('บันทึกข้อมูลโปรไฟล์เรียบร้อยแล้ว!')
    } catch (error) {
      toast.error('เกิดข้อผิดพลาด: ' + error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleLinkGoogle = async () => {
    const { error } = await supabase.auth.linkIdentity({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/profile`,
      },
    })
    if (error) {
      toast.error('ไม่สามารถเชื่อมต่อ Google ได้: ' + error.message)
    }
  }

  // เปลี่ยนสถานะสัตว์ (รอหาบ้าน <-> ได้บ้านแล้ว)
  const handleToggleStatus = async (animal) => {
    const newStatus = animal.status === 'available' ? 'adopted' : 'available'
    const { error } = await supabase
      .from('animal')
      .update({ status: newStatus })
      .eq('id', animal.id)

    if (!error && user) {
      toast.success(newStatus === 'adopted' ? 'อัปเดตสถานะเป็นได้บ้านแล้ว!' : 'เปิดหาบ้านอีกครั้งแล้ว')
      fetchMyAnimals(user.id)
    }
  }

  // ลบประกาศสัตว์
  const handleDeleteAnimal = async (animalId, animalName) => {
    if (!confirm(`ต้องการลบประกาศของน้อง "${animalName}" ใช่หรือไม่?`)) return

    const { error } = await supabase
      .from('animal')
      .delete()
      .eq('id', animalId)

    if (error) {
      toast.error('ลบไม่สำเร็จ: ' + error.message)
    } else if (user) {
      toast.success(`ลบประกาศของ "${animalName}" เรียบร้อยแล้ว`)
      fetchMyAnimals(user.id)
    }
  }

  const isGoogleConnected = identities.some((id) => id.provider === 'google')

  const inputClass =
    'w-full bg-gray-100 focus:bg-white border border-transparent focus:border-gray-300 rounded-2xl px-4 py-3 text-sm focus:outline-none transition'

  if (loading) {
    return <div className="text-center py-24 text-gray-400">กำลังโหลดข้อมูลโปรไฟล์...</div>
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* ส่วนหัวโปรไฟล์สไตล์ Pinterest + อัปโหลดรูปโปรไฟล์ */}
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-[32px] shadow-xl border border-gray-100 flex flex-col sm:flex-row items-center gap-6">
        <div className="flex flex-col items-center gap-2.5 shrink-0">
          <div className="w-24 h-24 rounded-full overflow-hidden bg-red-600 text-white flex items-center justify-center text-4xl font-bold shadow-md ring-4 ring-gray-100">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            ) : profile.full_name ? (
              profile.full_name.charAt(0).toUpperCase()
            ) : profile.username ? (
              profile.username.charAt(0).toUpperCase()
            ) : (
              '🐾'
            )}
          </div>

          <label className="cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-semibold px-3.5 py-1.5 rounded-full transition">
            📷 เปลี่ยนรูป
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </label>
        </div>

        <div className="text-center sm:text-left">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900">
              {profile.full_name || 'ผู้ใช้งานสมาชิก'}
            </h1>
            {profile.username && (
              <span className="text-sm font-semibold text-gray-500">
                @{profile.username}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-0.5">{user?.email}</p>
          <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
            <span className="bg-gray-100 text-gray-700 text-xs font-medium px-3 py-1 rounded-full">
              📞 {profile.phone || 'ยังไม่ระบุเบอร์โทร'}
            </span>
            {profile.birth_date && (
              <span className="bg-orange-50 text-orange-700 text-xs font-medium px-3 py-1 rounded-full">
                🎂 วันเกิด: {new Date(profile.birth_date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            )}
            <span className="bg-red-50 text-red-600 text-xs font-semibold px-3 py-1 rounded-full">
              🐾 ลงประกาศแล้ว {myAnimals.length} ตัว
            </span>
            {profile.line_id && (
              <span className="bg-green-50 text-green-700 text-xs font-medium px-3 py-1 rounded-full">
                💬 LINE: {profile.line_id}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ส่วนแสดงรายการสัตว์ที่เราลงประกาศไว้ */}
      <div className="bg-white p-6 sm:p-8 rounded-[32px] shadow-xl border border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">ประกาศหาบ้านของคุณ ({myAnimals.length})</h2>
            <p className="text-xs text-gray-500 mt-0.5">จัดการรายการน้องๆ ที่คุณโพสต์หาบ้าน อัปเดตสถานะ หรือลบประกาศ</p>
          </div>
          <Link
            href="/animals/create"
            className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-5 py-2.5 rounded-full transition text-center shadow-sm"
          >
            + เพิ่มประกาศใหม่
          </Link>
        </div>

        {myAnimals.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-2xl text-gray-500 text-sm">
            คุณยังไม่ได้ลงประกาศหาบ้านให้น้องๆ เลย กดปุ่ม &quot;+ เพิ่มประกาศใหม่&quot; ด้านบนเพื่อเริ่มต้น
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 md:columns-3 gap-4">
            {myAnimals.map((animal) => {
              const coverImg =
                animal.images && animal.images.length > 0
                  ? animal.images[0]
                  : 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80'

              return (
                <div
                  key={animal.id}
                  className="break-inside-avoid mb-4 bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 shadow-sm"
                >
                  <div className="relative">
                    <Link href={`/animals/${animal.id}`}>
                      <img
                        src={coverImg}
                        alt={animal.name}
                        className="w-full h-auto object-cover hover:opacity-95 transition"
                      />
                    </Link>
                    <span
                      className={`absolute top-3 left-3 text-xs font-bold px-3 py-1 rounded-full shadow-sm ${
                        animal.status === 'available'
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-800 text-white'
                      }`}
                    >
                      {animal.status === 'available' ? '🟢 รอหาบ้าน' : '🏠 ได้บ้านแล้ว'}
                    </span>
                  </div>

                  <div className="p-4">
                    <div className="flex justify-between items-start mb-1">
                      <Link
                        href={`/animals/${animal.id}`}
                        className="font-bold text-gray-900 hover:text-red-600 text-base"
                      >
                        {animal.name}
                      </Link>
                      <span className="text-xs text-gray-500">{animal.species}</span>
                    </div>
                    <p className="text-xs text-gray-500 mb-4">
                      📍 {animal.province} • เพศ {animal.gender}
                    </p>

                    {/* ปุ่มจัดการสถานะและลบ */}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(animal)}
                        className="flex-1 bg-white hover:bg-gray-100 text-gray-800 border border-gray-200 text-xs font-semibold py-2 rounded-full transition"
                      >
                        {animal.status === 'available' ? 'เปลี่ยนเป็นได้บ้านแล้ว' : 'เปิดหาบ้านอีกครั้ง'}
                      </button>
                      <button
                        type="button"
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

      {/* ฟอร์มแก้ไขข้อมูลส่วนตัว + เชื่อมต่อแอป + บัญชีธนาคาร */}
      <form onSubmit={handleSave} className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white p-6 sm:p-8 rounded-[32px] shadow-xl border border-gray-100 space-y-4">
          <h2 className="text-lg font-bold text-gray-900">ข้อมูลส่วนตัว</h2>

          {/* ช่องแก้ไข Username */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5 ml-1">
              ชื่อผู้ใช้งาน (Username สำหรับเข้าสู่ระบบ)
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-gray-400 text-sm font-semibold">@</span>
              <input
                type="text"
                pattern="[a-zA-Z0-9_.]+"
                title="ใช้ได้เฉพาะภาษาอังกฤษ ตัวเลข จุด (.) และขีดล่าง (_) ห้ามเว้นวรรค"
                value={profile.username}
                onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                className="w-full bg-gray-100 focus:bg-white border border-transparent focus:border-gray-300 rounded-2xl pl-9 pr-4 py-3 text-sm focus:outline-none transition"
                placeholder="ตั้งชื่อผู้ใช้งาน เช่น somchai_99"
              />
            </div>
            <p className="text-[11px] text-gray-400 mt-1 ml-1">
              ใช้ภาษาอังกฤษ ตัวเลข จุด (.) หรือขีดล่าง (_) เท่านั้น สามารถใช้ล็อกอินแทนอีเมลได้
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5 ml-1">ชื่อ-นามสกุล</label>
              <input
                type="text"
                value={profile.full_name}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                className={inputClass}
                placeholder="สมชาย ใจดี"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5 ml-1">วันเกิด</label>
              <input
                type="date"
                value={profile.birth_date}
                onChange={(e) => setProfile({ ...profile, birth_date: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5 ml-1">เบอร์โทรศัพท์</label>
              <input
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className={inputClass}
                placeholder="081-234-5678"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5 ml-1">ที่อยู่</label>
            <textarea
              rows={2}
              value={profile.address}
              onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              className={inputClass}
              placeholder="บ้านเลขที่ ถนน ตำบล อำเภอ จังหวัด รหัสไปรษณีย์"
            />
          </div>
        </div>

        {/* เชื่อมต่อบัญชีแอปพลิเคชัน */}
        <div className="bg-white p-6 sm:p-8 rounded-[32px] shadow-xl border border-gray-100 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900">เชื่อมต่อแอปพลิเคชัน</h2>
            <p className="text-xs text-gray-500 mt-0.5">เชื่อมต่อบัญชีเพื่อความสะดวกในการเข้าสู่ระบบและติดต่อรับเลี้ยง</p>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm font-bold text-red-500">
                G
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Google Account</p>
                <p className="text-xs text-gray-500">
                  {isGoogleConnected ? 'เชื่อมต่อบัญชี Google เรียบร้อยแล้ว' : 'ยังไม่เชื่อมต่อ'}
                </p>
              </div>
            </div>

            {isGoogleConnected ? (
              <span className="bg-green-100 text-green-700 text-xs font-semibold px-4 py-2 rounded-full">
                ✓ เชื่อมต่อแล้ว
              </span>
            ) : (
              <button
                type="button"
                onClick={handleLinkGoogle}
                className="bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold px-4 py-2.5 rounded-full transition"
              >
                เชื่อมต่อ Google
              </button>
            )}
          </div>

          <div className="p-4 bg-gray-50 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#06C755] text-white rounded-full flex items-center justify-center shadow-sm font-bold text-xs">
                  LINE
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">บัญชี LINE สำหรับติดต่อ</p>
                  <p className="text-xs text-gray-500">แสดง LINE ID เพื่อให้ผู้รับเลี้ยงติดต่อได้ไวขึ้น</p>
                </div>
              </div>
              {profile.line_id && (
                <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full">
                  ✓ ผูกแล้ว
                </span>
              )}
            </div>

            <input
              type="text"
              value={profile.line_id}
              onChange={(e) => setProfile({ ...profile, line_id: e.target.value })}
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-green-500"
              placeholder="กรอก LINE ID ของคุณ (เช่น @petlover)"
            />
          </div>
        </div>

        {/* ผูกเลขบัญชีธนาคาร */}
        <div className="bg-white p-6 sm:p-8 rounded-[32px] shadow-xl border border-gray-100 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900">ผูกบัญชีธนาคาร / พร้อมเพย์</h2>
            <p className="text-xs text-gray-500 mt-0.5">สำหรับรับเงินสมทบทุนค่ารักษาพยาบาลสัตว์ หรือยืนยันตัวตนผู้ลงประกาศ</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5 ml-1">ธนาคาร</label>
              <select
                value={profile.bank_name}
                onChange={(e) => setProfile({ ...profile, bank_name: e.target.value })}
                className={inputClass}
              >
                <option value="">-- เลือกธนาคาร --</option>
                <option value="กสิกรไทย (KBank)">ธนาคารกสิกรไทย (KBank)</option>
                <option value="ไทยพาณิชย์ (SCB)">ธนาคารไทยพาณิชย์ (SCB)</option>
                <option value="กรุงไทย (KTB)">ธนาคารกรุงไทย (KTB)</option>
                <option value="กรุงเทพ (BBL)">ธนาคารกรุงเทพ (BBL)</option>
                <option value="กรุงศรีอยุธยา (BAY)">ธนาคารกรุงศรีอยุธยา (BAY)</option>
                <option value="ทหารไทยธนชาต (ttb)">ธนาคารทหารไทยธนชาต (ttb)</option>
                <option value="ออมสิน (GSB)">ธนาคารออมสิน (GSB)</option>
                <option value="พร้อมเพย์ (PromptPay)">พร้อมเพย์ (PromptPay)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5 ml-1">เลขที่บัญชี / เบอร์พร้อมเพย์</label>
              <input
                type="text"
                value={profile.bank_account_number}
                onChange={(e) => setProfile({ ...profile, bank_account_number: e.target.value })}
                className={inputClass}
                placeholder="เช่น 123-4-56789-0"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5 ml-1">ชื่อบัญชี (ตรงกับหน้าสมุดบัญชี)</label>
            <input
              type="text"
              value={profile.bank_account_name}
              onChange={(e) => setProfile({ ...profile, bank_account_name: e.target.value })}
              className={inputClass}
              placeholder="นายสมชาย ใจดี"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-full font-semibold transition shadow-md disabled:opacity-50"
        >
          {saving ? 'กำลังบันทึกข้อมูล...' : 'บันทึกการเปลี่ยนแปลงทั้งหมด'}
        </button>
      </form>
    </div>
  )
}