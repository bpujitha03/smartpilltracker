import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Activity, CheckCircle, AlertCircle, TrendingUp, User } from "lucide-react";

export default function Monitoring() {
  const { data: analytics } = useQuery({
    queryKey: ["/api/analytics/dashboard"],
  });

  const { data: dispensers } = useQuery({
    queryKey: ["/api/dispensers/status"],
  });

  const { data: patients } = useQuery({
    queryKey: ["/api/patients"],
  });

  const { data: dispensingLogs } = useQuery({
    queryKey: ["/api/dispensing-logs"],
  });

  const getAdherenceForPatient = (patientId: number) => {
    const patientLogs = dispensingLogs?.filter((log: any) => log.patientId === patientId) || [];
    const dispensedCount = patientLogs.filter((log: any) => log.status === "dispensed").length;
    const totalCount = patientLogs.length;
    
    return totalCount > 0 ? Math.round((dispensedCount / totalCount) * 100) : 0;
  };

  const getStatusForPatient = (patientId: number) => {
    const adherence = getAdherenceForPatient(patientId);
    if (adherence >= 90) return { label: "On Track", color: "bg-green-100 text-green-800" };
    if (adherence >= 70) return { label: "Monitoring", color: "bg-yellow-100 text-yellow-800" };
    return { label: "Alert", color: "bg-red-100 text-red-800" };
  };

  const getLastDose = (patientId: number) => {
    const patientLogs = dispensingLogs?.filter((log: any) => 
      log.patientId === patientId && log.status === "dispensed"
    ) || [];
    
    if (patientLogs.length === 0) return "No doses taken";
    
    const lastLog = patientLogs[patientLogs.length - 1];
    return new Date(lastLog.actualTime).toLocaleString();
  };

  const getNextDose = (patientId: number) => {
    const upcomingLogs = dispensingLogs?.filter((log: any) => 
      log.patientId === patientId && 
      log.status === "pending" &&
      new Date(log.scheduledTime) > new Date()
    ) || [];
    
    if (upcomingLogs.length === 0) return "No upcoming doses";
    
    const nextLog = upcomingLogs[0];
    return new Date(nextLog.scheduledTime).toLocaleString();
  };

  return (
    <div className="space-y-6 ml-64">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Real-time Monitoring</h2>
        <p className="text-gray-600">Track medication adherence and patient health status</p>
      </div>

      {/* Monitoring Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="mr-2 h-5 w-5" />
              Adherence Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Today's Adherence</span>
                <span className="text-2xl font-bold text-green-600">
                  {analytics?.adherenceRate || 0}%
                </span>
              </div>
              <Progress value={analytics?.adherenceRate || 0} className="w-full" />
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">
                    {analytics?.pillsDispensedToday || 0}
                  </p>
                  <p className="text-sm text-gray-600">Doses Taken</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-600">
                    {dispensingLogs?.filter((log: any) => log.status === "missed").length || 0}
                  </p>
                  <p className="text-sm text-gray-600">Doses Missed</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="mr-2 h-5 w-5" />
              Dispenser Status
            </CardTitle>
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
                  <Activity className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                  <p>No dispenser data available</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Patient Monitoring List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <User className="mr-2 h-5 w-5" />
            Patient Monitoring
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!patients || patients.length === 0 ? (
            <div className="text-center py-12">
              <User className="mx-auto h-12 w-12 text-gray-300 mb-4" />
              <p className="text-gray-500">No patients to monitor</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left py-4 px-6 font-medium text-gray-900">Patient</th>
                    <th className="text-left py-4 px-6 font-medium text-gray-900">Last Dose</th>
                    <th className="text-left py-4 px-6 font-medium text-gray-900">Next Dose</th>
                    <th className="text-left py-4 px-6 font-medium text-gray-900">Adherence</th>
                    <th className="text-left py-4 px-6 font-medium text-gray-900">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {patients.map((patient: any) => {
                    const adherence = getAdherenceForPatient(patient.id);
                    const status = getStatusForPatient(patient.id);
                    
                    return (
                      <tr key={patient.id}>
                        <td className="py-4 px-6">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <User className="h-5 w-5 text-blue-600" />
                            </div>
                            <span className="font-medium text-gray-900">
                              {patient.firstName} {patient.lastName}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-gray-900">
                          {getLastDose(patient.id)}
                        </td>
                        <td className="py-4 px-6 text-gray-900">
                          {getNextDose(patient.id)}
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center space-x-2">
                            <Progress value={adherence} className="w-16" />
                            <span className="text-sm text-gray-600">{adherence}%</span>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <Badge className={status.color}>
                            {status.label}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
