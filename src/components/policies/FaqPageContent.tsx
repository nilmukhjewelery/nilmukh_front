"use client";

import Link from "next/link";
import { HelpCircle, MessageCircle } from "lucide-react";
import { Accordion } from "@/components/ui/accordion";
import { FaqAccordionItem, FaqCategorySection } from "@/components/policies/FaqAccordion";
import { PolicyContactCard } from "@/components/policies/PolicyAccordion";
import {
  PolicyIntroCard,
  PolicyList,
  PolicyPageLayout,
} from "@/components/policies/PolicyPageLayout";
import {
  STORE_PHONE_DISPLAY,
  buildTelHref,
  buildWhatsAppSendUrl,
} from "@/lib/storeContact";

export function FaqPageContent() {
  return (
    <PolicyPageLayout
      title="Frequently Asked Questions"
      eyebrow="Help Center"
      icon={HelpCircle}
    >
      <PolicyIntroCard>
        <p>
          Find quick answers about orders, shipping, products, payments, and your
          account. Click any question below to view the full answer.
        </p>
      </PolicyIntroCard>

      <FaqCategorySection title="Orders & Purchases">
        <Accordion type="single" collapsible className="w-full">
          <FaqAccordionItem value="orders-1" question="How do I place an order?">
            <p>
              Simply browse our collection, select your favorite jewelry, add it
              to your cart, and proceed to checkout. Follow the payment steps, and
              your order will be confirmed once payment is successfully completed.
            </p>
          </FaqAccordionItem>

          <FaqAccordionItem
            value="orders-2"
            question="Can I modify or cancel my order after placing it?"
          >
            <p>
              If your order has not yet been processed or shipped, we may be able
              to assist with modifications or cancellations. Please contact our
              support team as soon as possible after placing your order.
            </p>
          </FaqAccordionItem>

          <FaqAccordionItem
            value="orders-3"
            question="How can I check the status of my order?"
          >
            <p>
              Once your order is shipped, you will receive tracking details via
              email, SMS, or WhatsApp (where applicable). You can use these
              details to track your shipment.
            </p>
          </FaqAccordionItem>

          <FaqAccordionItem
            value="orders-4"
            question="Will I receive an order confirmation?"
          >
            <p>
              Yes. After placing your order successfully, you will receive an
              order confirmation email with your order details.
            </p>
          </FaqAccordionItem>
        </Accordion>
      </FaqCategorySection>

      <FaqCategorySection title="Shipping & Delivery">
        <Accordion type="single" collapsible className="w-full">
          <FaqAccordionItem value="shipping-1" question="How long does delivery take?">
            <p>Delivery times may vary depending on your location:</p>
            <PolicyList
              items={[
                "Metro Cities: 2–5 business days",
                "Other Cities and Towns: 4–8 business days",
                "Remote Areas: 5–10 business days",
              ]}
            />
          </FaqAccordionItem>

          <FaqAccordionItem value="shipping-2" question="Do you offer free shipping?">
            <p>
              We may offer free shipping on selected orders or promotional
              campaigns. Any applicable free shipping offer will be displayed
              during checkout.
            </p>
          </FaqAccordionItem>

          <FaqAccordionItem value="shipping-3" question="Do you deliver across India?">
            <p>Yes, we currently deliver across India.</p>
          </FaqAccordionItem>

          <FaqAccordionItem
            value="shipping-4"
            question="What should I do if my package is delayed?"
          >
            <p>
              While most orders arrive within the estimated delivery period,
              occasional delays may occur due to courier issues, weather
              conditions, or public holidays. If your order is significantly
              delayed, please contact our support team.
            </p>
          </FaqAccordionItem>
        </Accordion>
      </FaqCategorySection>

      <FaqCategorySection title="Products & Jewelry">
        <Accordion type="single" collapsible className="w-full">
          <FaqAccordionItem value="products-1" question="Are the product photos real?">
            <p>
              We make every effort to display our products as accurately as
              possible. However, slight differences in color or appearance may
              occur due to screen settings and photography conditions.
            </p>
          </FaqAccordionItem>

          <FaqAccordionItem
            value="products-2"
            question="Will the jewelry look exactly like the pictures?"
          >
            <p>
              The product you receive will closely match the images displayed on
              the website. Minor variations may occur due to craftsmanship,
              materials, and lighting.
            </p>
          </FaqAccordionItem>

          <FaqAccordionItem value="products-3" question="How should I care for my jewelry?">
            <p>To maintain the beauty of your jewelry:</p>
            <PolicyList
              items={[
                "Store it in a dry place.",
                "Avoid contact with perfumes, chemicals, and moisture.",
                "Clean gently with a soft cloth.",
                "Remove jewelry before swimming, bathing, or exercising.",
              ]}
            />
          </FaqAccordionItem>

          <FaqAccordionItem
            value="products-4"
            question="Is the jewelry suitable for daily wear?"
          >
            <p>
              Many of our products are designed for regular use, but proper care
              is recommended to preserve their shine and longevity.
            </p>
          </FaqAccordionItem>
        </Accordion>
      </FaqCategorySection>

      <FaqCategorySection title="Payments">
        <Accordion type="single" collapsible className="w-full">
          <FaqAccordionItem value="payments-1" question="What payment methods do you accept?">
            <p>We accept secure online payment methods that may include:</p>
            <PolicyList
              items={[
                "UPI",
                "Debit Cards",
                "Credit Cards",
                "Net Banking",
                "Wallets",
                "Other payment options available at checkout",
              ]}
            />
          </FaqAccordionItem>

          <FaqAccordionItem value="payments-2" question="Is my payment information secure?">
            <p>
              Yes. Payments are processed through trusted and secure payment
              providers. We do not store your complete card or banking details on
              our servers.
            </p>
          </FaqAccordionItem>

          <FaqAccordionItem value="payments-3" question="What should I do if my payment fails?">
            <p>
              If a payment fails, please verify your payment details and try
              again. If the issue continues, contact your bank or payment provider
              for assistance.
            </p>
          </FaqAccordionItem>
        </Accordion>
      </FaqCategorySection>

      <FaqCategorySection title="Returns & Refunds">
        <Accordion type="single" collapsible className="w-full">
          <FaqAccordionItem value="returns-1" question="Can I return a product?">
            <p>
              nilmukh does not offer a return policy. All sales are final,
              and products cannot be returned once an order is placed and delivered.
            </p>
          </FaqAccordionItem>

          <FaqAccordionItem
            value="returns-2"
            question="Do you offer refunds?"
          >
            <p>
              We have a No Return / No Refund policy. Refunds are not provided for change
              of mind, size preference, or any other reason after a successful
              purchase.
            </p>
          </FaqAccordionItem>

          <FaqAccordionItem
            value="returns-3"
            question="What if I receive a damaged or incorrect item?"
          >
            <p>
              Please contact us within 48 hours of delivery and provide photos of
              the item along with your order number. We will review the issue and
              assist you with a suitable resolution.
            </p>
          </FaqAccordionItem>
        </Accordion>
      </FaqCategorySection>

      <FaqCategorySection title="Account & Security">
        <Accordion type="single" collapsible className="w-full">
          <FaqAccordionItem value="account-1" question="Do I need an account to place an order?">
            <p>
              Depending on website functionality, you may be able to checkout as a
              guest or create an account for a faster shopping experience and order
              tracking.
            </p>
          </FaqAccordionItem>

          <FaqAccordionItem value="account-2" question="How do I reset my password?">
            <p>
              You can use the &ldquo;Forgot Password&rdquo; option on the login
              page and follow the instructions to create a new password.
            </p>
          </FaqAccordionItem>

          <FaqAccordionItem value="account-3" question="Is my personal information protected?">
            <p>
              Yes. We take reasonable measures to protect your personal
              information and handle it according to our{" "}
              <Link
                prefetch={false}
                href="/privacy-policy"
                className="text-eyoliz-gold-dark underline-offset-4 transition-colors hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </FaqAccordionItem>
        </Accordion>
      </FaqCategorySection>

      <FaqCategorySection title="Contact & Support">
        <Accordion type="single" collapsible className="w-full">
          <FaqAccordionItem value="contact-1" question="How can I contact nilmukh?">
            <p>You can reach our support team through:</p>
            <PolicyContactCard>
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
                Website:{" "}
                <Link
                  prefetch={false}
                  href="https://www.celestiajewels.in"
                  className="text-eyoliz-gold-dark underline-offset-4 transition-colors hover:underline"
                >
                  www.celestiajewels.in
                </Link>
              </p>
            </PolicyContactCard>
          </FaqAccordionItem>

          <FaqAccordionItem
            value="contact-2"
            question="What are your customer support hours?"
          >
            <p>
              Our support team aims to respond to all inquiries as quickly as
              possible during regular business hours.
            </p>
          </FaqAccordionItem>
        </Accordion>
      </FaqCategorySection>

      <div className="rounded-2xl border border-eyoliz-gold/30 bg-eyoliz-champagne/30 p-6 text-center sm:p-8">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full border border-eyoliz-gold/30 bg-eyoliz-white">
          <MessageCircle className="size-5 text-eyoliz-gold-dark" strokeWidth={1.5} />
        </div>
        <h2 className="font-serif text-xl text-eyoliz-black sm:text-2xl">
          Didn&apos;t find your answer here?
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-eyoliz-black/65 sm:text-[15px]">
          We&apos;re always happy to help. Feel free to contact us, and our team
          will assist you with any questions regarding orders, products, shipping,
          or payments.
        </p>
        <Link
          prefetch={false}
          href={buildWhatsAppSendUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="eyoliz-btn-gold mt-6 inline-flex h-11 items-center justify-center rounded-full px-8 text-xs font-medium tracking-[0.18em] uppercase"
        >
          Contact Support
        </Link>
      </div>
    </PolicyPageLayout>
  );
}
