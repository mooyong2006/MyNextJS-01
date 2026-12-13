'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import DirectChatBox from '@/components/DirectChatBox'

export default function MessagesPage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [conversations, setConversations] = useState([])
  const [selectedChat, setSelectedChat] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadConversations = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      setUser(user)

      // ดึงข้อความทั้งหมดที่เราเป็นผู้ส่งหรือผู้รับ พร้อมชื่อสัตว์และชื่อคู่สนทนา
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          animal:animal_id (id, name, images),
          sender:sender_id (id, full_name, username),
          receiver:receiver_id (id, full_name, username)
        `)
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false })

      if (!error && data) {
        // จัดกลุ่มห้องแชทตาม (animal_id + คู่สนทนา) ไม่ให้ซ้ำกัน
        const chatMap = new Map()
        data.forEach((msg) => {
          const isMeSender = msg.sender_id === user.id
          const partner = isMeSender ? msg.receiver : msg.sender
          if (!partner || !msg.animal) return

          const key = `${msg.animal.id}-${partner.id}`
          if (!chatMap.has(key)) {
            const partnerName =
              partner.full_name || (partner.username ? `@${partner.username}` : 'ผู้ใช้งานทั่วไป')
            chatMap.set(key, {
              key,
              animalId: msg.animal.id,
              animalName: msg.animal.name,
              animalImg: msg.animal.images?.[0] || '',
              partnerId: partner.id,
              partnerName,
              lastMessage: msg.content,
              updatedAt: msg.created_at,
            })
          }
        })

        const list = Array.from(chatMap.values())
        setConversations(list)
        if (list.length > 0) setSelectedChat(list[0])
      }
      setLoading(false)
    }

    loadConversations()
  }, [router])

  if (loading) {
    return <div className="text-center py-24 text-gray-500 dark:text-gray-400">กำลังโหลดกล่องข้อความ...</div>
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Let'scueMessages</h1>

      {conversations.length === 0 ? (
        <div className="text-center py-20 bg-white/80 dark:bg-zinc-900 rounded-[32px] border border-gray-200 dark:border-white/10 text-gray-500 dark:text-gray-400">
          ยังไม่มีข้อความพูดคุยในขณะนี้
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* รายชื่อห้องแชทฝั่งซ้าย */}
          <div className="bg-white dark:bg-zinc-900 rounded-[28px] border border-gray-200 dark:border-white/10 p-3 space-y-2 h-fit">
            {conversations.map((chat) => {
              const isSelected = selectedChat?.key === chat.key
              return (
                <button
                  key={chat.key}
                  onClick={() => setSelectedChat(chat)}
                  className={`w-full text-left p-3 rounded-2xl flex items-center gap-3 transition cursor-pointer ${
                    isSelected
                      ? 'bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30'
                      : 'hover:bg-gray-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  <img
                    src={chat.animalImg || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=200&q=80'}
                    alt={chat.animalName}
                    className="w-12 h-12 rounded-xl object-cover shrink-0 bg-gray-200"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                      {chat.partnerName}
                    </p>
                    <p className="text-[11px] font-semibold text-red-600 dark:text-red-400 truncate">
                      เรื่อง: น้อง{chat.animalName}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                      {chat.lastMessage}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>

          {/* หน้าต่างแชทฝั่งขวา */}
          <div className="md:col-span-2">
            {selectedChat && (
              <DirectChatBox
                key={selectedChat.key}
                animalId={selectedChat.animalId}
                receiverId={selectedChat.partnerId}
                receiverName={`${selectedChat.partnerName} (น้อง${selectedChat.animalName})`}
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}