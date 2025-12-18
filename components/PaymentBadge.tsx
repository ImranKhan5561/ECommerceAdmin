export default function PaymentBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    unpaid: "bg-gray-100 text-gray-700",
    paid: "bg-green-100 text-green-800",
    failed: "bg-red-100 text-red-800"
  }

  return (
    <span className={`px-2 py-1 rounded text-xs ${map[status] ?? ""}`}>
      {status}
    </span>
  )
}
