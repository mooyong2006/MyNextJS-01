'use client'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function LocationMap({
  location,
  latitude,
  longitude,
  onSelectGPS, // ส่งฟังก์ชันนี้เข้ามาเฉพาะในหน้าฟอร์มที่มีปุ่มกดดึง GPS
  height = 'h-56',
}) {
  const [locating, setLocating] = useState(false)

  // ฟังก์ชันดึงพิกัด GPS ปัจจุบันจากอุปกรณ์
  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('เบราว์เซอร์ของคุณไม่รองรับการดึงพิกัด GPS')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude
        const lng = pos.coords.longitude
        if (onSelectGPS) onSelectGPS(lat, lng)
        toast.success('ดึงพิกัด GPS ปัจจุบันเรียบร้อยแล้ว!')
        setLocating(false)
      },
      () => {
        toast.error('ไม่สามารถเข้าถึงตำแหน่งได้ กรุณาเปิดสิทธิ์ Location ในเบราว์เซอร์')
        setLocating(false)
      },
      { enableHighAccuracy: true }
    )
  }

  // เช็กว่ามีพิกัดตัวเลข (lat, lng) หรือไม่
  const hasCoords = Boolean(latitude && longitude)
  const query = hasCoords
    ? `${latitude},${longitude}`
    : location?.trim()
    ? encodeURIComponent(location.trim())
    : ''

  const zoom = hasCoords ? 17 : 15
  const mapUrl = query
    ? `https://maps.google.com/maps?q=${query}&t=&z=${zoom}&ie=UTF8&iwloc=&output=embed`
    : ''
  const externalUrl = query
    ? `https://www.google.com/maps/search/?api=1&query=${query}`
    : ''

  return (
    <div className="space-y-2.5">
      {/* แสดงปุ่มดึง GPS เฉพาะในหน้าฟอร์มที่ส่ง onSelectGPS เข้ามา */}
      {onSelectGPS && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">
            {hasCoords
              ? `✓ บันทึกพิกัดแม่นยำแล้ว (${Number(latitude).toFixed(6)}, ${Number(longitude).toFixed(6)})`
              : 'กดปุ่มเพื่อจับพิกัด GPS ตรงจุดที่อยู่ปัจจุบัน'}
          </span>
          <button
            type="button"
            onClick={handleGetCurrentLocation}
            disabled={locating}
            className="text-xs font-semibold bg-red-50 hover:bg-red-100 dark:bg-red-500/15 dark:hover:bg-red-500/25 text-red-600 dark:text-red-400 px-4 py-2 rounded-full transition cursor-pointer"
          >
            {locating ? 'กำลังค้นหาพิกัด GPS...' : '📍 ใช้ตำแหน่ง GPS ปัจจุบัน'}
          </button>
        </div>
      )}

      {/* แสดงกรอบแผนที่ Google Maps */}
      {query && (
        <div className="w-full rounded-[24px] overflow-hidden border border-gray-200 dark:border-white/10 shadow-sm bg-gray-100 dark:bg-neutral-800 transition-colors duration-300">
          <div className={`w-full ${height}`}>
            <iframe
              title="แผนที่ Google Maps"
              src={mapUrl}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="px-4 py-2.5 bg-white/90 dark:bg-zinc-900 flex items-center justify-between text-xs border-t border-gray-100 dark:border-white/10">
            <span className="text-gray-600 dark:text-gray-300 truncate">
              📍 {location || `${Number(latitude).toFixed(5)}, ${Number(longitude).toFixed(5)}`}
            </span>
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-red-600 dark:text-red-400 font-semibold hover:underline shrink-0 ml-2"
            >
              เปิดนำทางใน Google Maps ↗
            </a>
          </div>
        </div>
      )}
    </div>
  )
}