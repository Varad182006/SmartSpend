require("dotenv").config();
const { Resend } = require("resend");

async function testResend() {
  const resend = new Resend(process.env.RESEND_API_KEY);
  try {
    const response = await resend.emails.send({
      from: "onboarding@resend.dev",
      to: "test@example.com", // use the user's email if possible
      subject: "Your SmartSpend Login OTP",
      html: "<p>123456</p>",
    });
    console.log("Resend API response:", response);
  } catch(e) {
    console.error("Resend Exception:", e);
  }
}
testResend();
