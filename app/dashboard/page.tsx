"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import Dashboard from "../components/Dashboard";
import { useSeo } from "../context/SeoContext";

export default function DashboardPage() {
  const router = useRouter();
  const { seoData } = useSeo();

  useEffect(() => {
    if (!seoData) {
      router.replace("/");
    }
  }, [seoData, router]);

  if (!seoData) {
    return (
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Animated Background */}
        <div className="auth-bg">
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />
        </div>
        <div className="relative z-10 flex flex-col items-center">
          <div className="spinner mb-4 w-8 h-8 border-[3px]" />
          <h1 className="text-xl font-medium text-white/80">
            Loading Dashboard...
          </h1>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-transparent">
      {/* Animated Background */}
      <div className="auth-bg">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      <div className="relative z-10 flex min-h-screen">
        <Sidebar />

        <div className="flex-1 ml-72 flex flex-col min-h-screen">
          <Topbar />

          <main className="flex-1 p-8 overflow-y-auto">
            <div className="mx-auto max-w-7xl">
              <Dashboard />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}