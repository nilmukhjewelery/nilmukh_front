"use client";

import Link from "next/link";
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
  PolicySubheading,
} from "@/components/policies/PolicyPageLayout";
import { STORE_PHONE_DISPLAY, buildTelHref } from "@/lib/storeContact";

export function PrivacyPolicyContent() {
  return (
    <PolicyPageLayout title="Privacy Policy" lastUpdated="August 21, 2026">
      <PolicyIntroCard>
        <p>
          nilmukh operates this store and website, including all related
          information, content, features, tools, products and services, in order
          to provide you, the customer, with a curated shopping experience (the
          &ldquo;Services&rdquo;). nilmukh is powered by Shopify, which
          enables us to provide the Services to you. This Privacy Policy
          describes how we collect, use, and disclose your personal information
          when you visit, use, or make a purchase or other transaction using the
          Services or otherwise communicate with us. If there is a conflict
          between our Terms of Service and this Privacy Policy, this Privacy
          Policy controls with respect to the collection, processing, and
          disclosure of your personal information.
        </p>
        <p>
          Please read this Privacy Policy carefully. By using and accessing any
          of the Services, you acknowledge that you have read this Privacy Policy
          and understand the collection, use, and disclosure of your information
          as described in this Privacy Policy.
        </p>
      </PolicyIntroCard>

      <Accordion type="single" collapsible className={policyAccordionClassName}>
        <PolicyAccordionItem
          value="item-1"
          number="1"
          title="Personal Information We Collect or Process"
        >
          <p>
            When we use the term &ldquo;personal information,&rdquo; we are
            referring to information that identifies or can reasonably be linked
            to you or another person. Personal information does not include
            information that is collected anonymously or that has been
            de-identified, so that it cannot identify or be reasonably linked to
            you. We may collect or process the following categories of personal
            information, including inferences drawn from this personal
            information, depending on how you interact with the Services, where
            you live, and as permitted or required by applicable law:
          </p>
          <PolicyList
            items={[
              "Transaction information including the items you view, put in your cart, add to your wishlist, or purchase, return, exchange or cancel and your past transactions.",
              "Communications with us including the information you include in communications with us, for example, when sending a customer support inquiry.",
              "Device information including information about your device, browser, or network connection, your IP address, and other unique identifiers.",
              "Usage information including information regarding your interaction with the Services, including how and when you interact with or navigate the Services.",
              "Account information including your username, password, security questions, preferences and settings.",
              "Financial information including credit card, debit card, and financial account numbers, payment card information, financial account information, transaction details, form of payment, payment confirmation and other payment details.",
              "Contact details including your name, address, billing address, shipping address, phone number, and email address.",
            ]}
          />
        </PolicyAccordionItem>

        <PolicyAccordionItem
          value="item-2"
          number="2"
          title="Personal Information Sources"
        >
          <p>We may collect personal information from the following sources:</p>
          <PolicyList
            items={[
              "Automatically through the Services including from your device when you use our products or services or visit our websites, and through the use of cookies and similar technologies.",
              "From our partners or other third parties.",
              "From our service providers including when we engage them to enable certain technology and when they collect or process your personal information on our behalf.",
              "Directly from you including when you create an account, visit or use the Services, communicate with us, or otherwise provide us with your personal information.",
            ]}
          />
        </PolicyAccordionItem>

        <PolicyAccordionItem
          value="item-3"
          number="3"
          title="How We Use Your Personal Information"
        >
          <p>
            Depending on how you interact with us or which of the Services you
            use, we may use personal information for the following purposes:
          </p>
          <PolicySubheading>Security and Fraud Prevention</PolicySubheading>
          <p>
            We use your personal information to authenticate your account, to
            provide a secure payment and shopping experience, detect, investigate
            or take action regarding possible fraudulent, illegal, unsafe, or
            malicious activity, protect public safety, and to secure our services.
            If you choose to use the Services and register an account, you are
            responsible for keeping your account credentials safe. We highly
            recommend that you do not share your username, password or other
            access details with anyone else.
          </p>
          <PolicySubheading>Communicating with You</PolicySubheading>
          <p>
            We use your personal information to provide you with customer
            support, to be responsive to you, to provide effective services to
            you and to maintain our business relationship with you.
          </p>
          <PolicySubheading>Legal Reasons</PolicySubheading>
          <p>
            We use your personal information to comply with applicable law or
            respond to valid legal process, including requests from law
            enforcement or government agencies, to investigate or participate in
            civil discovery, potential or actual litigation, or other adversarial
            legal proceedings, and to enforce or investigate potential violations
            of our terms or policies.
          </p>
          <PolicySubheading>Provide, Tailor, and Improve the Services</PolicySubheading>
          <p>
            We use your personal information to provide you with the Services,
            including to perform our contract with you, to process your payments,
            to fulfill your orders, to remember your preferences and items you
            are interested in, to send notifications to you related to your
            account, to process purchases, returns, exchanges or other
            transactions, to create, maintain and otherwise manage your account,
            to arrange for shipping, to facilitate any returns and exchanges, to
            enable you to post reviews, and to create a customized shopping
            experience for you, such as recommending products related to your
            purchases. This may include using your personal information to better
            tailor and improve the Services.
          </p>
          <PolicySubheading>Marketing and Advertising</PolicySubheading>
          <p>
            We use your personal information for marketing and promotional
            purposes, such as to send marketing, advertising and promotional
            communications by email, text message or postal mail, and to show you
            online advertisements for products or services on the Services or
            other websites, including based on items you previously have purchased
            or added to your cart and other activity on the Services.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem
          value="item-4"
          number="4"
          title="How We Disclose Personal Information"
        >
          <p>
            In certain circumstances, we may disclose your personal information to
            third parties for legitimate purposes subject to this Privacy Policy.
            Such circumstances may include:
          </p>
          <PolicyList
            items={[
              "When you direct, request us or otherwise consent to our disclosure of certain information to third parties, such as to ship you products or through your use of social media widgets or login integrations.",
              "In connection with a business transaction such as a merger or bankruptcy, to comply with any applicable legal obligations (including to respond to subpoenas, search warrants and similar requests), to enforce any applicable terms of service or policies, and to protect or defend the Services, our rights, and the rights of our users or others.",
              "With our affiliates or otherwise within our corporate group.",
              "With Shopify, vendors and other third parties who perform services on our behalf (e.g. IT management, payment processing, data analytics, customer support, cloud storage, fulfillment and shipping).",
              "With business and marketing partners to provide marketing services and advertise to you. For example, we use Shopify to support personalized advertising with third-party services based on your online activity with different merchants and websites. Our business and marketing partners will use your information in accordance with their own privacy notices. Depending on where you reside, you may have a right to direct us not to share information about you to show you targeted advertisements and marketing based on your online activity with different merchants and websites.",
            ]}
          />
        </PolicyAccordionItem>

        <PolicyAccordionItem
          value="item-5"
          number="5"
          title="Relationship with Shopify"
        >
          <p>
            The Services are hosted by Shopify, which collects and processes
            personal information about your access to and use of the Services in
            order to provide and improve the Services for you. Information you
            submit to the Services will be transmitted to and shared with Shopify
            as well as third parties that may be located in countries other than
            where you reside, in order to provide and improve the Services for
            you. In addition, to help protect, grow, and improve our business, we
            use certain Shopify enhanced features that incorporate data and
            information obtained from your interactions with our Store, along with
            other merchants and with Shopify. To provide these enhanced features,
            Shopify may make use of personal information collected about your
            interactions with our store, along with other merchants, and with
            Shopify. In these circumstances, Shopify is responsible for the
            processing of your personal information, including for responding to
            your requests to exercise your rights over use of your personal
            information for these purposes.
          </p>
          <p>
            To learn more about how Shopify uses your personal information and any
            rights you may have, visit the{" "}
            <Link
              prefetch={false}
              href="https://www.shopify.com/legal/privacy/consumers"
              target="_blank"
              rel="noopener noreferrer"
              className="text-eyoliz-gold-dark underline-offset-4 transition-colors hover:underline"
            >
              Shopify Consumer Privacy Policy
            </Link>
            . Depending on where you live, you may exercise certain rights with
            respect to your personal information at the{" "}
            <Link
              prefetch={false}
              href="https://privacy.shopify.com/en"
              target="_blank"
              rel="noopener noreferrer"
              className="text-eyoliz-gold-dark underline-offset-4 transition-colors hover:underline"
            >
              Shopify Privacy Portal
            </Link>
            .
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem
          value="item-6"
          number="6"
          title="Third Party Websites and Links"
        >
          <p>
            The Services may provide links to websites or other online platforms
            operated by third parties. If you follow links to sites not affiliated
            or controlled by us, you should review their privacy and security
            policies and other terms and conditions. We do not guarantee and are
            not responsible for the privacy or security of such sites, including
            the accuracy, completeness, or reliability of information found on
            these sites. Information you provide on public or semi-public venues,
            including information you share on third-party social networking
            platforms may also be viewable by other users of the Services and/or
            users of those third-party platforms without limitation as to its use
            by us or by a third party. Our inclusion of such links does not, by
            itself, imply any endorsement of the content on such platforms or of
            their owners or operators, except as disclosed on the Services.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-7" number="7" title="Children's Data">
          <p>
            The Services are not intended to be used by children, and we do not
            knowingly collect any personal information about children under the
            age of majority in your jurisdiction. If you are the parent or
            guardian of a child who has provided us with their personal
            information, you may contact us using the contact details set out
            below to request that it be deleted. As of the Effective Date of this
            Privacy Policy, we do not have actual knowledge that we
            &ldquo;share&rdquo; or &ldquo;sell&rdquo; (as those terms are defined
            in applicable law) personal information of individuals under 16 years
            of age.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem
          value="item-8"
          number="8"
          title="Security and Retention of Your Information"
        >
          <p>
            Please be aware that no security measures are perfect or
            impenetrable, and we cannot guarantee &ldquo;perfect security.&rdquo;
            In addition, any information you send to us may not be secure while in
            transit. We recommend that you do not use unsecure channels to
            communicate sensitive or confidential information to us.
          </p>
          <p>
            How long we retain your personal information depends on different
            factors, such as whether we need the information to maintain your
            account, to provide you with Services, comply with legal obligations,
            resolve disputes or enforce other applicable contracts and policies.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem
          value="item-9"
          number="9"
          title="Your Rights and Choices"
        >
          <p>
            Depending on where you live, you may have some or all of the rights
            listed below in relation to your personal information. However, these
            rights are not absolute, may apply only in certain circumstances and,
            in certain cases, we may decline your request as permitted by law.
          </p>
          <PolicyList
            items={[
              "Right to Correct — You may have a right to request that we correct inaccurate personal information we maintain about you.",
              "Right of Portability — You may have a right to receive a copy of the personal information we hold about you and to request that we transfer it to a third party, in certain circumstances and with certain exceptions.",
              "Managing Communication Preferences — We may send you promotional emails, and you may opt out of receiving these at any time by using the unsubscribe option displayed in our emails to you. If you opt out, we may still send you non-promotional emails, such as those about your account or orders that you have made.",
              "Right to Access / Know — You may have a right to request access to personal information that we hold about you.",
              "Right to Delete — You may have a right to request that we delete personal information we maintain about you.",
            ]}
          />
          <p>
            You may exercise any of these rights where indicated on the Services
            or by contacting us using the contact details provided below. To learn
            more about how Shopify uses your personal information and any rights
            you may have, including rights related to data processed by Shopify,
            you can visit{" "}
            <Link
              prefetch={false}
              href="https://privacy.shopify.com/en"
              target="_blank"
              rel="noopener noreferrer"
              className="text-eyoliz-gold-dark underline-offset-4 transition-colors hover:underline"
            >
              https://privacy.shopify.com/en
            </Link>
            .
          </p>
          <p>
            We will not discriminate against you for exercising any of these
            rights. We may need to verify your identity before we can process your
            requests, as permitted or required under applicable law. In accordance
            with applicable laws, you may designate an authorized agent to make
            requests on your behalf to exercise your rights. Before accepting such
            a request from an agent, we will require that the agent provide proof
            you have authorized them to act on your behalf, and we may need you to
            verify your identity directly with us. We will respond to your request
            in a timely manner as required under applicable law.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-10" number="10" title="Complaints">
          <p>
            If you have complaints about how we process your personal information,
            please contact us using the contact details provided below. Depending
            on where you live, you may have the right to appeal our decision by
            contacting us using the contact details set out below, or lodge your
            complaint with your local data protection authority.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem
          value="item-11"
          number="11"
          title="International Transfers"
        >
          <p>
            Please note that we may transfer, store and process your personal
            information outside the country you live in.
          </p>
          <p>
            If we transfer your personal information out of the European Economic
            Area or the United Kingdom, we will rely on recognized transfer
            mechanisms like the European Commission&apos;s Standard Contractual
            Clauses, or any equivalent contracts issued by the relevant competent
            authority of the UK, as relevant, unless the data transfer is to a
            country that has been determined to provide an adequate level of
            protection.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem
          value="item-12"
          number="12"
          title="Changes to This Privacy Policy"
        >
          <p>
            We may update this Privacy Policy from time to time, including to
            reflect changes to our practices or for other operational, legal, or
            regulatory reasons. We will post the revised Privacy Policy on this
            website, update the &ldquo;Last updated&rdquo; date and provide notice
            as required by applicable law.
          </p>
        </PolicyAccordionItem>

        <PolicyAccordionItem value="item-13" number="13" title="Contact">
          <p>
            Should you have any questions about our privacy practices or this
            Privacy Policy, or if you would like to exercise any of the rights
            available to you, please contact us:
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
