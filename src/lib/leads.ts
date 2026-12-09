import { db } from "./firebase";
import { doc, setDoc } from "firebase/firestore";

export interface LeadSubmission {
  name: string;
  email: string;
  phone?: string;
  service?: string;
  message?: string;
  source?: string;
}

const INQUIRY_EMAIL = "inquiry@beyondbookpublishing.com";

/**
 * Submits lead data with triple-channel delivery:
 * 1. Direct write to Cloud Firestore (Admin Dashboard live leads)
 * 2. POST to /api/leads endpoint (server persistence + SMTP/Resend/server relay to inquiry@beyondbookpublishing.com)
 * 3. Browser FormSubmit HTTPS relay fallback if server email was not confirmed sent
 */
export async function submitLead(data: LeadSubmission): Promise<{ success: boolean; leadId: string }> {
  const leadId = `lead_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const cleanName = data.name?.trim() || "Anonymous";
  const cleanEmail = data.email?.trim() || "";
  const now = new Date().toISOString();

  const payload = {
    id: leadId,
    name: cleanName,
    fullName: cleanName,
    email: cleanEmail,
    phone: data.phone?.trim() || "",
    service: data.service || "General Inquiry",
    message: data.message || "",
    source: data.source || "beyondbookpublishing.com",
    forwardedTo: INQUIRY_EMAIL,
    timestamp: now,
    createdAt: now,
    status: "new",
  };

  // 1. Direct Client-Side Firestore Write (Resilient to Serverless Timeouts)
  try {
    const leadRef = doc(db, "leads", leadId);
    await setDoc(leadRef, payload);
    console.log("[LEAD SYNC] Direct Firestore lead persistence successful:", leadId);
  } catch (fsErr) {
    console.warn("[LEAD SYNC] Direct Firestore lead write error:", fsErr);
  }

  // 2. Server API Route submission + SMTP/Resend email trigger
  let serverEmailSent = false;
  let serverTriedRelay = false;
  try {
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const json = await res.json().catch(() => ({}));
      serverEmailSent = Boolean(json?.emailSent);
      serverTriedRelay = json?.emailChannel === "formsubmit-pending";
    }
  } catch (apiErr) {
    console.warn("[LEAD SYNC] Server API lead submission error:", apiErr);
  }

  // 3. Browser fallback to inquiry@beyondbookpublishing.com if server email relay was unavailable
  if (!serverEmailSent && !serverTriedRelay) {
    try {
      await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(INQUIRY_EMAIL)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: `New Website Signup (${payload.service}) - ${payload.name}`,
          _captcha: "false",
          name: payload.name,
          email: payload.email || INQUIRY_EMAIL,
          phone: payload.phone || "Not provided",
          service: payload.service,
          source: payload.source,
          message: `${payload.message || "N/A"}\n\nLead ID: ${payload.id} | Submitted: ${payload.timestamp}`,
        }),
      });
    } catch (relayErr) {
      console.warn("[LEAD SYNC] Browser email relay warning:", relayErr);
    }
  }

  return { success: true, leadId };
}
