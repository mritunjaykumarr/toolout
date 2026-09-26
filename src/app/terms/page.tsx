import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service | ToolOut",
  description: "Usage terms, tool limitations, account responsibilities, and contact information for ToolOut.",
  alternates: { canonical: "https://toolout.online/terms" },
};

export default function TermsPage() {
  return (
    <article className="info-page safe-container">
      <Link href="/">← Back to tools</Link>
      <span className="label-kicker">TERMS OF SERVICE</span>
      <h1>Using ToolOut.</h1>
      <p className="info-intro">Last updated: 26 September 2026. ToolOut is a collection of online utilities operated by Mritunjay Kumar in India. These terms apply when you use toolout.online.</p>

      <section>
        <h2>Your files and account</h2>
        <p>You may use the available tools for personal and commercial tasks. You retain your rights in the content you provide; using ToolOut does not transfer ownership of your files to us. Only process files and information you have permission to use.</p>
        <p>If you create an account, keep your login details private and provide an email address you control. You are responsible for actions you authorize through your account and connected services.</p>
      </section>

      <section>
        <h2>Processing and outside services</h2>
        <p>Many utilities work in your browser. Accounts, contact forms, AI assistance, domain lookups, and connected email features also use online services. Read the <Link href="/privacy">privacy policy</Link> for the information involved. External providers have their own terms, availability, quotas, and permissions.</p>
        <p>ToolOut is an independent project. Naming a third-party service or linking to an official resource does not mean that service endorses ToolOut.</p>
      </section>

      <section>
        <h2>Check your results</h2>
        <p>Tools are provided as available. File conversion can change formatting, fonts, image quality, and document structure. Keep an original copy and inspect the downloaded result before using it.</p>
        <p>AI suggestions and resume scores can be incomplete or wrong and do not guarantee a job, interview, or acceptance by an applicant tracking system. Photo tools do not guarantee acceptance by an examination or passport authority. Check the current requirements of the organization receiving your work.</p>
        <p>Availability, accuracy, successful delivery of an email, and uninterrupted access are not guaranteed. Features may change as the project is maintained.</p>
      </section>

      <section>
        <h2>Acceptable use</h2>
        <p>Do not use ToolOut to distribute malware, impersonate others, send unsolicited or deceptive messages, infringe copyright, or access information without permission. Do not abuse APIs or interfere with the service. Connected email tools must be used in accordance with the provider&apos;s sending limits and acceptable-use rules.</p>
      </section>

      <section>
        <h2>Questions or reports</h2>
        <p>For support, a rights complaint, or a question about these terms, email <a href="mailto:support@toolout.online">support@toolout.online</a> or use the <Link href="/contact">contact page</Link>. Include the relevant page or tool and a description of the issue without sharing private credentials.</p>
      </section>
    </article>
  );
}
