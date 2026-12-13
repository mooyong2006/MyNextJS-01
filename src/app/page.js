'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import toast from 'react-hot-toast'

export default function Home() {
  const router = useRouter()
  const [identifier, setIdentifier] = useState('') // รองรับทั้งอีเมลและ Username
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  // ฟังก์ชันเข้าสู่ระบบด้วย อีเมล หรือ Username
  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      let loginEmail = identifier.trim()

      // หากไม่ได้พิมพ์ @ ให้ถือว่าเป็น Username แล้วไปดึงอีเมลจริงจากฐานข้อมูล
      if (!loginEmail.includes('@')) {
        const { data: foundEmail, error: rpcError } = await supabase.rpc('get_email_by_username', {
          p_username: loginEmail.toLowerCase(),
        })

        if (rpcError || !foundEmail) {
          toast.error('ไม่พบชื่อผู้ใช้งาน (Username) นี้ในระบบ')
          setLoading(false)
          return
        }
        loginEmail = foundEmail
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password,
      })

      if (error) {
        toast.error('อีเมล/ชื่อผู้ใช้ หรือรหัสผ่านไม่ถูกต้อง')
        setLoading(false)
      } else {
        toast.success('เข้าสู่ระบบสำเร็จ!')
        router.push('/animals') // ล็อกอินเสร็จพาไปหน้าฟีดสัตว์หาบ้านทันที
        router.refresh()
      }
    } catch (err) {
      toast.error('เกิดข้อผิดพลาดในการเข้าสู่ระบบ')
      setLoading(false)
    }
  }

  // ฟังก์ชันเข้าสู่ระบบด้วย Google
  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/animals`,
      },
    })
    if (error) {
      toast.error('ไม่สามารถเข้าสู่ระบบด้วย Google ได้: ' + error.message)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black text-white overflow-y-auto md:overflow-hidden select-none">
      <div className="min-h-screen w-full max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between md:px-10 lg:px-16">
        
        {/* ================================================================= */}
        {/* ฝั่งซ้าย (บนคอม) / ด้านบน (บนมือถือ): ภาพคอลลาจสไตล์ Pinterest     */}
        {/* ================================================================= */}
        <div className="relative w-full md:w-1/2 lg:w-[55%] h-[36vh] sm:h-[42vh] md:h-[82vh] flex items-center justify-center shrink-0">
          <img
            src="https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=500&q=80"
            alt="Cat"
            className="absolute -top-4 -left-4 md:top-4 md:left-2 lg:left-6 w-28 h-32 sm:w-36 sm:h-40 md:w-44 md:h-52 lg:w-52 lg:h-60 object-cover rounded-3xl opacity-85 shadow-lg transition-all"
          />
          <img
            src="https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=500&q=80"
            alt="Dog"
            className="absolute -top-6 -right-4 md:top-2 md:right-4 lg:right-8 w-32 h-28 sm:w-40 sm:h-32 md:w-48 md:h-44 lg:w-56 lg:h-48 object-cover rounded-3xl opacity-85 shadow-lg transition-all"
          />
          <img
            src="https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=500&q=80"
            alt="Cute Cat"
            className="absolute top-28 -left-8 md:top-auto md:bottom-8 md:left-0 lg:left-4 w-32 h-36 sm:w-40 sm:h-44 md:w-44 md:h-52 lg:w-52 lg:h-60 object-cover rounded-3xl shadow-xl transition-all"
          />
          <img
            src="https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?auto=format&fit=crop&w=500&q=80"
            alt="Puppy"
            className="absolute top-20 right-2 md:top-1/2 md:-translate-y-1/2 md:right-0 lg:right-2 w-24 h-28 sm:w-28 sm:h-32 md:w-40 md:h-48 lg:w-44 lg:h-52 object-cover rounded-3xl opacity-90 shadow-lg transition-all"
          />
          <img
            src="https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=500&q=80"
            alt="Kitten"
            className="absolute top-44 -right-4 md:top-auto md:bottom-4 md:right-6 lg:right-12 w-28 h-28 sm:w-36 sm:h-32 md:w-44 md:h-44 lg:w-48 lg:h-48 object-cover rounded-3xl shadow-xl transition-all"
          />

          {/* รูปใหญ่เด่นตรงกลาง */}
          <div className="relative z-10 mt-6 md:mt-0 w-44 h-56 sm:w-56 sm:h-68 md:w-72 md:h-96 lg:w-80 lg:h-[440px] rounded-[32px] overflow-hidden shadow-2xl ring-1 ring-white/15 transition-all">
            <img
              src="https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=85"
              alt="PetLet'scue Hero"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="md:hidden pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black via-black/70 to-transparent z-20" />
        </div>

        {/* ================================================================= */}
        {/* ฝั่งขวา (บนคอม) / ด้านล่าง (บนมือถือ): หัวข้อ + ฟอร์มเข้าสู่ระบบ     */}
        {/* ================================================================= */}
        <div className="relative z-30 w-full md:w-1/2 lg:w-[45%] max-w-md mx-auto px-6 pb-8 pt-2 md:py-0 flex flex-col items-center md:items-start justify-center">
          {/* โลโก้ + หัวข้อ */}
          <div className="flex items-center gap-3 mb-3">
            <div className="w-11 h-11 rounded-full bg-[#E60023] text-white flex items-center justify-center text-xl shadow-lg shrink-0">
              🐾
            </div>
            <span className="text-xl font-extrabold tracking-tight text-white">
              PetLet&apos;scue
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-snug text-white text-center md:text-left mb-2">
            มอบบ้านใหม่ให้เพื่อนสี่ขาที่คุณรัก
          </h1>

          <p className="text-gray-400 text-xs sm:text-sm text-center md:text-left mb-5">
            เข้าสู่ระบบเพื่อสำรวจน้องหมาน้องแมวหาบ้าน หรือแจ้งเหตุช่วยเหลือสัตว์
          </p>

          {/* ฟอร์มเข้าสู่ระบบ */}
          <form onSubmit={handleLogin} className="w-full space-y-3 mb-4">
            <div>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="อีเมล หรือ ชื่อผู้ใช้งาน (Username)"
                className="w-full bg-white text-gray-900 rounded-full px-5 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#E60023] transition"
              />
            </div>

            <div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="รหัสผ่าน"
                className="w-full bg-white text-gray-900 rounded-full px-5 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#E60023] transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#E60023] hover:bg-[#ad081b] text-white font-bold text-base py-3.5 rounded-full transition shadow-md disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
            </button>
          </form>

          {/* เส้นคั่น */}
          <div className="w-full flex items-center gap-3 my-2">
            <div className="h-px bg-white/15 flex-1" />
            <span className="text-xs text-gray-400">หรือ</span>
            <div className="h-px bg-white/15 flex-1" />
          </div>

          {/* ปุ่มเข้าสู่ระบบด้วย Google + ปุ่มลงทะเบียน */}
          <div className="w-full space-y-2.5 mt-2 mb-4">
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full bg-white hover:bg-gray-100 text-gray-900 font-bold text-sm py-3 rounded-full transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="text-red-600 font-extrabold">G</span>
              ดำเนินการต่อด้วย Google
            </button>

            <Link
              href="/register"
              className="block w-full text-center bg-[#333333] hover:bg-[#444444] text-white font-bold text-sm py-3 rounded-full transition"
            >
              ยังไม่มีบัญชี? ลงทะเบียนสมาชิกใหม่
            </Link>
          </div>

          {/* ข้อความเงื่อนไขและนโยบาย */}
          <p className="text-[11px] text-gray-400 leading-relaxed text-center md:text-left">
            หากดำเนินการต่อ จะหมายความว่าคุณยอมรับ{' '}
            <Link href="/policy" className="text-gray-200 underline hover:text-white">
              เงื่อนไขการให้บริการ
            </Link>{' '}
            และ{' '}
            <Link href="/policy" className="text-gray-200 underline hover:text-white">
              นโยบายส่วนบุคคลของเราแล้ว
            </Link>
          </p>
        </div>

      </div>
    </div>
  )
}