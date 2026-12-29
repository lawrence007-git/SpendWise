"use client";

import { AuthLoader } from "../../_components/AuthLoader";
import { AuthForm } from "../../_components/AuthForm";
import { SignUpDetailsForm } from "./SignUpDetailsForm";
import { VerifyEmailForm } from "./VerifyEmailForm";
import { useSignUpFlow } from "./SignUpFlow";

export function SignUpForm() {
  const {
    isSignedIn,
    isSubmitting,
    code,
    setCode,
    userEmail,
    errors,
    notice,
    verifying,
    handleRegister,
    handleVerify,
    handleResendCode,
    handleStartOver,
    handleBackToHome,
  } = useSignUpFlow();

  const message = verifying
    ? "Checking your code..."
    : "Creating your account...";

  if (isSignedIn) return <AuthLoader message="Opening your dashboard..." />;

  return (
    <AuthForm mode="signup" notice={notice} onGoogleClick={() => {}}>
      {isSubmitting && <AuthLoader message={message} />}
      {verifying ? (
        <VerifyEmailForm
          userEmail={userEmail}
          code={code}
          onCodeChange={setCode}
          onVerify={handleVerify}
          onResendCode={handleResendCode}
          onStartOver={handleStartOver}
        />
      ) : (
        <SignUpDetailsForm
          errors={errors}
          onSubmit={handleRegister}
          onBackToHome={handleBackToHome}
        />
      )}
    </AuthForm>
  );
}
