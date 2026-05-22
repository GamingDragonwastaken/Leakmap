const RECOVERY_TEMPLATES: Record<string, { subject: string; body: string }> = {
  failed_renewal: {
    subject: "Action needed: update your payment method",
    body: "Your last subscription payment did not go through. Update your card to avoid interruption.",
  },
  past_due: {
    subject: "Your invoice is past due",
    body: "We were unable to collect your latest invoice. Please settle the balance to keep your account active.",
  },
  expiring_card: {
    subject: "Your card expires soon",
    body: "Update your payment method before your next renewal to prevent service interruption.",
  },
};

export async function sendRecoveryEmail(
  to: string,
  category: string,
): Promise<{ sent: boolean; reason?: string }> {
  const template = RECOVERY_TEMPLATES[category] ?? RECOVERY_TEMPLATES.failed_renewal;
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "LeakMap <onboarding@resend.dev>";

  if (!apiKey) {
    console.info("[email:dry-run]", { to, category, subject: template.subject });
    return { sent: false, reason: "RESEND_API_KEY not configured (logged only)" };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: template.subject,
      text: template.body,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    return { sent: false, reason: err };
  }

  return { sent: true };
}
