import { createFileRoute } from "@tanstack/react-router";
import { MinimalPage } from "@/components/minimal/MinimalShell";
import { SITE_URL, buildPageHead } from "@/lib/seo";

const SUPPORT_EMAIL = "support@zuozizhen.com";

export const Route = createFileRoute("/terms")({
  head: () =>
    buildPageHead({
      title: "Terms of Service — Zizhen Studio",
      description:
        "Terms of Service for Zizhen Studio (zuozizhen.com), covering digital products, templates, software licenses, payments via Merchant of Record, and refund policy.",
      path: "/terms",
      locale: "en_US",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: "Terms of Service — Zizhen Studio",
        url: `${SITE_URL}/terms`,
        inLanguage: "en",
        publisher: {
          "@type": "Organization",
          name: "Zizhen Studio",
          url: SITE_URL,
          email: SUPPORT_EMAIL,
        },
      },
    }),
  component: TermsPage,
});

const TERMS_SECTIONS = [
  {
    index: "01",
    title: "Operator & Acceptance of Terms",
    paragraphs: [
      'This website (https://zuozizhen.com) and its digital offerings are operated by Zizhen Studio ("we", "us", or "our").',
      "By accessing this website, downloading free resources, or purchasing and using any digital product, software tool, template, or membership provided by Zizhen Studio, you agree to be bound by these Terms of Service. If you do not agree with these terms, please refrain from using our website or products.",
    ],
  },
  {
    index: "02",
    title: "Scope & Digital Products",
    paragraphs: [
      "Zizhen Studio creates and distributes digital products, which may include software applications, productivity and design templates (such as Figma and Notion templates), downloadable resource packs, and subscription or membership services.",
      "All products are delivered electronically via instant download, license key, account access, or email confirmation. No physical items are shipped. Product features, compatibility requirements, and pricing are clearly presented on the relevant product or checkout page before you complete a purchase.",
      "We continuously refine our tools and templates and reserve the right to update, modify, or discontinue any product or feature at any time without prior notice.",
    ],
  },
  {
    index: "03",
    title: "License & Acceptable Use",
    paragraphs: [
      "Upon completed payment (or upon obtaining a free resource), Zizhen Studio grants you a limited, non-exclusive, non-transferable, revocable license to use the digital product for your personal or internal business projects in accordance with the license tier selected at checkout.",
    ],
    bullets: [
      "You may customize templates and use software tools for your own personal or client-facing work where permitted by the product description.",
      "You may not resell, redistribute, sublicense, rent, or publicly share original source files, download links, or license keys.",
      "You may not misrepresent our templates, designs, or software as your own original template or competing product for resale.",
      "You may not attempt to reverse engineer, bypass licensing mechanisms, or use our products in connection with any unlawful, harmful, or infringing activity.",
    ],
  },
  {
    index: "04",
    title: "Payments & Merchant of Record",
    paragraphs: [
      "Payments for digital products offered by Zizhen Studio are processed by authorized third-party Merchant of Record (MoR) platforms, including Creem (creem.io) or other payment partners clearly displayed during checkout.",
      "When you complete a purchase through a Merchant of Record such as Creem, that platform acts as the Merchant of Record for the transaction and handles payment processing, invoicing, currency conversion, fraud prevention, and the calculation, collection, and remittance of applicable sales tax, VAT, or GST.",
      "All prices are displayed prior to payment confirmation. If a product is offered as a recurring subscription or membership, billing frequency, renewal terms, and cancellation instructions are disclosed at checkout, and you may cancel at any time prior to the next billing cycle to avoid future charges.",
    ],
  },
  {
    index: "05",
    title: "Refund Policy",
    paragraphs: [
      "Because our products are digital goods delivered electronically, purchases are generally non-refundable once the product has been downloaded, accessed, or activated.",
      "However, we aim to be fair and transparent. You may request a full refund within 14 calendar days of your original purchase date under any of the following conditions:",
    ],
    bullets: [
      "You have not downloaded, accessed, or activated the purchased digital product or license key.",
      "The product suffers from a reproducible technical defect, corrupted file, or material discrepancy from its description that we are unable to resolve within a reasonable timeframe.",
      "You were billed more than once for the same order due to a duplicate transaction.",
    ],
    closing:
      "To request a refund, please email support@zuozizhen.com within 14 days of purchase with your order number, purchase email address, and a brief explanation. Approved refunds are returned to your original payment method via our Merchant of Record (such as Creem) within standard processor timelines, typically 5 to 10 business days.",
  },
  {
    index: "06",
    title: "Intellectual Property",
    paragraphs: [
      "All software code, design templates, visual assets, documentation, branding, and content published on https://zuozizhen.com or included in our digital products are the exclusive intellectual property of Zizhen Studio or its respective licensors and are protected by applicable copyright and intellectual property laws.",
      "Purchasing or downloading a digital product grants you usage rights under Section 03 only and does not transfer any ownership or intellectual property title to you.",
    ],
  },
  {
    index: "07",
    title: "Disclaimers & Limitation of Liability",
    paragraphs: [
      'Our website and digital products are provided on an "as is" and "as available" basis without warranties of any kind, whether express or implied, including but not limited to implied warranties of merchantability, fitness for a particular purpose, compatibility with every third-party platform update, or non-infringement.',
      "To the maximum extent permitted by applicable law, Zizhen Studio shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or for any loss of profits, revenue, data, or business opportunities arising out of or related to your use of or inability to use our website or products.",
      "In any event, our total aggregate liability for any claim arising out of or relating to a purchased digital product shall not exceed the total amount you actually paid for that product during the twelve (12) months immediately preceding the claim.",
    ],
  },
  {
    index: "08",
    title: "Updates to These Terms",
    paragraphs: [
      'We may revise these Terms of Service periodically to reflect updates to our digital products, payment partners, or legal requirements. Any changes take effect when posted on this page with an updated "Last updated" date. Your continued use of our website or products following any update constitutes acceptance of the revised terms.',
    ],
  },
] as const;

function TermsPage() {
  return (
    <MinimalPage backTo="/" backLabel="zuozizhen.com" showProgress>
      <div lang="en">
        <header className="animate-minimal-enter">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h1 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--m-fg)]">
              Terms of Service
            </h1>
            <span className="font-mono-tech text-[11px] tracking-[0.04em] text-[var(--m-fg-4)] uppercase">
              Last updated · December 2026
            </span>
          </div>

          <p className="mt-3 text-[14px] leading-[1.85] text-[var(--m-fg-2)]">
            These Terms of Service govern your access to{" "}
            <a
              href={SITE_URL}
              className="text-[var(--m-fg)] underline decoration-[var(--m-fg-4)] underline-offset-4 transition-colors hover:decoration-[var(--m-fg)]"
            >
              zuozizhen.com
            </a>{" "}
            and the purchase or use of digital software, templates, and memberships offered by{" "}
            <span className="font-medium text-[var(--m-fg)]">Zizhen Studio</span>.
          </p>

          <dl className="mt-7 grid grid-cols-1 gap-x-6 gap-y-3 border-y border-[var(--m-border)] py-4 text-[12.5px] sm:grid-cols-3">
            <div>
              <dt className="font-mono-tech text-[10.5px] tracking-[0.05em] text-[var(--m-fg-4)] uppercase">
                Operator
              </dt>
              <dd className="mt-1 text-[var(--m-fg)]">Zizhen Studio</dd>
            </div>
            <div>
              <dt className="font-mono-tech text-[10.5px] tracking-[0.05em] text-[var(--m-fg-4)] uppercase">
                Website
              </dt>
              <dd className="mt-1">
                <a
                  href={SITE_URL}
                  className="text-[var(--m-fg)] transition-opacity hover:opacity-75"
                >
                  zuozizhen.com
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-mono-tech text-[10.5px] tracking-[0.05em] text-[var(--m-fg-4)] uppercase">
                Contact
              </dt>
              <dd className="mt-1">
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="font-mono-tech text-[12px] text-[var(--m-fg)] underline decoration-[var(--m-fg-4)] underline-offset-4 transition-colors hover:decoration-[var(--m-fg)]"
                >
                  {SUPPORT_EMAIL}
                </a>
              </dd>
            </div>
          </dl>
        </header>

        <div className="animate-minimal-enter mt-10 space-y-10" style={{ animationDelay: "45ms" }}>
          {TERMS_SECTIONS.map((section) => (
            <section key={section.index} className="space-y-3">
              <h2 className="flex items-baseline gap-2.5 text-[15px] font-medium tracking-[-0.015em] text-[var(--m-fg)]">
                <span className="font-mono-tech text-[11px] font-normal tracking-[0.04em] text-[var(--m-fg-4)]">
                  {section.index}
                </span>
                <span>{section.title}</span>
              </h2>

              <div className="space-y-3 text-[14px] leading-[1.85] text-[var(--m-fg-2)]">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}

                {"bullets" in section && section.bullets ? (
                  <ul className="space-y-2 pt-0.5">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-[10px] h-1 w-1 shrink-0 rounded-full bg-[var(--m-fg-4)]"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {"closing" in section && section.closing ? <p>{section.closing}</p> : null}
              </div>
            </section>
          ))}

          <section className="space-y-3">
            <h2 className="flex items-baseline gap-2.5 text-[15px] font-medium tracking-[-0.015em] text-[var(--m-fg)]">
              <span className="font-mono-tech text-[11px] font-normal tracking-[0.04em] text-[var(--m-fg-4)]">
                09
              </span>
              <span>Contact</span>
            </h2>
            <p className="text-[14px] leading-[1.85] text-[var(--m-fg-2)]">
              If you have any questions about these Terms of Service, licensing, billing, or refund
              requests, please contact{" "}
              <span className="font-medium text-[var(--m-fg)]">Zizhen Studio</span> at{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="font-mono-tech text-[13px] text-[var(--m-fg)] underline decoration-[var(--m-fg-4)] underline-offset-4 transition-colors hover:decoration-[var(--m-fg)]"
              >
                {SUPPORT_EMAIL}
              </a>
              . We aim to respond to all inquiries within two business days.
            </p>
          </section>
        </div>
      </div>
    </MinimalPage>
  );
}
