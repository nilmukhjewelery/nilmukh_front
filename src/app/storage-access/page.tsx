import type { Metadata } from "next";
import { StorageAccessRequired } from "@/components/shared/StorageAccessRequired";

export const metadata: Metadata = {
  title: "Allow site data | nilmukh",
  description:
    "Allow this browser to save site data so nilmukh can store your cookie choice, account, and cart.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function StorageAccessPage() {
  return <StorageAccessRequired />;
}
