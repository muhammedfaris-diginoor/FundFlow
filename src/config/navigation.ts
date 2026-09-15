export type Route = {
  label: string;
  path: string;
  icon?: string;
};

export const PUBLIC_ROUTES: Route[] = [
  { label: "Home", path: "/" },
  { label: "About", path: "/about" },
  { label: "Services", path: "/services" },
];

export const ADMIN_ROUTES: Route[] = [
  { label: "Dashboard", path: "/dashboard" },
  { label: "Members", path: "/dashboard/members" },
  { label: "Contributions", path: "/dashboard/contributions" },
  { label: "Fund Handovers", path: "/dashboard/handovers" },
  { label: "Announcements", path: "/dashboard/announcements" },
  { label: "Payment Details", path: "/dashboard/payment-details" },
  { label: "Fund Cycles", path: "/dashboard/cycles" },
  { label: "Transactions", path: "/dashboard/transactions" },
  { label: "Reports", path: "/dashboard/reports" },
  { label: "Settings", path: "/dashboard/settings" },
];
