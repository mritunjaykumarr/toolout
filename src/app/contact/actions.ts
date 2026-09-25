"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export type ContactState = { error?: string; sent?: boolean };

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

// Stores a contact submission in Supabase (contact_messages). RLS allows anon INSERT only —
// there is no SELECT policy, so submissions are readable only from the dashboard.
export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  if (formData.get("company")) return { sent: true }; // honeypot — feign success, store nothing

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const subject = String(formData.get("subject") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  if (!name || !email || !message) return { error: "Please add your name, email, and a message." };
  if (!isEmail(email)) return { error: "That email address doesn’t look right." };
  if (subject.length > 150 || message.length > 5000) {
    return { error: "Your message is a little too long. Please shorten it and try again." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("contact_messages").insert({
    name: name.slice(0, 120),
    email: email.slice(0, 200),
    subject: subject.slice(0, 150) || "Tool feedback",
    message: message.slice(0, 5000),
  });
  if (error) {
    console.warn("Contact insert failed:", error.message);
    return {
      error: "We couldn’t send your message just now. Please email support@toolout.online instead.",
    };
  }
  return { sent: true };
}
