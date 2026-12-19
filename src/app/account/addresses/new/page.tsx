import { Suspense } from "react";
import { AddressFormPageContent } from "@/components/account/AddressFormPageContent";

export default function AddAddressPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center bg-eyoliz-ivory">
          <p className="text-sm text-eyoliz-black/50">Loading…</p>
        </div>
      }
    >
      <AddressFormPageContent mode="add" />
    </Suspense>
  );
}
