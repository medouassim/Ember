import { Resend } from "resend";
if (!process.env.RESEND_API_KEY) {
  throw new Error("RESEND_API_KEY is not set in environment variables");
}

const resend = new Resend(process.env.RESEND_API_KEY);
export async function sendEmail({
    to,
    subject,
    html,
}: {
    to: string,
    subject: string,
    html: string
}) {
    try {
        const {data, error} = await resend.emails.send({
            from: "Ember <ember@pixou.tech>",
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