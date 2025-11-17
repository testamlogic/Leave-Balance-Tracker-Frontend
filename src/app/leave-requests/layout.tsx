"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

export default function EmployeeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { logout } = useAuth("employee");
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <nav className="container mx-auto flex justify-between items-center p-4">
          <h1 className="text-xl font-bold text-gray-800">Leave Tracker</h1>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className={cn("text-sm font-medium", pathname === "/dashboard" ? "text-primary" : "text-muted-foreground")}>Dashboard</Link>
            <Link href="/leave-requests" className={cn("text-sm font-medium", pathname === "/leave-requests" ? "text-primary" : "text-muted-foreground")}>My Leaves</Link>
            <Button variant="outline" size="sm" onClick={logout}>Logout</Button>
          </div>
        </nav>
      </header>
      <main className="p-8">{children}</main>
    </div>
  );
}