export interface CreatorPost {
  id: string
  title: string
  status: 'draft' | 'scheduled' | 'published'
  scheduledAt?: string
}
