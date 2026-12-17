"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth, useSignIn } from "@clerk/nextjs";
import {
  signInSchema,
  getFieldErrors,
  type FieldErrors,
} from "@/lib/validation";

export function useSignInFlow() {
  const { signIn, fetchStatus } = useSignIn();
  const { isSignedIn } = useAuth();
  const router = useRouter();

  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState("");
  const [needsCode, setNeedsCode] = useState(false);

  useEffect(() => {
    if (isSignedIn) router.replace("/dashboard");
  }, [isSignedIn, router]);

  async function finish() {
    await signIn.finalize({
      navigate: ({ decorateUrl }) => router.push(decorateUrl("/dashboard")),
    });
  }
  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");

    const values = Object.fromEntries(new FormData(event.currentTarget));
    const parsed = signInSchema.safeParse(values);

    if (!parsed.success) {
      setErrors(getFieldErrors(parsed.error));
      return;
    }

    setErrors({});
    if (!signIn) return;

    const result = await signIn.password({
      identifier: parsed.data.username,
      password: parsed.data.password,
    });

    if (result.error) {
      setNotice("Incorrect username or password.");
      return;
    }

    if (signIn.status === "complete") {
      await finish();
    } else if (
      signIn.status === "needs_client_trust" ||
      signIn.status === "needs_second_factor"
    ) {
      const { error } = await signIn.mfa.sendEmailCode();
      if (error) return setNotice("Could not send the code.");
      setNeedsCode(true);
      setNotice("Enter the code we sent to your email.");
    } else {
      setNotice("Extra verification is required.");
    }
  }

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get("code"));
    const { error } = await signIn.mfa.verifyEmailCode({ code });
    if (error || signIn.status !== "complete") {
      return setNotice("Wrong or expired code.");
    }
    await finish();
  }

  function handleGoogleSignIn() {
    setNotice("Google sign-in is not connected yet.");
  }

  return {
    isSignedIn,
    isSubmitting: fetchStatus === "fetching",
    errors,
    notice,
    needsCode,
    handleSignIn,
    handleVerify,
    handleGoogleSignIn,
  };
}
