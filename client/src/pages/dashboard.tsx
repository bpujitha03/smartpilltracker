import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileText, Pill, TrendingUp, Clock, CheckCircle, AlertCircle } from "lucide-react";

export default function Dashboard() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ["/api/analytics/dashboard"],
  });

  const { data: dispensers } = useQuery({
    queryKey: ["/api/dispensers/status"],
  });

  const { data: recentLogs } = useQuery({
    queryKey: ["/api/dispensing-logs"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded mb-2 w-1/3"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-32 bg-gray-200 rounded-xl"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Patients",
      value: analytics?.totalPatients || 0,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Active Prescriptions",
      value: analytics?.activePrescriptions || 0,
      icon: FileText,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Pills Dispensed Today",
      value: analytics?.pillsDispensedToday || 0,
      icon: Pill,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
    {
      title: "Adherence Rate",
      value: `${analytics?.adherenceRate || 0}%`,
      icon: TrendingUp,
      color: "text-medical-green",
      bgColor: "bg-green-100",
    },
  ];

  const formatTime = (date: string | Date) => {
    return new Date(date).toLocaleTimeString([], { 
      hour: "2-digit", 
      minute: "2-digit" 
    });
  };

  return (
    <div className="space-y-6 ml-64">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Dashboard Overview</h2>
        <p className="text-gray-600">Monitor patient medication adherence and system status</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-full ${stat.bgColor}`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Dispensing Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentLogs?.slice(0, 3).map((log: any) => (
                <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium text-gray-900">{log.medication} {log.dosage}</p>
                      <p className="text-sm text-gray-600">Patient ID: {log.patientId}</p>
                    </div>
                  </div>
                  <span className="text-sm text-gray-500">
                    {log.actualTime ? formatTime(log.actualTime) : 'Scheduled'}
                  </span>
                </div>
              )) || (
                <div className="text-center py-8 text-gray-500">
                  <Pill className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                  <p>No recent dispensing activity</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dispenser Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dispensers?.map((dispenser: any) => (
                <div 
                  key={dispenser.id}
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    dispenser.status === 'online' ? 'bg-green-50' : 'bg-red-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    {dispenser.status === 'online' ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-red-600" />
                    )}
                    <span className="text-gray-900">Dispenser #{dispenser.id}</span>
                  </div>
                  <span className={`text-sm font-medium ${
                    dispenser.status === 'online' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {dispenser.status === 'online' ? 'Online' : 'Offline'}
                  </span>
                </div>
              )) || (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                  <p>No dispenser data available</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
