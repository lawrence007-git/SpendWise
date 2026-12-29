"use client";

import { AuthForm } from "../../_components/AuthForm";
import { AuthLoader } from "../../_components/AuthLoader";
import { SignInFieldsForm } from "./SignInFieldForm";
import { useSignInFlow } from "./SignInFlow";

export function SignInForm() {
  const {
    isSignedIn,
    isSubmitting,
    errors,
    notice,
    needsCode,
    handleSignIn,
    handleVerify,
    handleGoogleSignIn,
  } = useSignInFlow();

  if (isSignedIn) return <AuthLoader />;

  return (
    <AuthForm mode="signin" notice={notice} onGoogleClick={handleGoogleSignIn}>
      {isSubmitting && <AuthLoader />}
      {needsCode ? (
        <form onSubmit={handleVerify} className="space-y-4">
          <input
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="6-digit code"
            required
            className="h-10 w-full rounded-md border bg-transparent px-3"
          />
          <button type="submit" className="h-10 w-full rounded-md border">
            Verify
          </button>
        </form>
      ) : (
        <SignInFieldsForm
          errors={errors}
          isSubmitting={isSubmitting}
          onSubmit={handleSignIn}
        />
      )}
    </AuthForm>
  );
}
