import { redirect } from "next/navigation";
// import type { Metadata } from "next";
// import { Suspense } from "react";
// import { CheckoutPageContent } from "@/components/checkout/CheckoutPageContent";
//
// export const metadata: Metadata = {
//   title: "Checkout | nilmukh",
//   description: "Secure checkout at nilmukh.",
//   robots: {
//     index: false,
//     follow: false,
//   },
// };
//
// export default function CheckoutPage() {
//   return (
//     <Suspense
//       fallback={
//         <div className="flex min-h-[50vh] items-center justify-center bg-eyoliz-ivory">
//           <p className="text-sm text-eyoliz-black/50">Loading…</p>
//         </div>
//       }
//     >
//       <CheckoutPageContent />
//     </Suspense>
//   );
// }

export default function CheckoutPage() {
  redirect("/cart");
}
