import { Resend } from "resend";
if (!process.env.RESEND_API_KEY) {
  throw new Error("RESEND_API_KEY is not set in environment variables");
}

const resend = new Resend(process.env.RESEND_API_KEY);

// The display name is quoted, and characters that would break the header are
// dropped, since it can be an academy's name.
function fromHeader(name: string): string {
    const safe = name.replace(/["\\<>\r\n]/g, "").trim() || "Ember";
    return `"${safe}" <ember@pixou.tech>`;
}

export async function sendEmail({
    to,
    subject,
    html,
    fromName = "Ember",
}: {
    to: string,
    subject: string,
    html: string,
    fromName?: string,
}) {
    try {
        const {data, error} = await resend.emails.send({
            from: fromHeader(fromName),
            to,
            subject,
            html,
        })

        if (error) {
            console.error("Email send failed:", error);
            return {success: false, error}
        }
        
        return {success: true, data};
    } catch (err) {
        console.error("Email send threw an error:", err);
        return {success: false, error: err}
    }
}
export default resend;