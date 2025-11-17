import { apiFetch } from "../api";

export const LeaveRequestAPI = {
  getMyRequests: () => apiFetch("/leave-requests/employee/me"),
  applyLeave: (data: any) =>
    apiFetch("/leave-requests/apply", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
