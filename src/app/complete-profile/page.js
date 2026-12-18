
import { Suspense } from "react";
import CompleteProfileForm from "./CompleteProfileForm";

export default function CompleteProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading profile...</div>}>
      <CompleteProfileForm />
    </Suspense>
  );
}
