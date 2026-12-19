"use client";

import Link from "next/link";
import { Scale } from "lucide-react";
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

export function TermsAndConditionsContent() {
  return (
    <PolicyPageLayout
      title="Terms & Conditions"
      lastUpdated="June 2026"
      icon={Scale}
    >
      <PolicyIntroCard>
        <p>
          These Terms &amp; Conditions govern your use of the nilmukh
          website and your purchase of products from our online jewelry store.
          Please read them carefully before using our services.
        </p>
        <p>Click any section below to view full details.</p>
      </PolicyIntroCard>

      <Accordion type="single" collapsible className={policyAccordionClassName}>
        <PolicyAccordionItem value="item-1" number="1" title="About nilmukh">
          <p>
            nilmukh is an online jewelry store offering a curated
            collection of jewelry and related accessories for customers across
            India.
          </p>
          <p>
            By using our website, you confirm that you are legally capable of
            entering into a binding agreement under applicable laws.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-2" number="2" title="Account Registration">
          <p>
            You may be required to create an account to access certain features of
            the website.
          </p>
          <p>You agree to:</p>
          <PolicyList
            items={[
              "Provide accurate and complete information.",
              "Keep your login credentials secure.",
              "Update your information when necessary.",
              "Accept responsibility for all activities conducted through your account.",
            ]}
          />
          <p>
            nilmukh reserves the right to suspend or terminate accounts
            found to contain false information or suspicious activity.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-3" number="3" title="Product Information">
          <p>
            We make every effort to display our products, descriptions, and
            images as accurately as possible.
          </p>
          <p>However:</p>
          <PolicyList
            items={[
              "Product colors may vary slightly depending on your device screen settings.",
              "Product dimensions and weights may have minor variations.",
              "Packaging may differ from images shown on the website.",
            ]}
          />
          <p>
            We reserve the right to modify product information without prior
            notice.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-4" number="4" title="Pricing and Payments">
          <p>
            All prices displayed on the website are in Indian Rupees (INR) unless
            otherwise stated.
          </p>
          <p>We reserve the right to:</p>
          <PolicyList
            items={[
              "Change prices at any time without prior notice.",
              "Correct pricing errors or inaccuracies.",
              "Cancel orders affected by incorrect pricing.",
            ]}
          />
          <p>
            Payments must be completed through the approved payment methods
            available during checkout.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-5" number="5" title="Orders and Acceptance">
          <p>Placing an order does not automatically guarantee acceptance.</p>
          <p>nilmukh reserves the right to:</p>
          <PolicyList
            items={[
              "Refuse or cancel any order.",
              "Limit quantities purchased.",
              "Request additional verification before processing an order.",
            ]}
          />
          <p>
            If nilmukh cancels an order before dispatch, any amount paid
            for that unfulfilled order will be returned as described in our{" "}
            <Link
              prefetch={false}
              href="/refund-policy"
              className="text-eyoliz-gold-dark underline-offset-4 transition-colors hover:underline"
            >
              Refund Policy
            </Link>
            .
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-6" number="6" title="Shipping and Delivery">
          <p>
            Delivery timelines are estimates and may vary depending on location
            and courier availability.
          </p>
          <p>
            While we strive to deliver orders on time, nilmukh is not
            responsible for delays caused by:
          </p>
          <PolicyList
            items={[
              "Courier service disruptions",
              "Weather conditions",
              "Government restrictions",
              "Public holidays",
              "Events beyond our reasonable control",
            ]}
          />
          <p>
            For complete details, please refer to our{" "}
            <Link
              prefetch={false}
              href="/shipping-policy"
              className="text-eyoliz-gold-dark underline-offset-4 transition-colors hover:underline"
            >
              Shipping Policy
            </Link>
            .
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-7" number="7" title="Returns and Refunds">
          <p>
            nilmukh does not offer returns, exchanges, or refunds after a
            successful purchase. All sales are final.
          </p>
          <p>
            Please review our{" "}
            <Link
              prefetch={false}
              href="/refund-policy"
              className="text-eyoliz-gold-dark underline-offset-4 transition-colors hover:underline"
            >
              Refund Policy
            </Link>{" "}
            before placing an order.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-8" number="8" title="User Responsibilities">
          <p>When using our website, you agree not to:</p>
          <PolicyList
            items={[
              "Violate any applicable laws or regulations.",
              "Use the website for fraudulent purposes.",
              "Attempt unauthorized access to our systems.",
              "Upload harmful software, viruses, or malicious code.",
              "Interfere with the website's functionality or security.",
              "Use automated tools to scrape or collect data without permission.",
            ]}
          />
          <p>Any misuse may result in suspension or termination of access.</p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-9" number="9" title="Intellectual Property">
          <p>
            All content on the nilmukh website, including but not limited
            to:
          </p>
          <PolicyList
            items={[
              "Logos",
              "Brand names",
              "Product images",
              "Graphics",
              "Text",
              "Designs",
              "Website content",
            ]}
          />
          <p>
            is the property of nilmukh or its licensors and is protected by
            applicable intellectual property laws.
          </p>
          <p>
            You may not copy, reproduce, distribute, modify, or use any content
            without prior written permission.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-10" number="10" title="Promotional Offers">
          <p>
            From time to time, nilmukh may offer discounts, promotional
            codes, or special offers.
          </p>
          <p>These promotions:</p>
          <PolicyList
            items={[
              "May have specific eligibility requirements.",
              "Cannot be combined unless stated otherwise.",
              "May be modified or withdrawn at any time without prior notice.",
            ]}
          />
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-11" number="11" title="Limitation of Liability">
          <p>
            To the maximum extent permitted by law, nilmukh shall not be
            liable for any indirect, incidental, special, or consequential damages
            arising from:
          </p>
          <PolicyList
            items={[
              "Use of the website",
              "Inability to access the website",
              "Delays in delivery",
              "Technical interruptions",
              "Errors or omissions in content",
            ]}
          />
          <p>
            Our total liability, if any, shall not exceed the amount paid for the
            relevant order.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-12" number="12" title="Third-Party Services">
          <p>
            Our website may integrate with or contain links to third-party
            services, including payment gateways and logistics providers.
          </p>
          <p>
            nilmukh is not responsible for the content, policies, or
            practices of third-party services.
          </p>
          <p>
            Users should review the terms and policies of those providers
            separately.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-13" number="13" title="Privacy">
          <p>
            Your use of the website is also governed by our{" "}
            <Link
              prefetch={false}
              href="/privacy-policy"
              className="text-eyoliz-gold-dark underline-offset-4 transition-colors hover:underline"
            >
              Privacy Policy
            </Link>
            , which explains how we collect, use, and protect your information.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-14" number="14" title="Changes to These Terms">
          <p>
            We may update these Terms &amp; Conditions from time to time to reflect
            changes in our business operations, legal requirements, or website
            features.
          </p>
          <p>
            Updated terms will become effective once published on this page.
          </p>
          <p>
            Continued use of the website after changes are posted constitutes
            acceptance of the revised terms.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-15" number="15" title="Governing Law">
          <p>
            These Terms &amp; Conditions shall be governed and interpreted in
            accordance with the laws of India.
          </p>
          <p>
            Any disputes arising from the use of this website shall be subject to
            the jurisdiction of the competent courts in India.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-16" number="16" title="Contact Us">
          <p>
            If you have any questions regarding these Terms &amp; Conditions,
            please contact us:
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
        </PolicyAccordionItem>
      </Accordion>
    </PolicyPageLayout>
  );
}
