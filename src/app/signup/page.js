
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import SignupForm from "./SignupForm";

async function SignupContent() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  return <SignupForm />;
}

function SignupFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fafafa]">
      <div className="text-sm text-gray-500">Loading...</div>
    </main>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<SignupFallback />}>
      <SignupContent />
    </Suspense>
  );
}
