"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { AuthForm } from "@/components/auth/auth-form";
import { PortfolioDemoHint } from "@/components/portfolio-demo-hint";
import { useAuth } from "@/hooks";

export default function LoginPage() {
  const { login, isLoading, error } = useAuth();
  const router = useRouter();

  const handleSubmit = async (values: Record<string, string>) => {
    const ok = await login({
      email: values.email,
      password: values.password,
    });
    if (ok) {
      toast.success("Welcome back!");
      router.replace("/dashboard");
    }
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
        <p className="text-sm text-muted-foreground">
          Sign in to continue your conversations.
        </p>
      </header>

      <PortfolioDemoHint />

      <AuthForm
        fields={[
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
            placeholder: "••••••••",
            autoComplete: "current-password",
            required: true,
            minLength: 6,
          },
        ]}
        submitLabel="Sign in"
        isSubmitting={isLoading}
        error={error}
        onSubmit={handleSubmit}
      />

      <p className="text-center text-sm text-muted-foreground">
        New to Claude Chatbot?{" "}
        <Link
          href="/register"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
