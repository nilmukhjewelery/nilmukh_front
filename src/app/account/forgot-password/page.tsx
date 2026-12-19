import type { Metadata } from "next";
import { ForgotPasswordPageContent } from "@/components/account/ForgotPasswordPageContent";

export const metadata: Metadata = {
  title: "Forgot Password",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordPageContent />;
}
