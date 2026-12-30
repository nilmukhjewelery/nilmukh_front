"use client";

import Link from "next/link";
import {
  NilmukhDeliveryIcon as Truck,
} from "@/components/shared/NilmukhIcons";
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
import { STORE_PHONE_DISPLAY, buildTelHref } from "@/lib/storeContact";

export function ShippingPolicyContent() {
  return (
    <PolicyPageLayout
      title="Shipping Policy"
      lastUpdated="August 21, 2026"
      icon={Truck}
    >
      <PolicyIntroCard>
        <p>
          At nilmukh, we carefully prepare, securely pack, and ship every
          order so your jewelry reaches you safely.
        </p>
        <p>
          Standard delivery time across India is{" "}
          <strong>5 to 10 days</strong> after order confirmation, depending on
          your location and courier partner.
        </p>
      </PolicyIntroCard>

      <Accordion type="single" collapsible className={policyAccordionClassName}>
        <PolicyAccordionItem value="item-1" number="1" title="Order Processing">
          <p>All orders are processed after successful payment confirmation.</p>
          <PolicyList
            items={[
              "Orders are typically processed within 1–3 business days.",
              "Orders placed on weekends or public holidays are processed on the next business day.",
              "During festive seasons, sales, or high-demand periods, processing may take slightly longer.",
            ]}
          />
          <p>
            Once your order is shipped, you will receive confirmation with tracking
            details where available.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-2" number="2" title="Shipping Locations">
          <p>We currently ship across India.</p>
          <p>
            If international shipping becomes available later, details will be
            updated on this page.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-3" number="3" title="Delivery Time">
          <p>
            Estimated delivery for nilmukh orders is{" "}
            <strong>5 to 10 days</strong> from order confirmation.
          </p>
          <PolicyList
            items={[
              "Most locations across India: 5–10 days",
              "Delivery may vary based on city, courier availability, and remote area coverage",
            ]}
          />
          <p>
            These timelines are estimates and may be affected by weather,
            transport delays, public holidays, or courier disruptions beyond our
            control.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-4" number="4" title="Shipping Charges & Payment">
          {/* <p>
            Shipping charges, if applicable, are shown at checkout before payment.
          </p>
          <p>
            From time to time, nilmukh may offer free shipping on eligible
            orders.
          </p> */}
          <p>
            Enjoy <strong>free insured shipping</strong> on all orders of{" "}
            <strong>₹1,000 and above</strong> across India. Applicable shipping
            charges for orders below ₹1,000 are displayed at checkout before payment.
          </p>
          <p>
            All orders are <strong>Prepaid Only</strong> (UPI, Cards, and Net Banking).
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-5" number="5" title="Order Tracking">
          <p>
            After dispatch, tracking information is shared by email, SMS, or
            WhatsApp where available.
          </p>
          <p>
            Use the tracking details provided to monitor your shipment status.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-6" number="6" title="Packaging">
          <p>
            Every order is carefully packaged to protect your jewelry during
            transit and help it arrive in excellent condition.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-7" number="7" title="Delivery Attempts">
          <p>
            Our delivery partners may make multiple attempts to deliver your
            package.
          </p>
          <p>
            If delivery fails due to an incorrect address, unavailable recipient,
            or repeated failed attempts, the package may be returned to us.
            Additional shipping charges may apply for re-dispatch.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-8" number="8" title="Incorrect Shipping Information">
          <p>
            Please ensure your shipping address, phone number, and recipient
            details are accurate when placing an order.
          </p>
          <p>
            nilmukh is not responsible for delays or failed delivery
            caused by incorrect or incomplete customer information.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-9" number="9" title="Damaged or Missing Packages">
          {/* <p>
            If your order arrives damaged or an item is missing, contact us within{" "}
            <strong>48 hours</strong> of delivery with:
          </p> */}
          <p>
            If your order arrives damaged, contact us on the{" "}
            <strong>same day of delivery</strong> with:
          </p>
          <PolicyList
            items={[
              "Your order number",
              "A continuous, uncut 360° unboxing video starting from the sealed parcel showing the damage clearly",
              "A brief description of the issue",
            ]}
          />
          <p>
            Claims without a continuous sealed-parcel opening video or reported after
            the delivery day will not be eligible for replacement.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-10" number="10" title="Delays Beyond Our Control">
          <p>
            Unexpected delays may occur due to circumstances beyond our control,
            including:
          </p>
          <PolicyList
            items={[
              "Severe weather conditions",
              "Natural disasters",
              "Government restrictions",
              "Public holidays",
              "Courier network disruptions",
            ]}
          />
          <p>We appreciate your patience in such cases.</p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-11" number="11" title="Contact Us">
          <p>
            For shipping or delivery questions, please contact us:
          </p>
          <PolicyContactCard>
            <p className="font-medium text-eyoliz-black">nilmukh</p>
            <p>
              Phone:{" "}
              <Link
                prefetch={false}
                href={buildTelHref()}
                className="text-eyoliz-gold-dark underline-offset-4 transition-colors hover:underline"
              >
                {STORE_PHONE_DISPLAY}
              </Link>
            </p>
            <p>
              Email:{" "}
              <Link
                prefetch={false}
                href="mailto:viralimitation@gmail.com"
                className="text-eyoliz-gold-dark underline-offset-4 transition-colors hover:underline"
              >
                viralimitation@gmail.com
              </Link>
            </p>
            <p>
              Address: Sant Kabir Main Road, Kanaknagar, Shakti Industrial Zone,
              Nilmukh Fine Jewellery, 360003 Rajkot, GJ, India
            </p>
          </PolicyContactCard>
        </PolicyAccordionItem>
      </Accordion>
    </PolicyPageLayout>
  );
}
