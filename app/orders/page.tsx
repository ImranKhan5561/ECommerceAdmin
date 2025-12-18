"use client";

import { useEffect, useState } from "react";
import { getCable } from "@/lib/cable";
import type { Order } from "@/lib/types";
import StatusBadge from "@/components/StatusBadge";
import PaymentBadge from "@/components/PaymentBadge";
export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  // Initial fetch
  useEffect(() => {
    fetch("http://localhost:3000/admin/orders", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        Accept: "application/json",
      },
    })
      .then((res) => res.json())
      .then((data) => {
        console.log("ORDERS RESPONSE 👉", data);
        setOrders(data);
      })
      .catch(console.error);
  }, []);

  // WebSocket subscription
  useEffect(() => {
    const cable = getCable();
    if (!cable) return;

    const subscription = cable.subscriptions.create(
      { channel: "Admin::OrdersChannel" },
      {
        connected() {
          console.log("✅ Admin Orders connected");
        },
        rejected() {
          console.log("🚫 Admin Orders rejected");
        },
        received(data: { event: string; order: Order }) {
          console.log("📦 Order event:", data);

          setOrders((prev) => {
            if (!Array.isArray(prev)) return [data.order];

            if (data.event === "order_created") {
              return [data.order, ...prev];
            }

            if (data.event === "order_updated") {
              return prev.map((o) => (o.id === data.order.id ? data.order : o));
            }

            return prev;
          });
        },
      }
    );

    return () => {
      cable.subscriptions.remove(subscription);
    };
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-6">Orders</h1>

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-3">Order #</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Status</th>
              <th className="p-3">Payment</th>
              <th className="p-3">Total</th>
              <th className="p-3">Date</th>
             
            </tr>
          </thead>

          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-t">
                <td className="p-3 font-medium">{order.order_number}</td>

                <td className="p-3">{order.user?.email ?? "Guest"}</td>

                <td className="p-3">
                  <StatusBadge status={order.status} />
                </td>

                <td className="p-3">
                  <PaymentBadge status={order.payment_status} />
                </td>

                <td className="p-3 font-semibold">${order.total_amount}</td>

                <td className="p-3 text-gray-500">
                  {new Date(order.created_at).toLocaleString()}
                </td>
                <td>
      
                </td>
              </tr>
              
              
            ))}
   
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-gray-400">
                  No orders yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
