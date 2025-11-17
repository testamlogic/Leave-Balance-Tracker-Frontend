"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import dayjs from "dayjs";
import { Badge } from "@/components/ui/badge";

interface LeaveRequest {
    _id: string;
    leaveType: { name: string };
    startDate: string;
    endDate: string;
    status: "pending" | "approved" | "rejected";
    reason: string;
    appliedAt: string;
}

export default function MyLeavesPage() {
    const [requests, setRequests] = useState<LeaveRequest[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        apiFetch("/leave-requests/employee/me")
            .then(setRequests)
            .catch((err) => toast.error(err.message || "Failed to fetch leave requests"))
            .finally(() => setLoading(false));
    }, []);

    const getStatusColor = (status: string) => {
        switch (status) {
            case "approved":
                return "bg-green-100 text-green-800";
            case "rejected":
                return "bg-red-100 text-red-800";
            default:
                return "bg-yellow-100 text-yellow-800";
        }
    };

    if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="flex justify-between items-center mb-6">
                <a href="/dashboard" className="text-2xl font-bold">
                    <h1 className="text-2xl font-bold">My Leave Requests</h1>
                </a>
                <Button variant="outline" onClick={() => (window.location.href = "/apply-leave")}>
                    Apply for Leave
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Leave History</CardTitle>
                </CardHeader>
                <CardContent>
                    {requests.length === 0 ? (
                        <p>No leave requests found.</p>
                    ) : (
                        <table className="w-full border-collapse border border-gray-200 text-sm">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="border border-gray-200 px-4 py-2 text-left">Leave Type</th>
                                    <th className="border border-gray-200 px-4 py-2 text-left">Start Date</th>
                                    <th className="border border-gray-200 px-4 py-2 text-left">End Date</th>
                                    <th className="border border-gray-200 px-4 py-2 text-left">Reason</th>
                                    <th className="border border-gray-200 px-4 py-2 text-left">Status</th>
                                    <th className="border border-gray-200 px-4 py-2 text-left">Applied On</th>
                                </tr>
                            </thead>
                            <tbody>
                                {requests.map((req) => (
                                    <tr key={req._id}>
                                        <td className="border border-gray-200 px-4 py-2">{req.leaveType?.name || "-"}</td>
                                        <td className="border border-gray-200 px-4 py-2">
                                            {dayjs(req.startDate).format("DD MMM YYYY")}
                                        </td>
                                        <td className="border border-gray-200 px-4 py-2">
                                            {dayjs(req.endDate).format("DD MMM YYYY")}
                                        </td>
                                        <td className="border border-gray-200 px-4 py-2">
                                            {req.reason || "-"}
                                        </td>
                                        <td className="border border-gray-200 px-4 py-2">
                                            <Badge className={getStatusColor(req.status)}>{req.status}</Badge>
                                        </td>
                                        <td className="border border-gray-200 px-4 py-2">
                                            {dayjs(req.appliedAt).format("DD MMM YYYY")}
                                        </td>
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
