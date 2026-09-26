"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Loader2, Mail, Send } from "lucide-react";
import { submitContact, type ContactState } from "./actions";

export default function ContactClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Tool feedback");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [state, formAction, pending] = useActionState<ContactState, FormData>(submitContact, {});

  const body = `Name: ${name}\nReply to: ${email}\n\n${message}`;
  const openDraft = () => {
    window.location.href = `mailto:support@toolout.online?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setNotice("Your email app should open with a draft. Review it and press Send there.");
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n${body}`);
      setNotice("Message copied. Paste it into an email to support@toolout.online.");
    } catch {
      setNotice("Copy is unavailable in this browser. Select your message and copy it manually.");
    }
  };

  return (
    <div className="info-page safe-container">
      <Link href="/">← Back to tools</Link>
      <span className="label-kicker">WE’RE LISTENING</span>
      <h1>A better toolbox starts with you.</h1>
      <p className="info-intro">
        Found a bug, have a tool idea, or need a hand? Tell us what would make your next task easier.
      </p>
      <div className="contact-grid">
        {state.sent ? (
          <div className="contact-form contact-sent" role="status">
            <span className="auth-confirm-icon">
              <Check size={26} />
            </span>
            <h2>Message sent</h2>
            <p>
              Thanks{name ? `, ${name}` : ""} — we’ve got your note and will reply to{" "}
              {email || "your email"} if it needs a response.
            </p>
          </div>
        ) : (
          <form action={formAction} className="contact-form">
            <h2>Write to ToolOut</h2>
            <p>Your name, email, and message are stored so ToolOut can respond. <Link href="/privacy">Read the privacy policy</Link>.</p>
            <label>
              Your name
              <input name="name" required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </label>
            <label>
              Your email
              <input name="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </label>
            <label>
              Subject
              <input name="subject" required value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={150} />
            </label>
            <label>
              Your message
              <textarea
                name="message"
                rows={7}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={5000}
                placeholder="Which tool were you using, and what happened? Please leave out passwords and private documents."
              />
            </label>
            {/* Honeypot: real people never fill a hidden field. */}
            <input type="text" name="company" tabIndex={-1} autoComplete="off" className="auth-hp" aria-hidden="true" />
            {state.error && (
              <p className="auth-error" role="alert">
                {state.error}
              </p>
            )}
            <div className="contact-buttons">
              <button type="submit" className="primary-action" disabled={pending}>
                {pending ? (
                  <>
                    <Loader2 size={16} className="auth-spin" /> Sending…
                  </>
                ) : (
                  <>
                    Send message <Send size={15} />
                  </>
                )}
              </button>
              <button type="button" className="text-action" onClick={openDraft}>
                <Mail size={15} /> Email instead
              </button>
              <button type="button" className="text-action" onClick={copy}>
                <Copy size={15} /> Copy message
              </button>
            </div>
            <p role="status">{notice}</p>
          </form>
        )}
        <aside className="contact-aside">
          <Mail size={25} />
          <h2>A direct line.</h2>
          <a href="mailto:support@toolout.online">support@toolout.online</a>
          <p>
            For a bug report, include the tool name, your browser and device, and the steps that led
            to the issue.
          </p>
          <h2>Your work is personal.</h2>
          <p>Please describe the problem without including sensitive documents or credentials.</p>
          <Link href="/privacy">
            Read our privacy policy <ArrowUpRight size={14} />
          </Link>
        </aside>
      </div>
    </div>
  );
}
