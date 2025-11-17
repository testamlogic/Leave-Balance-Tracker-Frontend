"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectItem,
  SelectValue,
  SelectContent,
} from "@/components/ui/select";
import { toast } from "sonner";
import { AdminAPI } from "@/lib/endpoints/admin";
import { Users, ListChecks, Plus, Minus, LogOut } from "lucide-react";

interface User {
  _id: string;
  fullName: string;
  email: string;
}

interface LeaveType {
  _id: string;
  name: string;
}

export default function AdjustLeaveBalance() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [selectedLeaveType, setSelectedLeaveType] = useState("");
  const [currentBalance, setCurrentBalance] = useState<number | null>(null);
  const [adjustValue, setAdjustValue] = useState(0);
  const [mode, setMode] = useState<"add" | "subtract">("add");
  const [loading, setLoading] = useState(true);

  // Load Users + Leave Types
  useEffect(() => {
    Promise.all([AdminAPI.getAllUsers(), AdminAPI.getAllLeaveTypes()])
      .then(([usersData, leaveTypesData]) => {
        setUsers(usersData);
        setLeaveTypes(leaveTypesData);
      })
      .catch(() => toast.error("Failed to load data"))
      .finally(() => setLoading(false));
  }, []);

  // Fetch balance for selected user + leaveType
  const fetchBalance = () => {
    if (!selectedUser || !selectedLeaveType) return;

    AdminAPI.getLeaveBalanceById(selectedUser)
      .then((balances) => {
        const match = balances.find(
          (b: any) => b.leaveType._id === selectedLeaveType
        );

        setCurrentBalance(match ? match.remainingDays : 0);
      })
      .catch(() => toast.error("Failed to fetch leave balance"));
  };

  useEffect(() => {
    fetchBalance();
  }, [selectedUser, selectedLeaveType]);

  const handleUpdate = async () => {
    if (!selectedUser || !selectedLeaveType || adjustValue <= 0) {
      toast.error("Please select user, leave type & amount");
      return;
    }

    try {
      await AdminAPI.adjustLeaveBalance({
        employeeId: selectedUser,
        leaveTypeId: selectedLeaveType,
        adjustmentDays: adjustValue,
        action: mode,
      });

      toast.success("Leave balance updated");
      setAdjustValue(0);
      fetchBalance();
    } catch (err: any) {
      toast.error(err.message || "Failed to update balance");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken"); // Assumes token is in localStorage
    toast.success("You have been logged out successfully.");
    router.push("/login"); // Redirect to login page
  };

  if (loading)
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-lg font-semibold animate-pulse">
          Loading Adjust Balance...
        </div>
      </div>
    );

  return (
    <motion.div
      className="min-h-screen p-6 bg-linear-gradient-br from-gray-100 to-gray-200"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
          Adjust Leave Balance
        </h1>
        <Button
          onClick={handleLogout}
          variant="outline"
          className="flex items-center gap-2 rounded-xl border-gray-300 shadow-sm"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>

      <Card className="max-w-3xl mx-auto shadow-xl backdrop-blur-md bg-white/70 border border-white/40 rounded-2xl">
        <CardHeader className="border-b pb-4">
          <CardTitle className="text-2xl font-semibold">
            Manage Leave Balances
          </CardTitle>
          <CardDescription className="text-gray-600">
            Select a user and leave type to adjust their available balance.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-8 py-6">
          {/* User Selector */}
          <div className="space-y-2">
            <label className="text-sm font-semibold flex items-center gap-2 text-gray-700">
              <Users className="h-4 w-4" /> User
            </label>
            <Select onValueChange={setSelectedUser}>
              <SelectTrigger className="bg-white rounded-xl border-gray-300 shadow-sm w-full">
                <SelectValue placeholder="Select a user..." />
              </SelectTrigger>
              <SelectContent>
                {users.map((u) => (
                  <SelectItem key={u._id} value={u._id}>
                    {u.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Leave Type Selector */}
          <div className="space-y-2">
            <label className="text-sm font-semibold flex items-center gap-2 text-gray-700">
              <ListChecks className="h-4 w-4" /> Leave Type
            </label>
            <Select onValueChange={setSelectedLeaveType}>
              <SelectTrigger className="bg-white rounded-xl border-gray-300 shadow-sm w-full">
                <SelectValue placeholder="Select leave type..." />
              </SelectTrigger>
              <SelectContent>
                {leaveTypes.map((lt) => (
                  <SelectItem key={lt._id} value={lt._id}>
                    {lt.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Current Balance Display */}
          {selectedUser && selectedLeaveType && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 rounded-2xl bg-linear-gradient-to-br from-gray-100 to-white border shadow-inner"
            >
              <p className="text-gray-600 text-sm">Current Balance</p>
              <p className="text-4xl font-bold mt-1 text-gray-900">
                {currentBalance ?? 0} Days
              </p>
            </motion.div>
          )}

          {/* Adjustment Section */}
          <div className="space-y-4">
            <div className="flex gap-3">
              <Button
                variant={mode === "add" ? "default" : "outline"}
                onClick={() => setMode("add")}
                className={`flex items-center gap-2 rounded-xl ${
                  mode === "add"
                    ? "bg-blue-600 text-white shadow"
                    : "border-gray-300"
                }`}
              >
                <Plus className="h-4 w-4" />
                Add
              </Button>

              <Button
                variant={mode === "subtract" ? "default" : "outline"}
                onClick={() => setMode("subtract")}
                className={`flex items-center gap-2 rounded-xl ${
                  mode === "subtract"
                    ? "bg-red-600 text-white shadow"
                    : "border-gray-300"
                }`}
              >
                <Minus className="h-4 w-4" />
                Subtract
              </Button>
            </div>

            <Input
              value={adjustValue}
              onChange={(e) => setAdjustValue(Number(e.target.value))}
              type="number"
              className="rounded-xl border-gray-300 shadow-sm"
              placeholder="Enter number of days..."
            />
          </div>
        </CardContent>

        <CardFooter className="flex justify-end border-t pt-4">
          <Button
            onClick={handleUpdate}
            className="px-6 py-2 rounded-xl bg-gray-900 text-white shadow hover:bg-gray-800"
          >
            Update Balance
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
