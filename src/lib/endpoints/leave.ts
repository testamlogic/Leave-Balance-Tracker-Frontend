import { get } from "http";
import { apiFetch } from "../api";

export const LeaveAPI = {
    // Get Employee's own leave balances
    getMyLeaveBalances: () => apiFetch("/leave-balances/me"),
    // Get leave balances for a specific employee (admin use)
    getEmployeeLeaveBalances: (id:string) => apiFetch(`/leave-balances/employee/${id}`),
    // Get all leave types
    getAllLeaveTypes: () => apiFetch("/leave-types"),
    // Apply for leave
    applyForLeave: (body : {
        leaveType: string;
        startDate: string;
        endDate: string;
        reason: string;
    }) => apiFetch("/leave-requests/apply", {
        method: "POST",
        body: JSON.stringify(body),
    }),

    // User's Own leave applications
    getMyLeaveApplications: () => apiFetch("/leaves/me"),

}