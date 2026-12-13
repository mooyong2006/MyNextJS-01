import { supabase } from './supabase'

// 1. ดึงสถิติจำนวนสัตว์ทั้งหมด / รอหาบ้าน / ได้บ้านแล้ว
export async function getAnimalStats() {
  const [
    { count: total },
    { count: available },
    { count: adopted },
  ] = await Promise.all([
    supabase.from('animal').select('*', { count: 'exact', head: true }),
    supabase.from('animal').select('*', { count: 'exact', head: true }).eq('status', 'available'),
    supabase.from('animal').select('*', { count: 'exact', head: true }).eq('status', 'adopted'),
  ])

  return {
    total: total || 0,
    available: available || 0,
    adopted: adopted || 0,
  }
}

// 2. ดึงรายการสัตว์หาบ้าน พร้อมชื่อผู้ลงประกาศ (รองรับตัวกรองหมวดหมู่ จังหวัด และจำนวนจำกัด)
export async function getAvailableAnimals({ species = 'ทั้งหมด', province = 'ทั้งหมด', limit = null } = {}) {
  let query = supabase
    .from('animal')
    .select('*, profile:created_by (full_name, username)')
    .eq('status', 'available')
    .order('created_at', { ascending: false })

  if (species && species !== 'ทั้งหมด') {
    query = query.eq('species', species)
  }

  if (province && province !== 'ทั้งหมด') {
    query = query.eq('province', province)
  }

  if (limit) {
    query = query.limit(limit)
  }

  const { data, error } = await query
  if (error) {
    console.error('Error fetching animals:', error.message)
    return []
  }
  return data || []
}

// 3. ดึงรายละเอียดสัตว์ 1 ตัวตาม ID พร้อมข้อมูลผู้ลงประกาศ
export async function getAnimalById(id) {
  const { data, error } = await supabase
    .from('animal')
    .select('*, profile:created_by (full_name, username)')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching animal detail:', error.message)
    return null
  }
  return data
}

// 4. ดึงข้อมูลผู้ใช้ปัจจุบันพร้อมโปรไฟล์ (avatar_url, full_name, username)
export async function getCurrentUserProfile() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { user: null, profile: null }

  const { data: profile } = await supabase
    .from('profile')
    .select('*')
    .eq('id', user.id)
    .single()

  return { user, profile: profile || null }
}

// 5. ส่งคำขอรับเลี้ยงสัตว์
export async function submitAdoptionRequest({ animalId, applicantId, reason }) {
  return await supabase.from('adoption_requests').insert([
    {
      animal_id: animalId,
      applicant_id: applicantId,
      reason,
      status: 'pending',
      reviewed_by: null,
    },
  ])
}

// 6. ฟังก์ชันกลางสำหรับอัปโหลดไฟล์รูปภาพขึ้น Storage
export async function uploadMediaFiles(files, folder = 'pets') {
  const uploadedUrls = []

  for (const file of files) {
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
    const filePath = `${folder}/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('animals-media')
      .upload(filePath, file)

    if (uploadError) throw uploadError

    const { data: urlData } = supabase.storage
      .from('animals-media')
      .getPublicUrl(filePath)

    uploadedUrls.push(urlData.publicUrl)
  }

  return uploadedUrls
}

// 7. สร้างประกาศหาบ้านใหม่ (ใช้ในหน้า CreateAnimalPage)
export async function createAnimalPost(formData, files, userId) {
  const uploadedUrls = await uploadMediaFiles(files, 'pets')

  const { error } = await supabase.from('animal').insert([
    {
      ...formData,
      images: uploadedUrls,
      created_by: userId,
    },
  ])

  if (error) throw error
}

// 8. ส่งคำขอความช่วยเหลือ (ใช้ในหน้า RescueRequestPage)
export async function submitRescueRequest(formData, files, userId) {
  const uploadedUrls = await uploadMediaFiles(files, 'rescue-requests')

  const { error } = await supabase.from('rescue_requests').insert([
    {
      ...formData,
      images: uploadedUrls,
      created_by: userId,
      status: 'pending',
    },
  ])

  if (error) throw error
}

// 9. แจ้งหลักฐานการบริจาค (ใช้ในหน้า DonatePage)
export async function submitDonation(formData, slipFile) {
  let slipUrl = ''

  if (slipFile) {
    const urls = await uploadMediaFiles([slipFile], 'slips')
    slipUrl = urls[0]
  }

  const { error } = await supabase.from('donations').insert([
    {
      donor_name: formData.donor_name.trim() || 'ผู้ไม่ประสงค์ออกนาม',
      amount: parseFloat(formData.amount),
      slip_url: slipUrl,
      message: formData.message,
      verified: false,
    },
  ])

  if (error) throw error
}

// --- ส่วนที่เพิ่มใหม่สำหรับอนุมัติคำขอรับเลี้ยง ---

// 10. ดึงรายการคำขอรับเลี้ยงที่ส่งเข้ามาหาสัตว์ที่เราเป็นผู้ลงประกาศ
export async function getIncomingAdoptionRequests(userId) {
  if (!userId) return []

  const { data: requests, error } = await supabase
    .from('adoption_requests')
    .select(`
      *,
      animal:animal_id!inner (
        id,
        name,
        images,
        species,
        status,
        created_by
      )
    `)
    .eq('animal.created_by', userId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching incoming adoption requests:', error.message)
    return []
  }

  if (!requests || requests.length === 0) return []

  // ดึงข้อมูลโปรไฟล์ผู้ขอรับเลี้ยงทั้งหมด
  const applicantIds = [...new Set(requests.map((r) => r.applicant_id).filter(Boolean))]
  let profileMap = {}

  if (applicantIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profile')
      .select('*')
      .in('id', applicantIds)

    if (profiles) {
      profileMap = Object.fromEntries(profiles.map((p) => [p.id, p]))
    }
  }

  return requests.map((req) => ({
    ...req,
    applicant: profileMap[req.applicant_id] || null,
  }))
}

// 11. อนุมัติหรือปฏิเสธคำขอรับเลี้ยง (ถ้าอนุมัติ จะเปลี่ยนสถานะสัตว์เป็น adopted อัตโนมัติ)
export async function reviewAdoptionRequest({ requestId, animalId, status, reviewerId }) {
  const { error: reqError } = await supabase
    .from('adoption_requests')
    .update({
      status,
      reviewed_by: reviewerId,
    })
    .eq('id', requestId)

  if (reqError) throw reqError

  if (status === 'approved' && animalId) {
    const { error: animalError } = await supabase
      .from('animal')
      .update({ status: 'adopted' })
      .eq('id', animalId)

    if (animalError) throw animalError

    // ปฏิเสธคำขออื่นที่ยังค้างพิจารณาของสัตว์ตัวเดียวกันโดยอัตโนมัติ
    await supabase
      .from('adoption_requests')
      .update({
        status: 'rejected',
        reviewed_by: reviewerId,
      })
      .eq('animal_id', animalId)
      .eq('status', 'pending')
      .neq('id', requestId)
  }
}