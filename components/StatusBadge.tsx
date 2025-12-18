export default function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending_payment: "bg-yellow-100 text-yellow-800",
    confirmed: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
    shipped: "bg-blue-100 text-blue-800"
  }

  return (
    <span className={`px-2 py-1 rounded text-xs ${map[status] ?? "bg-gray-100"}`}>
      {status.replace("_", " ")}
    </span>
  )
}
