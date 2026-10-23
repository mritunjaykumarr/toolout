import { NextRequest, NextResponse } from "next/server";
import { createHmac, createHash } from "node:crypto";

export const runtime = "nodejs";
export const maxDuration = 60;

function hmac(key: string | Buffer, value: string) {
  return createHmac("sha256", key).update(value).digest();
}

export async function POST(request: NextRequest) {
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const accessKey = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucket = (process.env.R2_BUCKET_NAME || "retailconnect-uploads").trim();
  const publicBase = (process.env.R2_PUBLIC_BASE_URL || "https://pub-66c32af4d2364b4eb11f9bda62222e2f.r2.dev").replace(/\/$/, "");
  // R2 is optional for analysis: the browser can still extract and send page text
  // to the checker when storage credentials have not been added to the deployment.
  if (!accountId || !accessKey || !secretKey) {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Choose a PDF or DOCX file first." }, { status: 400 });
    if (!/\.(pdf|docx)$/i.test(file.name)) return NextResponse.json({ error: "Only PDF and DOCX files are supported." }, { status: 400 });
    if (file.size > 25 * 1024 * 1024) return NextResponse.json({ error: "Keep documents under 25 MB." }, { status: 400 });
    return NextResponse.json({ uploaded: false, name: file.name, size: file.size, warning: "R2 storage is not configured; checking this document locally." });
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Choose a PDF or DOCX file first." }, { status: 400 });
    if (!/\.(pdf|docx)$/i.test(file.name)) return NextResponse.json({ error: "Only PDF and DOCX files are supported." }, { status: 400 });
    if (file.size > 25 * 1024 * 1024) return NextResponse.json({ error: "Keep documents under 25 MB." }, { status: 400 });

    const bytes = Buffer.from(await file.arrayBuffer());
    const now = new Date();
    const amzDate = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const dateStamp = amzDate.slice(0, 8);
    const region = "auto";
    const host = `${accountId}.r2.cloudflarestorage.com`;
    const key = `ai-checks/${dateStamp}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
    const encodedKey = key.split("/").map(encodeURIComponent).join("/");
    const payloadHash = createHash("sha256").update(bytes).digest("hex");
    const canonicalHeaders = `content-type:${file.type || "application/octet-stream"}\nhost:${host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`;
    const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";
    const canonicalRequest = `PUT\n/${bucket}/${encodedKey}\n\n${canonicalHeaders}\n${signedHeaders}\n${payloadHash}`;
    const credentialScope = `${dateStamp}/${region}/s3/aws4_request`;
    const stringToSign = `AWS4-HMAC-SHA256\n${amzDate}\n${credentialScope}\n${createHash("sha256").update(canonicalRequest).digest("hex")}`;
    const signingKey = hmac(hmac(hmac(hmac(`AWS4${secretKey}`, dateStamp), region), "s3"), "aws4_request");
    const signature = createHmac("sha256", signingKey).update(stringToSign).digest("hex");
    const endpoint = `https://${host}/${bucket}/${encodedKey}`;
    const response = await fetch(endpoint, {
      method: "PUT",
      headers: {
        Authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
        "Content-Type": file.type || "application/octet-stream",
        "x-amz-content-sha256": payloadHash,
        "x-amz-date": amzDate,
      },
      body: bytes,
    });
    if (!response.ok) {
      console.error("R2 upload error", response.status, await response.text());
      return NextResponse.json({ error: "The document could not be uploaded." }, { status: 502 });
    }
    return NextResponse.json({ uploaded: true, key, url: `${publicBase}/${encodedKey}`, name: file.name, size: file.size });
  } catch (error) {
    console.error("R2 upload failed", error);
    return NextResponse.json({ error: "Unable to upload this document right now." }, { status: 500 });
  }
}
