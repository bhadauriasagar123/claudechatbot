"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface AuthField {
  id: string;
  label: string;
  type: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
}

interface AuthFormProps {
  fields: AuthField[];
  submitLabel: string;
  isSubmitting?: boolean;
  error?: string | null;
  onSubmit: (values: Record<string, string>) => void | Promise<void>;
  className?: string;
}

export function AuthForm({
  fields,
  submitLabel,
  isSubmitting,
  error,
  onSubmit,
  className,
}: AuthFormProps) {
  const [values, setValues] = React.useState<Record<string, string>>(
    () => Object.fromEntries(fields.map((f) => [f.id, ""])),
  );

  const handleChange = (id: string) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setValues((v) => ({ ...v, [id]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    void onSubmit(values);
  };

  return (
    <form onSubmit={handleSubmit} className={cn("space-y-5", className)} noValidate>
      {fields.map((field) => (
        <div key={field.id} className="space-y-2">
          <Label htmlFor={field.id}>{field.label}</Label>
          <Input
            id={field.id}
            name={field.id}
            type={field.type}
            placeholder={field.placeholder}
            autoComplete={field.autoComplete}
            required={field.required}
            minLength={field.minLength}
            value={values[field.id]}
            onChange={handleChange(field.id)}
            disabled={isSubmitting}
            aria-invalid={!!error}
          />
        </div>
      ))}

      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
        >
          {error}
        </div>
      ) : null}

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full"
        disabled={isSubmitting}
      >
        {isSubmitting ? <Loader2 className="animate-spin" /> : null}
        {submitLabel}
      </Button>
    </form>
  );
}
