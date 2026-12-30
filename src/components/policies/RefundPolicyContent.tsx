"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Accordion } from "@/components/ui/accordion";
import {
  PolicyAccordionItem,
  PolicyContactCard,
  policyAccordionClassName,
} from "@/components/policies/PolicyAccordion";
import {
  PolicyIntroCard,
  PolicyList,
  PolicyPageLayout,
} from "@/components/policies/PolicyPageLayout";
import { STORE_PHONE_2_DISPLAY, STORE_PHONE_DISPLAY, buildTelHref } from "@/lib/storeContact";

export function RefundPolicyContent() {
  return (
    <PolicyPageLayout
      title="Returns / Exchanges & Refund Policy"
      lastUpdated="November 20, 2026"
      icon={RotateCcw}
    >
      <PolicyIntroCard>
        <div className="space-y-4">
          <div className="overflow-hidden rounded-xl border border-eyoliz-beige/80 bg-eyoliz-ivory/50">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-eyoliz-beige/80 bg-eyoliz-champagne/40 font-mono text-[11px] tracking-wider text-eyoliz-black/70 uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold">Policy</th>
                  <th className="px-4 py-3 font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-eyoliz-beige/60 text-eyoliz-black/80">
                <tr>
                  <td className="px-4 py-2.5 font-medium">Damaged piece</td>
                  <td className="px-4 py-2.5">Replacement with sealed-parcel unboxing video</td>
                </tr>
                <tr>
                  {/* <td className="px-4 py-2.5 font-medium">Report damage or wrong item</td>
                  <td className="px-4 py-2.5">Within 48 hours of delivery</td> */}
                  <td className="px-4 py-2.5 font-medium">Report damage</td>
                  <td className="px-4 py-2.5">Same day of delivery only</td>
                </tr>

                {/* <tr>
                  <td className="px-4 py-2.5 font-medium">Refunds given as</td>
                  <td className="px-4 py-2.5">Store credit, valid for 3 months</td>
                </tr> */}
              </tbody>
            </table>
          </div>

          <p>
            Every <strong>Nilmukh</strong> piece is handcrafted by expert karigars and
            quality-checked before it leaves us, so it should reach you just as you saw
            it. As each piece is handmade, it may vary slightly from the pictures. If your
            piece arrives damaged, or is not what you ordered, we replace it.
          </p>
        </div>
      </PolicyIntroCard>

      <Accordion type="single" collapsible className={policyAccordionClassName}>
        <PolicyAccordionItem
          value="item-1"
          number="1"
          title="When We Replace Your Piece"
        >
          <p>
            If your order arrives damaged in transit, we replace it at no cost to
            you, provided a continuous unboxing video from the sealed parcel is
            shared on the <strong>same day of delivery</strong>.
          </p>
          <p className="font-medium text-eyoliz-black">
            Returns and replacements are accepted strictly for damaged items with a
            valid sealed-parcel opening video; no other returns are accepted.
          </p>
        </PolicyAccordionItem>

        {/* <PolicyAccordionItem
          value="item-2"
          number="2"
          title="Ring and Bangle Size Exchange"
        >
          <p>
            If a ring or bangle does not fit, we exchange it for another size.{" "}
            <strong>₹250</strong> is charged for pick-up and delivery.
          </p>
          <p>
            Size issues are not refunded, so please check our size guide carefully
            before you order.
          </p>
        </PolicyAccordionItem> */}

        <PolicyAccordionItem value="item-2" number="2" title="Unboxing Video">
          <p>
            An <strong>unboxing video is required</strong> for every damage claim.
          </p>
          <p>
            Please record one continuous video, starting with the sealed parcel and
            shipping label clearly in view, and continue without any cuts until the
            piece is fully shown.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-3" number="3" title="How It Works">
          <p>Follow these steps to report an issue or request an exchange:</p>
          <PolicyList
            items={[
              /* "You need to tell us within 48 hours of receiving your order.", */
              "You must report the damage on the same day of delivery (claims raised after the delivery day are not eligible).",
              "Contact our support team on WhatsApp at +91 63564 96735 or email us with your order number, details, and unboxing video.",
              "Our quality team reviews every request and decides whether it is approved.",
              "Once approved, we arrange the pick-up. It is free for a damaged or wrong piece.",
              "Before handing over the parcel, please confirm the identity of the pick-up person, so your piece reaches us safely.",
              "The piece must come back as you received it: unworn, in its original packaging, with the barcode tag intact.",
              "Once it passes our quality check, we dispatch your fresh or correct piece. Exchange pieces are delivered in 8–10 working days, depending on availability.",
              "We can only accept returns that we were told about in advance.",
            ]}
          />
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-4" number="4" title="Refunds">
          <PolicyList
            items={[
              "If your piece is out of stock, we refund the amount as store credit.",
              "Store credit is valid for 3 months from the date of issue.",
              "If a piece arrives damaged and we are unable to replace it, the amount can be refunded to your original payment method on request.",
              "In all other cases, refunds are issued as store credit (a credit note).",
            ]}
          />
        </PolicyAccordionItem>

        <PolicyAccordionItem
          value="item-5"
          number="5"
          title="What Does Not Qualify for a Refund"
        >
          <p>The following circumstances do not qualify for a return or refund:</p>
          <PolicyList
            items={[
              "Parcels the courier has recorded as delivered. If your order has not reached you, please see our Shipping Policy.",
              "Parcels refused at delivery, unless the parcel was visibly damaged or tampered with and you told us on WhatsApp the same day.",
              "Pieces returned used, altered, or damaged.",
              "An incorrect delivery address provided during checkout.",
              "A change of mind, when the piece is not faulty or damaged in any way.",
              "Minor variations in colour and design inherent to handcrafted jewelry.",
              "Orders where the courier made more than 3 delivery attempts without success.",
              "Pieces returned with the barcode tag missing or damaged.",
            ]}
          />
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-6" number="6" title="Genuine Nilmukh">
          <p>
            Every piece sold on this website is a genuine <strong>Nilmukh</strong> piece,
            hand-finished and quality-checked by our team before dispatch.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem
          value="item-7"
          number="7"
          title="Shipping and Related Policies"
        >
          <p>
            For delivery timelines and terms, please review our{" "}
            <Link
              prefetch={false}
              href="/shipping-policy"
              className="text-eyoliz-gold-dark underline-offset-4 transition-colors hover:underline"
            >
              Shipping Policy
            </Link>{" "}
            and our{" "}
            <Link
              prefetch={false}
              href="/terms"
              className="text-eyoliz-gold-dark underline-offset-4 transition-colors hover:underline"
            >
              Terms &amp; Conditions
            </Link>
            .
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-8" number="8" title="Need Help?">
          <p>If you have any questions or need assistance, we are here to help:</p>
          <PolicyContactCard>
            <p className="font-medium text-eyoliz-black">nilmukh</p>
            <p>
              WhatsApp:{" "}
              <Link
                prefetch={false}
                href={`https://api.whatsapp.com/send?phone=917046356796`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-eyoliz-gold-dark underline-offset-4 transition-colors hover:underline"
              >
                {STORE_PHONE_2_DISPLAY}
              </Link>{" "}
              <span className="text-xs text-eyoliz-black/60">(WhatsApp only)</span>
            </p>
            <p>
              Phone:{" "}
              <Link
                prefetch={false}
                href={buildTelHref()}
                className="text-eyoliz-gold-dark underline-offset-4 transition-colors hover:underline"
              >
                {STORE_PHONE_2_DISPLAY}
              </Link>
            </p>
            {/* <p>
              Working Hours:{" "}
              <span className="text-eyoliz-black/80">
                Monday–Saturday, 10:30 AM–6:30 PM
              </span>
            </p> */}
            {/* <p>
              Email:{" "}
              <Link
                prefetch={false}
                href="mailto:viralimitation@gmail.com"
                className="text-eyoliz-gold-dark underline-offset-4 transition-colors hover:underline"
              >
                viralimitation@gmail.com
              </Link>
            </p> */}
            <p className="text-xs leading-relaxed text-eyoliz-black/60">
              Address: Imitation Market, Sant Kabir Road, Rajkot - 360003, Gujarat, India
            </p>
          </PolicyContactCard>
        </PolicyAccordionItem>
      </Accordion>
    </PolicyPageLayout>
  );
}
