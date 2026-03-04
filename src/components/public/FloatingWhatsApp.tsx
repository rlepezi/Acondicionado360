import { MessageCircle } from 'lucide-react'

const WHATSAPP_GREEN = '#25D366'

interface FloatingWhatsAppProps {
  waUrl: string
}

export function FloatingWhatsApp({ waUrl }: FloatingWhatsAppProps) {
  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-all hover:scale-110 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 md:h-16 md:w-16"
      style={{ backgroundColor: WHATSAPP_GREEN }}
      aria-label="Contactar por WhatsApp"
    >
      <MessageCircle size={28} className="text-white md:h-8 md:w-8" />
    </a>
  )
}
