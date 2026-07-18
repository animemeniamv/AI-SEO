"use client";

import { useState } from "react";

interface ToolInputProps {
  fields: ToolInputField[];
  onSubmit: (values: Record<string, string>) => void;
  loading: boolean;
  buttonText?: string;
  loadingText?: string;
}

interface ToolInputField {
  key: string;
  label: string;
  placeholder: string;
  type?: "url" | "text" | "textarea";
  required?: boolean;
}

export default function ToolInput({
  fields,
  onSubmit,
  loading,
  buttonText = "Analyze",
  loadingText = "Analyzing...",
}: ToolInputProps) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    fields.forEach((f) => (initial[f.key] = ""));
    return initial;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(values);
  };

  const isDisabled = loading || fields.some((f) => f.required !== false && !values[f.key]?.trim());

  return (
    <form onSubmit={handleSubmit} className="glass-card p-6">
      <div className={`grid gap-4 ${fields.length > 1 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"}`}>
        {fields.map((field) => (
          <div key={field.key} className={field.type === "textarea" ? "md:col-span-2" : ""}>
            <label
              htmlFor={`tool-input-${field.key}`}
              className="block text-sm font-medium text-[var(--text-secondary)] mb-2"
            >
              {field.label}
            </label>
            {field.type === "textarea" ? (
              <textarea
                id={`tool-input-${field.key}`}
                value={values[field.key]}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                }
                placeholder={field.placeholder}
                rows={4}
                className="auth-input resize-none font-mono text-sm"
                disabled={loading}
              />
            ) : (
              <input
                id={`tool-input-${field.key}`}
                type={field.type === "url" ? "url" : "text"}
                value={values[field.key]}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                }
                placeholder={field.placeholder}
                className="auth-input"
                disabled={loading}
              />
            )}
          </div>
        ))}
      </div>

      <button
        type="submit"
        disabled={isDisabled}
        className="mt-5 btn-primary flex items-center justify-center gap-3 max-w-xs"
      >
        {loading ? (
          <>
            <div className="spinner" />
            {loadingText}
          </>
        ) : (
          <>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            {buttonText}
          </>
        )}
      </button>
    </form>
  );
}
