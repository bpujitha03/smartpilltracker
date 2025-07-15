import { Link, useLocation } from "wouter";
import { clearAuthState } from "@/lib/auth";
import { type User } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { 
  Pill, 
  Home, 
  Users, 
  FileText, 
  Activity, 
  Clock, 
  BarChart3, 
  Bell, 
  LogOut,
  User as UserIcon
} from "lucide-react";

interface NavigationProps {
  user: User | null;
}

export default function Navigation({ user }: NavigationProps) {
  const [location] = useLocation();

  const handleLogout = () => {
    clearAuthState();
    window.location.reload();
  };

  const navItems = [
    { path: "/", label: "Dashboard", icon: Home },
    { path: "/patients", label: "Patients", icon: Users },
    { path: "/prescriptions", label: "Prescriptions", icon: FileText },
    { path: "/monitoring", label: "Monitoring", icon: Activity },
    { path: "/dispensing", label: "Dispensing Log", icon: Clock },
    { path: "/reports", label: "Reports", icon: BarChart3 },
  ];

  return (
    <>
      {/* Top Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Pill className="h-8 w-8 text-primary" />
            <h1 className="text-xl font-bold text-gray-900">Smart Pill Dispensing System</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <UserIcon className="h-6 w-6 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">
                {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1) || "User"}
              </span>
            </div>
            <Button variant="ghost" size="sm">
              <Bell className="h-5 w-5 text-gray-500" />
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-5 w-5 text-gray-500" />
            </Button>
          </div>
        </div>
      </nav>

      {/* Side Navigation */}
      <div className="fixed left-0 top-[73px] w-64 h-[calc(100vh-73px)] bg-white shadow-sm border-r border-gray-200 overflow-y-auto">
        <nav className="p-4">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path;
              
              return (
                <li key={item.path}>
                  <Link href={item.path}>
                    <a
                      className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                        isActive
                          ? "bg-primary text-white"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{item.label}</span>
                    </a>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </>
  );
}
