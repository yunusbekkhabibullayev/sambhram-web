import { notFound } from 'next/navigation'

// Mavjud bo'lmagan manzillar til layouti ichidagi 404 sahifasiga tushadi.
export default function CatchAll() {
  notFound()
}
