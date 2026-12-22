import { redirect } from 'next/navigation'
import { getCurrentYear } from '@/lib/prospects'

export default function ProspectsPage() {
  redirect(`/prospects/${getCurrentYear()}`)
}
