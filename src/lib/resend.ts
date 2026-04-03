import { Resend } from "resend";

function createResendClient() {
  if (!process.env.RESEND_API_KEY) return null;
  return new Resend(process.env.RESEND_API_KEY);
}

export const resend = createResendClient();
