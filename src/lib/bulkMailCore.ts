export interface Recipient {
  email: string;
  name?: string;
  company?: string;
  [key: string]: string | undefined;
}

export interface SendStatusProgress {
  total: number;
  sent: number;
  failed: number;
  inProgress: boolean;
  currentEmail: string;
  logs: Array<{ email: string; success: boolean; message: string; timestamp: string }>;
}

export function parseCsvContent(text: string): Recipient[] {
  const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length === 0) return [];

  // Parse header
  const headers = lines[0].split(",").map(h => h.trim().replace(/^["']|["']$/g, "").toLowerCase());
  const emailIdx = headers.findIndex(h => h.includes("email") || h.includes("mail"));
  const nameIdx = headers.findIndex(h => h.includes("name"));
  const companyIdx = headers.findIndex(h => h.includes("company") || h.includes("org"));

  const validRecipients: Recipient[] = [];
  const seenEmails = new Set<string>();

  for (let i = 1; i < lines.length; i++) {
    const rawLine = lines[i].trim();
    if (!rawLine) continue;

    // Split CSV respecting quoted values
    const parts = rawLine.split(",").map(v => v.trim().replace(/^["']|["']$/g, ""));
    const email = (emailIdx !== -1 ? parts[emailIdx] : parts[0])?.toLowerCase().trim();

    if (email && email.includes("@") && email.includes(".") && !seenEmails.has(email)) {
      seenEmails.add(email);
      const recipient: Recipient = { email };

      if (nameIdx !== -1 && parts[nameIdx]) {
        recipient.name = parts[nameIdx];
      }
      if (companyIdx !== -1 && parts[companyIdx]) {
        recipient.company = parts[companyIdx];
      }

      // Add other columns
      headers.forEach((h, idx) => {
        if (idx < parts.length && parts[idx] && !recipient[h]) {
          recipient[h] = parts[idx];
        }
      });

      validRecipients.push(recipient);
    }
  }

  return validRecipients;
}

export function interpolateTemplate(template: string, data: Recipient): string {
  let result = template;
  for (const [key, value] of Object.entries(data)) {
    if (value) {
      const regex = new RegExp(`\\{${key}\\}`, "gi");
      result = result.replace(regex, value);
    }
  }
  // Fallbacks for standard tokens if not supplied
  result = result.replace(/\{name\}/gi, "there");
  result = result.replace(/\{company\}/gi, "your company");
  return result;
}

export function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function buildRawEmail(params: {
  to: string;
  fromName?: string;
  fromEmail?: string;
  subject: string;
  html: string;
}): string {
  const { to, fromName, fromEmail, subject, html } = params;

  let fromHeader = "";
  if (fromName && fromEmail) {
    fromHeader = `From: =?UTF-8?B?${btoa(unescape(encodeURIComponent(fromName)))}?= <${fromEmail}>\r\n`;
  } else if (fromEmail) {
    fromHeader = `From: <${fromEmail}>\r\n`;
  }

  const encodedSubject = `=?UTF-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`;

  const emailLines = [
    fromHeader,
    `To: <${to}>\r\n`,
    `Subject: ${encodedSubject}\r\n`,
    "MIME-Version: 1.0\r\n",
    "Content-Type: text/html; charset=UTF-8\r\n",
    "Content-Transfer-Encoding: 7bit\r\n",
    "\r\n",
    html
  ].join("");

  return toBase64Url(emailLines);
}

export async function sendViaGmailApi(params: {
  accessToken: string;
  rawEmail: string;
}): Promise<any> {
  const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ raw: params.rawEmail })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.message || "Failed to deliver email through Gmail API");
  }

  return data;
}

export const delay = (ms: number) => new Promise(res => setTimeout(res, ms));
