import { createConsumer } from "@rails/actioncable"

let cable: ReturnType<typeof createConsumer> | null = null

export function getCable() {
  if (typeof window === "undefined") return null

  if (!cable) {
    const token = localStorage.getItem("auth_token")

    const url = `ws://localhost:3000/cable${
      token ? `?token=${token}` : ""
    }`

    console.log("🔌 Connecting to Cable:", url)

    cable = createConsumer(url)
  }

  return cable
}

