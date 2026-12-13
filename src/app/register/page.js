'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { COUNTRY_CODES } from '@/lib/countryCodes'
import FormInput from '@/components/FormInput' // นำเข้า Component กลาง
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const [username, setUsername] = useState('')
  const [fullName, setFullName] = useState('')
  const [countryCode, setCountryCode] = useState('+66')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const [acceptedPolicy, setAcceptedPolicy] = useState(false)
  const [showPolicyModal, setShowPolicyModal] = useState(false)

  const router = useRouter()

  const handlePhoneChange = (e) => {
    const numericValue = e.target.value.replace(/\D/g, '')
    setPhone(numericValue)
    if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }))
  }

  const handleChange = (field, value) => {
    if (field === 'username') setUsername(value)
    if (field === 'fullName') setFullName(value)
    if (field === 'address') setAddress(value)
    if (field === 'email') setEmail(value)
    if (field === 'password') setPassword(value)

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()

    let newErrors = {}
    if (!username.trim()) newErrors.username = 'กรุณากรอกชื่อผู้ใช้งาน'
    if (!fullName.trim()) newErrors.fullName = 'กรุณากรอกชื่อ-นามสกุล'
    if (!phone.trim()) newErrors.phone = 'กรุณากรอกเบอร์โทรศัพท์'
    if (!address.trim()) newErrors.address = 'กรุณากรอกที่อยู่'
    if (!email.trim()) newErrors.email = 'กรุณากรอกอีเมล'
    if (!password) {
      newErrors.password = 'กรุณากรอกรหัสผ่าน'
    } else if (password.length < 6) {
      newErrors.password = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'
    }

    if (!acceptedPolicy) {
      toast.error('กรุณากดยอมรับนโยบายความเป็นส่วนตัวและข้อตกลงการใช้งานก่อนสมัครสมาชิก')
      return
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      toast.error('กรุณากรอกข้อมูลให้ครบถ้วน')
      return
    }

    setLoading(true)

    const cleanUsername = username.trim().toLowerCase()
    const fullPhoneNumber = `${countryCode}${phone}`

    const { data: existingEmail } = await supabase.rpc('get_email_by_username', {
      p_username: cleanUsername,
    })

    if (existingEmail) {
      setErrors((prev) => ({ ...prev, username: 'ชื่อผู้ใช้งาน (Username) นี้ถูกใช้ไปแล้ว' }))
      toast.error('ชื่อผู้ใช้งาน (Username) นี้ถูกใช้ไปแล้ว')
      setLoading(false)
      return
    }

    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: cleanUsername,
          full_name: fullName,
          phone: fullPhoneNumber,
          address: address,
        },
      },
    })

    if (signUpError) {
      toast.error('สมัครสมาชิกไม่สำเร็จ: ' + signUpError.message)
      setLoading(false)
    } else {
      toast.success('สมัครสมาชิกสำเร็จ! ยินดีต้อนรับสู่ PetLet\'scue')
      router.push('/dashboard')
      router.refresh()
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 my-12">
      <div className="bg-white p-8 sm:p-10 rounded-[32px] shadow-xl border border-gray-100">
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-red-600 text-white rounded-full flex items-center justify-center text-2xl mx-auto mb-3 shadow-sm">
            🐾
          </div>
          <h1 className="text-2xl font-bold text-gray-900">สร้างบัญชีสมาชิก</h1>
          <p className="text-sm text-gray-500 mt-1">เข้าร่วมชุมชนช่วยเหลือและหาบ้านให้น้องๆ</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4" noValidate>
          <FormInput
            label="ชื่อผู้ใช้งาน (Username สำหรับเข้าสู่ระบบ) *"
            name="username"
            value={username}
            onChange={(e) => handleChange('username', e.target.value)}
            placeholder="เช่น somchai_99"
            error={errors.username}
          />

          <FormInput
            label="ชื่อ-นามสกุล *"
            name="fullName"
            value={fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
            placeholder="สมชาย ใจดี"
            error={errors.fullName}
          />

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5 ml-1">เบอร์โทรศัพท์ *</label>
            <div className="flex gap-2">
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-36 bg-gray-100 focus:bg-white border border-transparent focus:border-gray-300 rounded-2xl px-3 py-3 text-sm focus:outline-none transition cursor-pointer text-gray-900 font-medium"
              >
                {COUNTRY_CODES.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.label}
                  </option>
                ))}
              </select>

              <div className="flex-1">
                <input
                  type="tel"
                  maxLength={15}
                  value={phone}
                  onChange={handlePhoneChange}
                  className={`w-full bg-gray-100 focus:bg-white border ${
                    errors.phone ? 'border-red-500' : 'border-transparent focus:border-gray-300'
                  } rounded-2xl px-4 py-3 text-sm focus:outline-none transition text-gray-900`}
                  placeholder="891234567"
                />
              </div>
            </div>
            {errors.phone && <p className="text-xs text-red-500 mt-1 ml-1">{errors.phone}</p>}
          </div>

          <FormInput
            label="ที่อยู่ *"
            name="address"
            rows={2}
            value={address}
            onChange={(e) => handleChange('address', e.target.value)}
            placeholder="บ้านเลขที่ ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด รหัสไปรษณีย์"
            error={errors.address}
          />

          <FormInput
            label="อีเมล *"
            name="email"
            type="email"
            value={email}
            onChange={(e) => handleChange('email', e.target.value)}
            placeholder="example@email.com"
            error={errors.email}
          />

          <FormInput
            label="รหัสผ่าน (อย่างน้อย 6 ตัวอักษร) *"
            name="password"
            type="password"
            value={password}
            onChange={(e) => handleChange('password', e.target.value)}
            placeholder="••••••"
            error={errors.password}
          />

          <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-200">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={acceptedPolicy}
                onChange={(e) => setAcceptedPolicy(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-red-600 rounded cursor-pointer shrink-0"
              />
              <span className="text-xs text-gray-700 leading-relaxed">
                ฉันได้อ่านและยอมรับ{' '}
                <button
                  type="button"
                  onClick={() => setShowPolicyModal(true)}
                  className="text-red-600 font-bold underline hover:text-red-700"
                >
                  นโยบายความเป็นส่วนตัวและข้อตกลงการใช้งาน
                </button>{' '}
                ของ PetLet&apos;scue *
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading || !acceptedPolicy}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-3.5 rounded-full font-semibold transition shadow-sm disabled:opacity-40 disabled:cursor-not-allowed mt-2"
          >
            {loading ? 'กำลังสมัครสมาชิก...' : 'สมัครสมาชิก'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          มีบัญชีอยู่แล้ว?{' '}
          <Link href="/login" className="text-red-600 font-semibold hover:underline">
            เข้าสู่ระบบ
          </Link>
        </p>
      </div>

      {showPolicyModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-lg w-full rounded-[28px] p-6 sm:p-7 shadow-2xl border border-gray-100 text-gray-800 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-lg font-bold text-gray-900">
                นโยบายความเป็นส่วนตัวและข้อตกลง
              </h3>
              <button
                type="button"
                onClick={() => setShowPolicyModal(false)}
                className="text-gray-400 hover:text-gray-700 text-sm font-bold px-2 py-1 rounded-lg hover:bg-gray-100"
              >
                ✕
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto pr-2 space-y-3 text-xs text-gray-600 leading-relaxed">
              <p>
                <strong className="text-gray-900">1. ข้อมูลส่วนบุคคล:</strong> ระบบจะเก็บข้อมูลของคุณเพื่อใช้ยืนยันตัวตน ติดต่อรับเลี้ยงสัตว์ และแจ้งเหตุช่วยเหลือสัตว์เท่านั้น
              </p>
              <p>
                <strong className="text-gray-900">2. ห้ามซื้อขายเชิงพาณิชย์:</strong> แพลตฟอร์ม PetLet&apos;scue จัดทำขึ้นเพื่อหาบ้านให้สัตว์จรจัดและช่วยเหลือสัตว์ฟรี ห้ามนำไปใช้ซื้อขายสัตว์เลี้ยง
              </p>
              <p>
                <strong className="text-gray-900">3. ข้อมูลที่เป็นความจริง:</strong> ผู้ลงประกาศและผู้แจ้งเหตุต้องให้ข้อมูลที่เป็นความจริง ไม่ส่งข้อมูลเท็จหรือก่อกวนระบบ
              </p>
              <p>
                <strong className="text-gray-900">4. การเปิดเผยข้อมูลติดต่อ:</strong> ช่องทางติดต่อที่คุณระบุในโปรไฟล์จะแสดงให้ผู้ที่สนใจรับเลี้ยงสัตว์เห็นเพื่อประสานงาน
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t border-gray-100">
              <Link
                href="/policy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-gray-500 hover:text-gray-800 underline"
              >
                เปิดอ่านหน้าเต็ม ↗
              </Link>
              <button
                type="button"
                onClick={() => {
                  setAcceptedPolicy(true)
                  setShowPolicyModal(false)
                  toast.success('ยอมรับข้อตกลงเรียบร้อยแล้ว')
                }}
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-5 py-2.5 rounded-full transition"
              >
                ฉันอ่านและยอมรับข้อตกลง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}