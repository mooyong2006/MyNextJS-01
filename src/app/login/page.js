'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import FormInput from '@/components/FormInput'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const router = useRouter()

  const handleLogin = async (e) => {
    e.preventDefault()

    // ตรวจสอบความถูกต้องแบบ Custom Validation (แสดงข้อความสีแดงใต้ช่อง)
    let newErrors = {}
    if (!identifier.trim()) newErrors.identifier = 'กรุณากรอกชื่อผู้ใช้งานหรืออีเมล'
    if (!password) newErrors.password = 'กรุณากรอกรหัสผ่าน'

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      toast.error('กรุณากรอกข้อมูลให้ครบถ้วน')
      return
    }

    setLoading(true)
    setErrors({})

    let loginEmail = identifier.trim()

    // ถ้าสิ่งที่กรอกไม่มีเครื่องหมาย @ ให้ถือว่าเป็น Username แล้วไปค้นหา Email จากฐานข้อมูล
    if (!loginEmail.includes('@')) {
      const { data: fetchedEmail, error: rpcError } = await supabase.rpc(
        'get_email_by_username',
        { p_username: loginEmail.toLowerCase() }
      )

      if (rpcError || !fetchedEmail) {
        setErrors({ identifier: 'ไม่พบชื่อผู้ใช้งาน (Username) นี้ในระบบ' })
        toast.error('ไม่พบชื่อผู้ใช้งานนี้ในระบบ')
        setLoading(false)
        return
      }

      loginEmail = fetchedEmail
    }

    // เข้าสู่ระบบด้วย Email และ Password
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password,
    })

    if (signInError) {
      setErrors({
        identifier: ' ', // ไฮไลต์กรอบแดง
        password: 'ชื่อผู้ใช้งาน/อีเมล หรือรหัสผ่านไม่ถูกต้อง',
      })
      toast.error('เข้าสู่ระบบไม่สำเร็จ')
      setLoading(false)
    } else {
      toast.success('เข้าสู่ระบบสำเร็จ!')
      router.push('/dashboard')
      router.refresh()
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 my-16">
      <div className="bg-white p-8 sm:p-10 rounded-[32px] shadow-xl border border-gray-100">
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-red-600 text-white rounded-full flex items-center justify-center text-2xl mx-auto mb-3 shadow-sm">
            🐾
          </div>
          <h1 className="text-2xl font-bold text-gray-900">ยินดีต้อนรับกลับมา</h1>
          <p className="text-sm text-gray-500 mt-1">เข้าสู่ระบบด้วยชื่อผู้ใช้งานหรืออีเมลของคุณ</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4" noValidate>
          <FormInput
            label="ชื่อผู้ใช้งาน (Username) หรือ อีเมล *"
            name="identifier"
            value={identifier}
            onChange={(e) => {
              setIdentifier(e.target.value)
              if (errors.identifier) setErrors((prev) => ({ ...prev, identifier: '' }))
            }}
            placeholder="somchai_99 หรือ example@email.com"
            error={errors.identifier?.trim()}
          />

          <FormInput
            label="รหัสผ่าน *"
            name="password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              if (errors.password) setErrors((prev) => ({ ...prev, password: '' }))
            }}
            placeholder="••••••"
            error={errors.password}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-3.5 rounded-full font-semibold transition shadow-sm disabled:opacity-50 mt-2"
          >
            {loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          ยังไม่มีบัญชี?{' '}
          <Link href="/register" className="text-red-600 font-semibold hover:underline">
            สมัครสมาชิก
          </Link>
        </p>
      </div>
    </div>
  )
}