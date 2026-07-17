import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Marketing OS — Authentication",
  description:
    "Sign in to the AI-powered Marketing Operating System to audit websites, generate content, and grow your business.",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-12">
      {/* Animated background */}
      <div className="auth-bg">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-md">{children}</div>
    </div>
  );
}
