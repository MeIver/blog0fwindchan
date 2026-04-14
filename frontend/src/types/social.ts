export interface Announcement {
  id: number
  title: string
  content: string
  type: 'info' | 'warning' | 'success' | 'error'
  is_active: boolean
  start_date: string | null
  end_date: string | null
  created_at: string
  sort_order: number
}

export interface Moment {
  id: number
  content: string
  images: string[] | null
  mood: string | null
  location: string | null
  is_public: boolean
  created_at: string
}

export interface FriendLinkRequest {
  id: number
  name: string
  url: string
  avatar: string | null
  desc: string | null
  email: string | null
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
  reviewed_at: string | null
  note: string | null
}
