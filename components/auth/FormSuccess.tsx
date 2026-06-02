export function FormSuccess({ message }: { message?: string | null }) {
  if (!message) return null
  return (
    <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
      {message}
    </p>
  )
}
