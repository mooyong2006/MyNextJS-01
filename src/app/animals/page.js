'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getAvailableAnimals, getAnimalStats } from '@/lib/petService'
import { THAI_PROVINCES } from '@/lib/provinces'

export default function AnimalsPage() {
  const [animals, setAnimals] = useState([])
  const [stats, setStats] = useState({ total: 0, available: 0, adopted: 0 })
  const [speciesFilter, setSpeciesFilter] = useState('ทั้งหมด')
  const [provinceFilter, setProvinceFilter] = useState('ทั้งหมด')
  const [loading, setLoading] = useState(true)

  // 1. ดึงข้อมูลสถิติทั้งหมดครั้งเดียวตอนโหลดหน้า
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const statsData = await getAnimalStats()
        setStats(statsData)
      } catch (error) {
        console.error('ดึงข้อมูลสถิติไม่สำเร็จ:', error)
      }
    }
    fetchStats()
  }, [])

  // 2. ดึงรายการสัตว์หาบ้านตามตัวกรองชนิดสัตว์และจังหวัด
  useEffect(() => {
    const fetchAnimals = async () => {
      setLoading(true)
      try {
        const data = await getAvailableAnimals({
          species: speciesFilter,
          province: provinceFilter,
        })
        setAnimals(data)
      } catch (error) {
        console.error('ดึงข้อมูลสัตว์ไม่สำเร็จ:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAnimals()
  }, [speciesFilter, provinceFilter])

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-8">
      {/* แถบการ์ดข้อมูลสถิติ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md p-5 rounded-[24px] border border-gray-200 dark:border-white/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">สัตว์ในระบบทั้งหมด</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white mt-1">
              {stats.total} <span className="text-sm font-medium text-gray-500 dark:text-gray-400">ตัว</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-white/10 flex items-center justify-center text-2xl">
            🐾
          </div>
        </div>

        <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md p-5 rounded-[24px] border border-gray-200 dark:border-white/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">กำลังรอคอยบ้านใหม่</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-red-600 dark:text-red-500 mt-1">
              {stats.available} <span className="text-sm font-medium text-gray-500 dark:text-gray-400">ตัว</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-500/10 flex items-center justify-center text-2xl">
            🏠
          </div>
        </div>

        <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md p-5 rounded-[24px] border border-gray-200 dark:border-white/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">ได้บ้านที่อบอุ่นแล้ว</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
              {stats.adopted} <span className="text-sm font-medium text-gray-500 dark:text-gray-400">ตัว</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-2xl">
            ❤️
          </div>
        </div>
      </div>

      {/* ส่วนหัวข้อและตัวกรอง (ชนิดสัตว์ + จังหวัด) */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">น้องๆ รอคอยบ้านใหม่</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            เลือกดูและติดต่อรับอุปการะน้องหมาน้องแมวได้ฟรี
          </p>
        </div>

        {/* กลุ่มตัวกรองฝั่งขวา */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* ปุ่มตัวกรองชนิดสัตว์ */}
          <div className="flex gap-1.5 bg-white/80 dark:bg-white/10 backdrop-blur-md p-1.5 rounded-full border border-gray-200 dark:border-white/10 shadow-xs">
            {['ทั้งหมด', 'สุนัข', 'แมว', 'อื่นๆ'].map((type) => (
              <button
                key={type}
                onClick={() => setSpeciesFilter(type)}
                className={`px-4 sm:px-5 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                  speciesFilter === type
                    ? 'bg-red-600 text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-white/10'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {/* แถบเลือกจังหวัด (Dropdown) */}
          <div className="relative">
            <select
              value={provinceFilter}
              onChange={(e) => setProvinceFilter(e.target.value)}
              aria-label="เลือกจังหวัด"
              className="appearance-none bg-white/90 dark:bg-zinc-900 text-gray-900 dark:text-white text-xs font-semibold pl-4 pr-9 py-3 rounded-full border border-gray-200 dark:border-white/10 shadow-xs focus:outline-none focus:border-red-500 transition cursor-pointer"
            >
              <option value="ทั้งหมด">📍 ทุกจังหวัด</option>
              {THAI_PROVINCES.map((prov) => (
                <option key={prov} value={prov}>
                  {prov}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]">
              ▼
            </span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-24 text-gray-500 dark:text-gray-400">กำลังโหลดข้อมูลน้องๆ...</div>
      ) : animals.length === 0 ? (
        <div className="text-center py-24 bg-white/60 dark:bg-white/5 rounded-[32px] text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-white/10">
          ยังไม่มีข้อมูลสัตว์หาบ้านในเงื่อนไขที่เลือก
        </div>
      ) : (
        /* Masonry Layout แบบ Pinterest */
        <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-4 space-y-4">
          {animals.map((animal) => (
            <Link
              key={animal.id}
              href={`/animals/${animal.id}`}
              className="block break-inside-avoid group relative mb-4"
            >
              <div className="relative rounded-[24px] overflow-hidden bg-gray-200 dark:bg-gray-800 shadow-lg">
                {animal.images && animal.images[0] ? (
                  <img
                    src={animal.images[0]}
                    alt={animal.name}
                    className="w-full h-auto object-cover transition duration-300 group-hover:scale-105 group-hover:brightness-75"
                  />
                ) : (
                  <div className="w-full h-56 flex items-center justify-center text-gray-500 text-sm">
                    ไม่มีรูปภาพ
                  </div>
                )}

                <span className="absolute top-3 left-3 bg-black/50 backdrop-blur-md text-white text-[11px] font-semibold px-3 py-1 rounded-full">
                  {animal.species}
                </span>

                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition duration-200">
                  <span className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-full shadow-md">
                    ดูรายละเอียด
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition duration-200 flex justify-between items-center">
                  <span className="bg-white/90 backdrop-blur-md text-gray-900 text-[11px] font-semibold px-3 py-1 rounded-full truncate max-w-[85%]">
                    📍 {animal.province}
                  </span>
                </div>
              </div>

              <div className="mt-2 px-1">
                <h2 className="text-sm font-bold text-gray-900 dark:text-white truncate group-hover:text-red-600 dark:group-hover:text-red-400 transition">
                  {animal.name}
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {animal.breed} • เพศ{animal.gender}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}