import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  ...pageMetadata("/privacy", "Privacy Policy | ToolOut", "How ToolOut handles local files, accounts, contact messages, online tools, cookies, and advertising."),
};

export default function PrivacyPage() {
  return (
    <article className="info-page safe-container">
      <Link href="/">← Back to tools</Link>
      <span className="label-kicker">YOUR INFORMATION</span>
      <h1>Privacy, explained clearly.</h1>
      <p className="info-intro">Last updated: 26 September 2026. ToolOut is operated by Mritunjay Kumar in India. This page explains the information used by our website and its tools.</p>

      <section>
        <h2>Files and local processing</h2>
        <p>Tools such as text utilities, image resizing, and PDF editing process their input in your browser. Selecting a file for a local tool does not by itself upload it to ToolOut. Downloaded results are saved where your browser normally saves files. Local file processing does not mean that the website makes no network requests: pages can load fonts, libraries, AI model files, and other resources from external services.</p>
        <p>Review the individual tool before entering sensitive information. Online features described below send the information needed for their task to a service outside your browser.</p>
      </section>

      <section>
        <h2>Accounts and saved tools</h2>
        <p>If you create an account, Supabase handles authentication and stores your email address, username, account identifier, and authentication information. Authentication cookies keep you signed in. We use account information to provide sign-in, email confirmation, password recovery, and your saved toolbox.</p>
        <p>Saved and recently opened tool identifiers are stored in this browser. When you sign in, these preferences are also saved to your account in Supabase and merged across devices. This sync concerns the tools you use, not the contents of files you process in local tools. Theme choices, font preferences, and some tool drafts or settings also use browser storage.</p>
      </section>

      <section>
        <h2>Online tools and external providers</h2>
        <ul>
          <li>AI resume features send the input you submit to ToolOut&apos;s API, which may forward it to OpenRouter and the selected model provider. This can include resume text, job descriptions, and instructions.</li>
          <li>Domain lookups send the domain you enter to online lookup services.</li>
          <li>Connecting Gmail uses Google and Firebase authentication. When you send a campaign, recipients and message contents are sent through the Gmail API with your authorization. You can revoke ToolOut&apos;s access in your <a href="https://myaccount.google.com/connections" target="_blank" rel="noopener noreferrer">Google account connections</a>.</li>
        </ul>
        <p>Providers apply their own privacy and retention practices. See <a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer">Supabase&apos;s privacy policy</a>, <a href="https://openrouter.ai/privacy" target="_blank" rel="noopener noreferrer">OpenRouter&apos;s privacy policy</a>, and <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google&apos;s privacy policy</a>.</p>
      </section>

      <section>
        <h2>Quiz Maker</h2>
        <p>The MCQ Quiz Maker is not a purely in-browser tool. To let you share a quiz and score responses, the quizzes you create — their questions, options, and settings — are stored in Supabase under your account. When a signed-in participant attempts a quiz, their selected answers, score, and submission time are also stored there so the quiz&apos;s creator can view results and per-question analytics. A creator can see the ToolOut username of participants who responded to their quizzes. Correct answers are graded on the server and are not sent to a participant&apos;s browser before they submit. Deleting a quiz removes its questions and stored responses.</p>
      </section>

      <section>
        <h2>Contact messages</h2>
        <p>Submitting our contact form sends your name, email address, subject, and message to ToolOut and stores them in Supabase so we can read and respond to your request. The separate &quot;Email instead&quot; button prepares a draft in your own email application; you must send that draft yourself. Direct emails are handled through email services.</p>
        <p>Please send only the details needed to explain your question. Do not include passwords, access tokens, or private documents.</p>
      </section>

      <section>
        <h2>Cookies, advertising, and analytics</h2>
        <p>The image compressor and word counter emit tool-open, processing, failure and download-action events through the existing Tag Manager integration. Event payloads contain only an event name and tool identifier, without filenames, text, image contents or error details.</p>
        <p>Google AdSense loads only after you accept analytics and advertising cookies in our cookie banner. Google Tag Manager loads on every page, with analytics and advertising cookies switched off until you accept. If you choose Essential Only, or make no choice, Google tags may still send limited signals without cookies, such as the page visited, browser type and IP address. You can change your choice at any time from Cookie settings in the footer.</p>
        <p>ToolOut integrates Google AdSense and Google Tag Manager. When advertising is enabled, third-party vendors, including Google, may use cookies to serve ads based on your previous visits to this website or other websites. Google&apos;s advertising cookies allow Google and its partners to personalize ads. Tags configured through Tag Manager may collect usage information such as pages visited, device and browser details, and network identifiers.</p>
        <p>You can manage personalized Google ads in <a href="https://myadcenter.google.com/" target="_blank" rel="noopener noreferrer">My Ad Center</a> and learn about participating vendors&apos; choices at <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">YourAdChoices</a>. See <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">how Google uses information from partner sites</a>. Where a consent message is displayed, use its controls to manage your choices. Browser cookie settings provide additional controls.</p>
      </section>

      <section>
        <h2>Storage and your choices</h2>
        <p>Clearing your browser&apos;s site data removes local preferences and drafts and may sign you out. It does not delete your account, synced preferences, or previously submitted contact messages. Signing back in may restore synced tool preferences.</p>
        <p>To request access, correction, or deletion of account information or a contact message, email <a href="mailto:support@toolout.online">support@toolout.online</a> from the associated email address. We may need to verify the request before changing account data. Information already sent to an external service is also subject to that service&apos;s controls.</p>
      </section>

      <section>
        <h2>Questions and updates</h2>
        <p>We update this page when the site&apos;s features or data handling change. For privacy questions, contact <a href="mailto:support@toolout.online">support@toolout.online</a> or use the <Link href="/contact">contact page</Link>.</p>
      </section>
    </article>
  );
}
