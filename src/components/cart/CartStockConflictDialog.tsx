"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Minus, Plus, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCart } from "@/provider/CartProvider";
import type { CartStockConflict } from "@/lib/cartStockConflict";
import { cn } from "@/lib/utils";
import {
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
} from "@/components/products/productJewelShape";

type Draft = { quantity: number; remove: boolean };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conflicts: CartStockConflict[];
  /** After Save applies cart updates (stay on checkout / retry). */
  onSaved?: () => void | Promise<void>;
};

function rowKey(row: CartStockConflict) {
  return `${row.productId}:${row.boxQuantity || 0}`;
}

export function CartStockConflictDialog({
  open,
  onOpenChange,
  conflicts,
  onSaved,
}: Props) {
  const { updateQuantity, removeFromCart, isLoading } = useCart();
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    const next: Record<string, Draft> = {};
    for (const row of conflicts) {
      next[rowKey(row)] = {
        quantity: row.available > 0 ? row.available : 0,
        remove: row.available <= 0,
      };
    }
    setDrafts(next);
  }, [open, conflicts]);

  const rows = useMemo(() => conflicts, [conflicts]);
  const busy = isLoading || saving;

  const setQty = (key: string, quantity: number, available: number) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: {
        remove: false,
        quantity: Math.max(1, Math.min(available, quantity)),
      },
    }));
  };

  const markRemove = (key: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: { quantity: 0, remove: true },
    }));
  };

  const handleSave = async () => {
    if (busy) return;
    setSaving(true);
    try {
      for (const row of rows) {
        const key = rowKey(row);
        const draft = drafts[key];
        if (!draft) continue;

        if (draft.remove || draft.quantity < 1 || row.available <= 0) {
          await removeFromCart(row.productId, row.boxQuantity || undefined);
          continue;
        }

        if (draft.quantity !== row.quantity) {
          await updateQuantity(
            row.productId,
            draft.quantity,
            row.boxQuantity || undefined,
          );
        }
      }
      await onSaved?.();
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="z-[200] max-h-[85vh] overflow-y-auto sm:max-w-md"
        showCloseButton
      >
        <DialogHeader>
          <DialogTitle>Update cart stock</DialogTitle>
          <DialogDescription>
          Adjust quantities to available stock and save your cart to continue checkout.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2.5">
          {rows.map((row) => {
            const key = rowKey(row);
            const draft = drafts[key] ?? {
              quantity: row.available,
              remove: row.available <= 0,
            };
            const out = row.available <= 0;

            return (
              <article
                key={key}
                className={cn(
                  "flex gap-2.5 border border-eyoliz-beige/80 bg-eyoliz-ivory/60 p-2.5",
                  draft.remove && "opacity-60",
                  PRODUCT_JEWEL_SHAPE_MD,
                )}
              >
                <div
                  className={cn(
                    "relative size-14 shrink-0 overflow-hidden bg-eyoliz-white",
                    PRODUCT_JEWEL_SHAPE_SM,
                  )}
                >
                  {row.image ? (
                    <Image
                      src={row.image}
                      alt={row.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  ) : null}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-[12px] font-medium text-eyoliz-black">
                    {row.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-eyoliz-black/55">
                    In cart: {row.quantity}
                    {row.boxQuantity > 0 ? ` × pack ${row.boxQuantity}` : ""}
                    {" · "}
                    {out ? (
                      <span className="font-medium text-red-600">Out of stock</span>
                    ) : (
                      <span className="font-medium text-amber-700">
                        Available: {row.available}
                      </span>
                    )}
                  </p>

                  {draft.remove ? (
                    <p className="mt-2 text-[11px] font-medium text-red-600">
                      Will be removed on save
                    </p>
                  ) : (
                    <div className="mt-2 flex items-center gap-2">
                      {!out ? (
                        <>
                          {draft.quantity > 1 ? (
                            <button
                              type="button"
                              disabled={busy}
                              aria-label="Decrease quantity"
                              onClick={() =>
                                setQty(key, draft.quantity - 1, row.available)
                              }
                              className={cn(
                                "inline-flex size-8 items-center justify-center border border-eyoliz-beige bg-eyoliz-white disabled:opacity-40",
                                PRODUCT_JEWEL_SHAPE_SM,
                              )}
                            >
                              <Minus className="size-3.5" strokeWidth={1.5} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={busy}
                              aria-label={`Remove ${row.name}`}
                              onClick={() => markRemove(key)}
                              className={cn(
                                "inline-flex size-8 items-center justify-center border border-eyoliz-beige bg-eyoliz-white text-red-500 hover:bg-red-50 disabled:opacity-50",
                                PRODUCT_JEWEL_SHAPE_SM,
                              )}
                            >
                              <Trash2 className="size-3.5" strokeWidth={1.5} />
                            </button>
                          )}
                          <span className="min-w-8 text-center text-sm font-semibold">
                            {draft.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={busy || draft.quantity >= row.available}
                            aria-label="Increase quantity"
                            onClick={() =>
                              setQty(key, draft.quantity + 1, row.available)
                            }
                            className={cn(
                              "inline-flex size-8 items-center justify-center border border-eyoliz-beige bg-eyoliz-white disabled:opacity-40",
                              PRODUCT_JEWEL_SHAPE_SM,
                            )}
                          >
                            <Plus className="size-3.5" strokeWidth={1.5} />
                          </button>
                          <span className="text-[10px] text-eyoliz-black/45">
                            / {row.available}
                          </span>
                        </>
                      ) : null}

                      {out || draft.quantity > 1 ? (
                        <button
                          type="button"
                          disabled={busy}
                          aria-label={`Remove ${row.name}`}
                          onClick={() => markRemove(key)}
                          className={cn(
                            "ml-auto inline-flex size-8 items-center justify-center text-red-500 hover:bg-red-50 disabled:opacity-50",
                            PRODUCT_JEWEL_SHAPE_SM,
                          )}
                        >
                          <Trash2 className="size-3.5" strokeWidth={1.5} />
                        </button>
                      ) : null}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <DialogFooter className="gap-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => onOpenChange(false)}
            className="h-10 rounded-full px-5 text-xs uppercase"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={busy || rows.length === 0}
            onClick={() => void handleSave()}
            className="eyoliz-btn-gold h-10 rounded-full px-5 text-xs font-medium tracking-[0.14em] uppercase"
          >
            {saving ? "Saving…" : "Save & continue"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
