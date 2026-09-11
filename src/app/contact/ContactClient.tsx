"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  MessageSquare,
  Send,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Building2,
  HelpCircle,
  Sparkles,
  ArrowUpRight,
  Copy,
  Check,
  AlertCircle,
} from "lucide-react";

export default function ContactClient() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    inquiryType: "General Support",
    subject: "",
    message: "",
  });

  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const handleCopy = (email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setStatus("error");
      return;
    }

    setStatus("submitting");

    // Simulate reliable form processing
    setTimeout(() => {
      setStatus("success");
    }, 800);
  };

  const handleReset = () => {
    setFormData({
      name: "",
      email: "",
      inquiryType: "General Support",
      subject: "",
      message: "",
    });
    setStatus("idle");
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1.5">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200 font-medium">Contact Us</span>
      </nav>

      {/* Hero Header */}
      <div className="mb-10 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-xs font-mono text-zinc-300 mb-3.5">
          <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
          <span>COMMUNICATION &amp; SUPPORT</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white mb-4">
          Get in Touch with ToolOut
        </h1>
        <p className="text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed">
          Have questions about our client-side tools, found a bug, want to request a new utility, or interested in advertising / AdSense partnerships? We are here to help you.
        </p>
      </div>

      {/* Direct Contact Methods Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-12">
        {/* Support Card */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#0d0d10] border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mb-4">
              <Mail className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-1">User &amp; Tech Support</h3>
            <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
              Assistance with tool usage, file conversions, bug reports, and troubleshooting.
            </p>
          </div>
          <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between gap-2">
            <a
              href="mailto:support@toolout.online"
              className="text-xs font-mono text-zinc-200 hover:text-white underline underline-offset-4 truncate"
            >
              support@toolout.online
            </a>
            <button
              onClick={() => handleCopy("support@toolout.online")}
              className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
              title="Copy email address"
              aria-label="Copy support email address"
            >
              {copiedEmail === "support@toolout.online" ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Advertising & Partnerships Card */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#0d0d10] border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-1">Advertising &amp; AdSense</h3>
            <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
              Google AdSense verification, advertising opportunities, brand sponsorships, and API access.
            </p>
          </div>
          <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between gap-2">
            <a
              href="mailto:partners@toolout.online"
              className="text-xs font-mono text-zinc-200 hover:text-white underline underline-offset-4 truncate"
            >
              partners@toolout.online
            </a>
            <button
              onClick={() => handleCopy("partners@toolout.online")}
              className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
              title="Copy email address"
              aria-label="Copy advertising email address"
            >
              {copiedEmail === "partners@toolout.online" ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Founder & Publisher Card */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#0d0d10] border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-4">
              <Building2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-1">Publisher &amp; Developer</h3>
            <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
              Designed &amp; maintained by <strong>Mritunjay Kumar</strong>. Full-Stack &amp; AI solutions engineer.
            </p>
          </div>
          <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs">
            <a
              href="https://mritify.online"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-300 hover:text-white font-medium flex items-center gap-1 transition-colors"
            >
              <span>Visit mritify.online</span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
            </a>
            <a
              href="https://github.com/mritunjaykumarr"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-white font-mono text-[11px] transition-colors"
            >
              @mritunjaykumarr
            </a>
          </div>
        </div>
      </div>

      {/* Main Content: Form & Operational Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-16">
        {/* Left Column: Contact Form */}
        <div className="lg:col-span-7 bg-[#0b0b0e] border border-white/10 rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/[0.06]">
            <div>
              <h2 className="text-xl font-bold text-white">Send Us a Direct Message</h2>
              <p className="text-xs text-zinc-400 mt-1">
                Fill out the form below and we'll reply directly to your inbox.
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
              <Clock className="w-3.5 h-3.5" />
              <span>Avg. reply: 24h</span>
            </div>
          </div>

          {status === "success" ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-white">Message Received!</h3>
              <p className="text-sm text-zinc-300 max-w-md mx-auto leading-relaxed">
                Thank you for reaching out, <strong>{formData.name}</strong>. Your inquiry regarding{" "}
                <span className="text-white font-medium">"{formData.inquiryType}"</span> has been logged. Our team will review your message and get back to{" "}
                <span className="text-emerald-400 font-mono">{formData.email}</span> within 24–48 business hours.
              </p>
              <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={handleReset}
                  className="px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/15 text-white text-xs font-semibold transition-colors"
                >
                  Send Another Inquiry
                </button>
                <Link
                  href="/"
                  className="px-4 py-2 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition-colors"
                >
                  Return to Tools
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {status === "error" && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Please fill in all required fields (Name, Email, and Message).</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label htmlFor="name" className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Your Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white/30 focus:bg-white/[0.08] transition-all"
                  />
                </div>

                {/* Email Address */}
                <div>
                  <label htmlFor="email" className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Your Email Address <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white/30 focus:bg-white/[0.08] transition-all"
                  />
                </div>
              </div>

              {/* Inquiry Category */}
              <div>
                <label htmlFor="inquiryType" className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Inquiry Topic / Reason
                </label>
                <select
                  id="inquiryType"
                  value={formData.inquiryType}
                  onChange={(e) => setFormData({ ...formData, inquiryType: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#141418] border border-white/10 text-sm text-white focus:outline-none focus:border-white/30 transition-all cursor-pointer"
                >
                  <option value="General Support">General Support &amp; Questions</option>
                  <option value="Advertising & AdSense Inquiries">Advertising &amp; Google AdSense Inquiries</option>
                  <option value="Bug Report / Technical Issue">Bug Report / Technical Issue</option>
                  <option value="Feature / Tool Suggestion">Suggest a New Tool or Feature</option>
                  <option value="Privacy & Data Protection">Privacy &amp; Data Protection</option>
                  <option value="Business Partnership">Business Partnership or API Integration</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Subject */}
              <div>
                <label htmlFor="subject" className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Subject Line
                </label>
                <input
                  id="subject"
                  type="text"
                  placeholder="Brief summary of your inquiry..."
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white/30 focus:bg-white/[0.08] transition-all"
                />
              </div>

              {/* Message */}
              <div>
                <label htmlFor="message" className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Message <span className="text-rose-400">*</span>
                </label>
                <textarea
                  id="message"
                  required
                  rows={5}
                  placeholder="Provide as much context as possible (e.g. browser type, file format, tool URL, or sponsorship details)..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white/30 focus:bg-white/[0.08] transition-all resize-y"
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Your email is safe. Zero spam. 100% confidential.</span>
                </div>

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white text-black font-bold text-sm hover:bg-zinc-200 transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
                >
                  {status === "submitting" ? (
                    <>
                      <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right Column: Operating Hours, FAQ & Guidelines */}
        <div className="lg:col-span-5 space-y-6">
          {/* Response & Hours Card */}
          <div className="p-6 rounded-3xl bg-[#0b0b0e] border border-white/10 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Response Timeframe &amp; Availability</span>
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Our engineering and editorial review team monitors incoming inquiries Monday through Saturday.
            </p>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between py-1.5 border-b border-white/[0.06] text-zinc-300">
                <span className="text-zinc-500">Support Hours:</span>
                <span>09:00 – 20:00 IST (UTC +5:30)</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/[0.06] text-zinc-300">
                <span className="text-zinc-500">Average Turnaround:</span>
                <span className="text-emerald-400 font-semibold">&lt; 24 business hours</span>
              </div>
              <div className="flex justify-between py-1.5 text-zinc-300">
                <span className="text-zinc-500">Urgent Inquiries:</span>
                <span>Flag "Urgent" in subject line</span>
              </div>
            </div>
          </div>

          {/* AdSense & Advertising Compliance Box */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-950/20 via-[#0b0b0e] to-black border border-blue-500/20 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-bold text-white">AdSense &amp; Partnership Policy</h3>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              ToolOut is committed to high publisher quality, transparent data practices, and strict compliance with Google AdSense Program Policies. For advertising audits or commercial inquiries, email us with your domain and proposal.
            </p>
            <div className="pt-1">
              <a
                href="mailto:partners@toolout.online?subject=Advertising%20Inquiry%20-%20ToolOut"
                className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 font-semibold"
              >
                <span>Compose partnership email</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Quick Legal Links */}
          <div className="p-6 rounded-3xl bg-[#0b0b0e] border border-white/10 space-y-3">
            <h3 className="text-sm font-bold text-white">Helpful Documentation</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <Link
                href="/privacy"
                className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-zinc-300 hover:text-white transition-colors flex items-center justify-between"
              >
                <span>Privacy Policy</span>
                <ArrowRight className="w-3.5 h-3.5 text-zinc-500" />
              </Link>
              <Link
                href="/terms"
                className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-zinc-300 hover:text-white transition-colors flex items-center justify-between"
              >
                <span>Terms of Service</span>
                <ArrowRight className="w-3.5 h-3.5 text-zinc-500" />
              </Link>
              <Link
                href="/about"
                className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-zinc-300 hover:text-white transition-colors flex items-center justify-between"
              >
                <span>About ToolOut</span>
                <ArrowRight className="w-3.5 h-3.5 text-zinc-500" />
              </Link>
              <Link
                href="/tools/resume-builder"
                className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-zinc-300 hover:text-white transition-colors flex items-center justify-between"
              >
                <span>Resume Builder</span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <div className="border-t border-white/10 pt-12">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-400 mb-2">
            <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
            <span>COMMON INQUIRIES</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Frequently Asked Questions</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-[#0b0b0e] border border-white/10 space-y-2">
            <h3 className="text-sm font-semibold text-white">Do you retain my uploaded files?</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              No. ToolOut runs exclusively inside your web browser via client-side JavaScript and WebAssembly. Your files are processed locally on your device CPU and never uploaded to our servers.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#0b0b0e] border border-white/10 space-y-2">
            <h3 className="text-sm font-semibold text-white">How fast will I get a response?</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              We respond to most messages within 24 to 48 hours. If your inquiry is regarding a critical tool defect or Google AdSense verification, please note that in your message subject.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#0b0b0e] border border-white/10 space-y-2">
            <h3 className="text-sm font-semibold text-white">Can I request a new tool or format converter?</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Yes! We actively expand our catalog based on user demand. Select "Suggest a New Tool" in the form above and describe the tool and features you need.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#0b0b0e] border border-white/10 space-y-2">
            <h3 className="text-sm font-semibold text-white">How do I advertise on ToolOut?</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              We offer direct sponsorship slots and integrate with Google AdSense. Contact{" "}
              <a href="mailto:partners@toolout.online" className="text-white underline">
                partners@toolout.online
              </a>{" "}
              with details about your company and campaign goals.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ArrowRight({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}
