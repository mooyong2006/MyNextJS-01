'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import ThemeToggle from '@/components/ThemeToggle'
import toast from 'react-hot-toast'

export default function Navbar() {
  const [user, setUser] = useState(null)
  const [avatarUrl, setAvatarUrl] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const fetchUserAndAvatar = async (currentUser) => {
      setUser(currentUser)
      if (currentUser) {
        const { data } = await supabase
          .from('profile')
          .select('avatar_url')
          .eq('id', currentUser.id)
          .single()
        setAvatarUrl(data?.avatar_url || '')
      } else {
        setAvatarUrl('')
      }
    }

    const initUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      await fetchUserAndAvatar(user)
    }
    initUser()

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      fetchUserAndAvatar(session?.user ?? null)
    })

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [])

  // ปิดเมนูมือถืออัตโนมัติเมื่อเปลี่ยนหน้า
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    toast.success('ออกจากระบบเรียบร้อยแล้ว')
    router.push('/')
    router.refresh()
  }

  const navLinks = [
    { href: '/animals', label: 'สัตว์หาบ้าน' },
    { href: '/rescue', label: 'แจ้งเหตุสัตว์เจ็บ' },
    { href: '/donate', label: 'ร่วมบริจาค' },
  ]

  const isprofileActive = pathname === '/profile' || pathname === '/profile'

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-gray-200 dark:border-white/10 transition-colors duration-300">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* โลโก้ + เมนูหลักฝั่งซ้าย */}
        <div className="flex items-center gap-6">
          <Link href="/animals" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-full bg-red-600 flex items-center justify-center text-white font-bold shadow-sm">
              🐾
            </div>
            <span className="text-lg font-extrabold tracking-tight text-gray-900 dark:text-white">
              PetLet&apos;scue
            </span>
          </Link>

          {/* เมนูหลัก (Desktop) */}
          <div className="hidden md:flex items-center gap-1.5">
            {navLinks.map((link) => {
              const isActive = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
                    isActive
                      ? 'bg-red-600 text-white shadow-sm'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </div>
        </div>

        {/* ปุ่มเครื่องมือฝั่งขวา */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <ThemeToggle />

          {user ? (
            <>
              {/* ปุ่มกล่องข้อความ Direct Message */}
              <Link
                href="/messages"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition ${
                  pathname === '/messages'
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/15 text-gray-800 dark:text-gray-100'
                }`}
              >
                <span>💬</span>
                <span className="hidden sm:inline">ข้อความ</span>
              </Link>

              {/* ปุ่มลงประกาศ (ชี้ไปที่ /animals/create ตามโฟลเดอร์จริง) */}
              <Link
                href="/animals/create"
                className={`text-xs font-semibold px-3.5 sm:px-4 py-2 rounded-full transition ${
                  pathname === '/animals/create'
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/15 text-gray-900 dark:text-white'
                }`}
              >
                + ลงประกาศ
              </Link>

              {/* ปุ่มไปหน้า Dashboard */}
              <Link
                href="/dashboard"
                className={`hidden xl:inline-flex items-center px-3.5 py-2 rounded-full text-xs font-semibold transition ${
                  pathname === '/dashboard'
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10'
                }`}
              >
                แดชบอร์ด
              </Link>

              {/* รูปโปรไฟล์ไปหน้า profile */}
              <Link
                href="/profile"
                title="โปรไฟล์ของฉัน"
                className={`w-9 h-9 rounded-full overflow-hidden flex items-center justify-center text-white text-xs font-bold shrink-0 transition ${
                  isprofileActive
                    ? 'ring-2 ring-red-600 bg-red-600'
                    : 'bg-gray-900 dark:bg-neutral-800 border border-gray-200 dark:border-white/15'
                }`}
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt="โปรไฟล์" className="w-full h-full object-cover" />
                ) : (
                  '👤'
                )}
              </Link>

              {/* ปุ่มออกจากระบบ (Desktop) */}
              <button
                onClick={handleLogout}
                className="hidden lg:inline-block text-xs font-semibold text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 px-2.5 py-2 transition cursor-pointer"
              >
                ออกจากระบบ
              </button>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/login"
                className="text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10 px-4 py-2 rounded-full transition"
              >
                เข้าสู่ระบบ
              </Link>
              <Link
                href="/register"
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2 rounded-full transition shadow-sm"
              >
                สมัครสมาชิก
              </Link>
            </div>
          )}

          {/* ปุ่ม Hamburger (Mobile) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="เปิดเมนู"
            className="md:hidden w-9 h-9 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center text-gray-800 dark:text-white cursor-pointer"
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* เมนูเลื่อนลงสำหรับมือถือ (Mobile Dropdown) */}
      {mobileMenuOpen && (
        <div className="md:hidden px-4 pt-2 pb-4 space-y-1.5 bg-white dark:bg-zinc-950 border-t border-gray-100 dark:border-white/10">
          {navLinks.map((link) => {
            const isActive = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`block px-4 py-2.5 rounded-2xl text-sm font-semibold transition ${
                  isActive
                    ? 'bg-red-600 text-white'
                    : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10'
                }`}
              >
                {link.label}
              </Link>
            )
          })}

          {user ? (
            <>
              <Link
                href="/animals/create"
                className="block px-4 py-2.5 rounded-2xl text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10"
              >
                ➕ ลงประกาศหาบ้าน
              </Link>
              <Link
                href="/messages"
                className="block px-4 py-2.5 rounded-2xl text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10"
              >
                💬 กล่องข้อความ
              </Link>
              <Link
                href="/dashboard"
                className="block px-4 py-2.5 rounded-2xl text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10"
              >
                📊 แดชบอร์ดของฉัน
              </Link>
              <Link
                href="/profile"
                className="block px-4 py-2.5 rounded-2xl text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10"
              >
                👤 โปรไฟล์ของฉัน
              </Link>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2.5 rounded-2xl text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 cursor-pointer"
              >
                ออกจากระบบ
              </button>
            </>
          ) : (
            <div className="pt-2 flex gap-2">
              <Link
                href="/login"
                className="flex-1 text-center py-2.5 rounded-full text-xs font-semibold bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-white"
              >
                เข้าสู่ระบบ
              </Link>
              <Link
                href="/register"
                className="flex-1 text-center py-2.5 rounded-full text-xs font-semibold bg-red-600 text-white"
              >
                สมัครสมาชิก
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}