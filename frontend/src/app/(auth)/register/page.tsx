"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { AuthForm } from "@/components/auth/auth-form";
import { PortfolioDemoHint } from "@/components/portfolio-demo-hint";
import { useAuth } from "@/hooks";

export default function RegisterPage() {
  const { register, isLoading, error } = useAuth();
  const router = useRouter();

  const handleSubmit = async (values: Record<string, string>) => {
    const ok = await register({
      displayName: values.displayName,
      email: values.email,
      password: values.password,
    });
    if (ok) {
      toast.success("Account created. Let's go!");
      router.replace("/dashboard");
    }
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          Create your account
        </h1>
        <p className="text-sm text-muted-foreground">
          Start chatting with state-of-the-art models in seconds.
        </p>
      </header>

      <PortfolioDemoHint />

      <AuthForm
        fields={[
          {
            id: "displayName",
            label: "Display name",
            type: "text",
            placeholder: "Ada Lovelace",
            autoComplete: "name",
            required: true,
            minLength: 2,
          },
          {
            id: "email",
            label: "Email",
            type: "email",
            placeholder: "you@example.com",
            autoComplete: "email",
            required: true,
          },
          {
            id: "password",
            label: "Password",
            type: "password",
            placeholder: "At least 8 characters",
            autoComplete: "new-password",
            required: true,
            minLength: 8,
          },
        ]}
        submitLabel="Create account"
        isSubmitting={isLoading}
        error={error}
        onSubmit={handleSubmit}
      />

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
