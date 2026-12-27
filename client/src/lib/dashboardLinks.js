import {
  FaGaugeHigh,
  FaRecycle,
  FaUsers,
  FaMapLocationDot,
  FaClipboardList,
  FaTruck,
  FaCreditCard,
  FaUser,
  FaPlus,
  FaBell,
  FaRobot,
} from "react-icons/fa6";

export const dashboardLinks = {
  admin: [
    { label: "Dashboard", href: "/admin/dashboard", icon: FaGaugeHigh },
    { label: "Categories", href: "/admin/categories", icon: FaRecycle },
    { label: "Operators", href: "/admin/operators", icon: FaUsers },
    { label: "Areas", href: "/admin/areas", icon: FaMapLocationDot },
    { label: "Requests", href: "/admin/requests", icon: FaClipboardList },
    { label: "Notifications", href: "/admin/notifications", icon: FaBell },
    { label: "Profile", href: "/admin/profile", icon: FaUser },
  ],
  operator: [
    { label: "Dashboard", href: "/operator/dashboard", icon: FaGaugeHigh },
    { label: "My Requests", href: "/operator/requests", icon: FaTruck },
    { label: "Recycling", href: "/operator/recycling", icon: FaRecycle },
    { label: "Notifications", href: "/operator/notifications", icon: FaBell },
    { label: "Profile", href: "/operator/profile", icon: FaUser },
  ],
  customer: [
    { label: "Overview", href: "/dashboard", icon: FaGaugeHigh },
    { label: "Request Pickup", href: "/dashboard/request-pickup", icon: FaPlus },
    { label: "My Requests", href: "/dashboard/requests", icon: FaClipboardList },
    { label: "Payments", href: "/dashboard/payments", icon: FaCreditCard },
    { label: "Notifications", href: "/dashboard/notifications", icon: FaBell },
    { label: "Profile", href: "/dashboard/profile", icon: FaUser },
        { label: "AI Assistant", href: "/dashboard/assistant", icon: FaRobot },
  ],
};