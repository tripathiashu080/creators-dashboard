
import { Suspense } from "react";
import ForgotPasswordForm from "./ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#fafafa]">
          <p className="text-sm text-gray-500">
            Loading password reset...
          </p>
        </main>
      }
    >
      <ForgotPasswordForm />
    </Suspense>
  );
}
