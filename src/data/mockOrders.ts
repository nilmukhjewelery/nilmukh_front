import type { Order } from "@/types/Auth";

export function createMockOrdersForUser(mobile: string): Order[] {
  return [
    {
      id: "EVZ-10482",
      mobile,
      date: "2026-03-28",
      status: "Delivered",
      items: [
        { productName: "Royal Gold Kada", quantity: 1, price: 899 },
        { productName: "Classic Chain Bracelet", quantity: 1, price: 1199 },
      ],
      total: 2098,
    },
    {
      id: "EVZ-10315",
      mobile,
      date: "2026-02-14",
      status: "Shipped",
      items: [{ productName: "Elegant Pearl Necklace", quantity: 1, price: 1499 }],
      total: 1499,
    },
    {
      id: "EVZ-10201",
      mobile,
      date: "2026-01-05",
      status: "Processing",
      items: [{ productName: "Heritage Kada", quantity: 1, price: 1399 }],
      total: 1399,
    },
  ];
}
