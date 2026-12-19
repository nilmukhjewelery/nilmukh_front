import { Suspense } from "react";
import { AddressFormPageContent } from "@/components/account/AddressFormPageContent";

type EditAddressPageProps = {
  params: Promise<{ addressId: string }>;
};

export default async function EditAddressPage({ params }: EditAddressPageProps) {
  const { addressId } = await params;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center bg-eyoliz-ivory">
          <p className="text-sm text-eyoliz-black/50">Loading…</p>
        </div>
      }
    >
      <AddressFormPageContent mode="edit" addressId={addressId} />
    </Suspense>
  );
}
