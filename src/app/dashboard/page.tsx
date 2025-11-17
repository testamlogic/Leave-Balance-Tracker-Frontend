"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { LeaveAPI } from "@/lib/endpoints/leave";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";

interface LeaveBalance {
  leaveType: {
    name: string;
    totalDays: number;
  };
  remainingDays: number;
}

export default function DashboardPage() {
  const { user, logout } = useAuth("employee");
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    LeaveAPI.getMyLeaveBalances()
      .then(setBalances)
      .catch((err) => toast.error(err.message || "Failed to fetch leave balances"))
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Leave Balances</h1>
        <div className="flex items-center gap-2">
          {/* <Button asChild>
            <Link href="/leave-requests">My Leaves</Link>
          </Button> */}
          <Button variant="outline" onClick={logout}>
            Logout
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Available Leaves</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ) : balances.length === 0 ? (
            <p>No leave balances found.</p>
          ) : (
            <table className="w-full border-collapse border border-gray-200 text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border border-gray-200 px-4 py-2 text-left">Leave Type</th>
                  <th className="border border-gray-200 px-4 py-2 text-left">Remaining Days</th>
                </tr>
              </thead>
              <tbody>
                {balances.map((bal) => (
                  <tr key={bal.leaveType.name}>
                    <td className="border border-gray-200 px-4 py-2">{bal.leaveType.name}</td>
                    <td className="border border-gray-200 px-4 py-2">{bal.remainingDays}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
