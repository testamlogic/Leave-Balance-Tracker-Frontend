import { get } from "http";
import { apiFetch } from "../api";

export const AdminAPI = {
  getAllLeaveRequests: () => apiFetch("/leave-requests"),
  updateLeaveStatus: (id: string, status: string) =>
    apiFetch(`/leave-requests/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  adjustLeaveBalance: (payload: {
    employeeId: string;
    leaveTypeId: string;
    adjustmentDays: number;
    action: "add" | "subtract" | "set";
  }) =>
    apiFetch("/leave-balances/admin/adjust", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),


  getAllUsers: () => apiFetch("/users"),
  getUserById: (id: string) => apiFetch(`/users/${id}`),
  getAllLeaveTypes: () => apiFetch("/leave-types"),
  getLeaveBalanceById: (id: string) => apiFetch(`/leave-balances/employee/admin/${id}`),
};
