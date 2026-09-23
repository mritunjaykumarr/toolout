"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Copy, Mail } from "lucide-react";

export default function ContactClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Tool feedback");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const body = `Name: ${name}\nReply to: ${email}\n\n${message}`;
  const prepare = (event: React.FormEvent) => {
    event.preventDefault();
    window.location.href = `mailto:support@toolout.online?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setNotice("Your email app should open with a draft. Review it and press Send there. If no app opens, copy your message and email support@toolout.online.");
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(`Subject: ${subject}\n${body}`); setNotice("Message copied. Paste it into an email to support@toolout.online."); }
    catch { setNotice("Copy is unavailable in this browser. Select your message and copy it manually."); }
  };
  return <div className="info-page safe-container"><Link href="/">← Back to tools</Link><span className="label-kicker">WE’RE LISTENING</span><h1>A better toolbox starts with you.</h1><p className="info-intro">Found a bug, have a tool idea, or need a hand? Tell us what would make your next task easier.</p><div className="contact-grid"><form onSubmit={prepare} className="contact-form"><h2>Write to ToolOut</h2><p>This form prepares an email in your own email app.</p><label>Your name<input required value={name} onChange={event => setName(event.target.value)} autoComplete="name" /></label><label>Your email<input type="email" required value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" /></label><label>Subject<input required value={subject} onChange={event => setSubject(event.target.value)} maxLength={150} /></label><label>Your message<textarea rows={7} required value={message} onChange={event => setMessage(event.target.value)} maxLength={5000} placeholder="Which tool were you using, and what happened? Please leave out passwords and private documents." /></label><div className="contact-buttons"><button type="submit" className="primary-action">Open email draft <ArrowUpRight size={16} /></button><button type="button" className="text-action" onClick={copy}><Copy size={15} /> Copy message</button></div><p role="status">{notice}</p></form><aside className="contact-aside"><Mail size={25} /><h2>A direct line.</h2><a href="mailto:support@toolout.online">support@toolout.online</a><p>For a bug report, include the tool name, your browser and device, and the steps that led to the issue.</p><h2>Your work is personal.</h2><p>Please describe the problem without including sensitive documents or credentials.</p><Link href="/privacy">Read our privacy policy <ArrowUpRight size={14} /></Link></aside></div></div>;
}
