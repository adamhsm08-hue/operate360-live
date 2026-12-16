import { SignUp } from "@clerk/nextjs";
import { hasClerk } from "@/lib/env";

export default function SignUpPage() {
  if (!hasClerk()) {
    return (
      <main className="panel">
        <h1>Demo dispatcher session</h1>
        <p>Clerk keys are not configured, so Operate360 is running without sign-in.</p>
      </main>
    );
  }

  return (
    <main>
      <SignUp />
    </main>
  );
}
