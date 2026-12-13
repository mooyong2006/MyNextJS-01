import Link from 'next/link'

export default function AnimalCard({ animal }) {
  const coverImage =
    animal.images && animal.images.length > 0
      ? animal.images[0]
      : 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80'

  // ดึงชื่อผู้ลงประกาศจากข้อมูลที่ JOIN มา (แสดงชื่อเต็มก่อน ถ้าไม่มีให้แสดง @username)
  const ownerName =
    animal.profile?.full_name ||
    (animal.profile?.username ? `@${animal.profile.username}` : 'ผู้ใช้งานทั่วไป')

  // ตัวอักษรย่อตัวแรกสำหรับไอคอนโปรไฟล์
  const ownerInitial = ownerName.replace('@', '').charAt(0).toUpperCase()

  return (
    <div className="break-inside-avoid mb-4 group relative rounded-2xl overflow-hidden bg-gray-100 shadow-sm hover:shadow-xl transition-all duration-300">
      <Link href={`/animals/${animal.id}`} className="block relative"> {/* รูปภาพแสดงสัดส่วนจริง (Masonry) */} <img src={coverImage} alt={animal.name} className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500 ease-out" />  {/* เลเยอร์สีดำจางๆ โผล่ตอนเอาเมาส์ชี้ (Hover Overlay แบบ Pinterest) */} <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-4 flex flex-col justify-between"> {/* แถบบน: ป้ายชนิดสัตว์ + ปุ่ม Action สีแดง/ส้มแบบปุ่ม Save ของ Pinterest */} <div className="flex justify-between items-center"> <span className="bg-black/50 backdrop-blur-md text-white text-xs font-medium px-3 py-1.5 rounded-full"> {animal.species} </span> <span className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-2 rounded-full shadow-md transition"> ขอรับเลี้ยง </span> </div>  {/* แถบล่าง: ชื่อและพิกัดจังหวัด */} <div className="text-white"> <h3 className="text-lg font-bold leading-tight">{animal.name}</h3> <p className="text-xs text-gray-200 mt-0.5"> 📍 {animal.province} • เพศ{animal.gender} ({animal.age_group}) </p> </div> </div> </Link>  {/* แถบข้อมูลย่อใต้รูป */} <div className="p-3 bg-white"> <div className="flex items-center justify-between gap-2"> <div className="min-w-0"> <Link href={`/animals/${animal.id}`}
              className="font-bold text-gray-800 hover:text-orange-600 text-sm block truncate"
            >
              {animal.name}
            </Link>
            <p className="text-xs text-gray-500 truncate">
              {animal.province} • {animal.breed || animal.species}
            </p>
          </div>
          <span className="shrink-0 text-xs bg-orange-50 text-orange-700 font-medium px-2.5 py-1 rounded-full">
            {animal.age_group}
          </span>
        </div>

        {/* 👇 ส่วนแสดงชื่อผู้ลงประกาศสไตล์ Pinterest */}
        <div className="flex items-center gap-2 mt-2.5 pt-2 border-t border-gray-100">
          <div className="w-5 h-5 rounded-full bg-gray-900 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
            {ownerInitial}
          </div>
          <span className="text-xs text-gray-600 font-medium truncate">
            {ownerName}
          </span>
        </div>
      </div>
    </div>
  )
}