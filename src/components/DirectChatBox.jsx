'use client'
import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import toast from 'react-hot-toast'

export default function DirectChatBox({ animalId, receiverId, receiverName }) {
  const [user, setUser] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    let channel

    const initChat = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user || !receiverId) return
      setUser(user)

      // 1. ดึงประวัติแชทเก่าของเคสนี้ระหว่างเรา 2 คน
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('animal_id', animalId)
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${receiverId}),and(sender_id.eq.${receiverId},receiver_id.eq.${user.id})`)
        .order('created_at', { ascending: true })

      setMessages(data || [])

      // 2. ฟังข้อความใหม่แบบ Real-time
      channel = supabase
        .channel(`chat-${animalId}-${user.id}-${receiverId}`)
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'messages', filter: `animal_id=eq.${animalId}` },
          (payload) => {
            const msg = payload.new
            const isOurChat =
              (msg.sender_id === user.id && msg.receiver_id === receiverId) ||
              (msg.sender_id === receiverId && msg.receiver_id === user.id)

            if (isOurChat) {
              setMessages((prev) => [...prev, msg])
            }
          }
        )
        .subscribe()
    }

    initChat()
    return () => {
      if (channel) supabase.removeChannel(channel)
    }
  }, [animalId, receiverId])

  // เลื่อนลงล่างสุดอัตโนมัติเมื่อมีข้อความใหม่
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !user) return

    setSending(true)
    const { error } = await supabase.from('messages').insert([
      {
        animal_id: animalId,
        sender_id: user.id,
        receiver_id: receiverId,
        content: newMessage.trim(),
      },
    ])

    if (error) {
      toast.error('ส่งข้อความไม่สำเร็จ: ' + error.message)
    } else {
      setNewMessage('')
    }
    setSending(false)
  }

  if (!user) return null

  return (
    <div className="bg-gray-50 dark:bg-neutral-800/80 border border-gray-200 dark:border-white/10 rounded-[24px] overflow-hidden flex flex-col h-80">
      {/* หัวข้อกล่องแชท */}
      <div className="px-4 py-3 bg-white dark:bg-zinc-900 border-b border-gray-100 dark:border-white/10 flex items-center justify-between">
        <span className="text-xs font-bold text-gray-900 dark:text-white">
            {receiverName || 'คู่สนทนา'}
        </span>
        <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">● ออนไลน์</span>
      </div>

      {/* พื้นที่แสดงข้อความ */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
        {messages.length === 0 ? (
          <p className="text-center text-xs text-gray-400 my-auto pt-12">
            เริ่มต้นทักทายสอบถามข้อมูลน้องได้เลยครับ
          </p>
        ) : (
          messages.map((msg) => {
            const isMe = msg.sender_id === user.id
            return (
              <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[78%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed ${
                    isMe
                      ? 'bg-red-600 text-white rounded-br-sm'
                      : 'bg-white dark:bg-zinc-900 text-gray-800 dark:text-gray-100 border border-gray-200 dark:border-white/10 rounded-bl-sm'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* ช่องพิมพ์ส่งข้อความ */}
      <form onSubmit={handleSend} className="p-2.5 bg-white dark:bg-zinc-900 border-t border-gray-100 dark:border-white/10 flex gap-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="พิมพ์ข้อความ..."
          className="flex-1 text-xs px-4 py-2.5 rounded-full focus:outline-none"
        />
        <button
          type="submit"
          disabled={sending || !newMessage.trim()}
          className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2 rounded-full transition disabled:opacity-40 cursor-pointer"
        >
          ส่ง
        </button>
      </form>
    </div>
  )
}