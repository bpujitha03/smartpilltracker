import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Eye, ChevronLeft, ChevronRight } from "lucide-react";

export default function Dispensing() {
  const [dateFilter, setDateFilter] = useState("today");
  const [patientFilter, setPatientFilter] = useState("all");
  const [medicationFilter, setMedicationFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const { data: dispensingLogs, isLoading } = useQuery({
    queryKey: ["/api/dispensing-logs"],
  });

  const { data: patients } = useQuery({
    queryKey: ["/api/patients"],
  });

  const getPatientName = (patientId: number) => {
    const patient = patients?.find((p: any) => p.id === patientId);
    return patient ? `${patient.firstName} ${patient.lastName}` : "Unknown Patient";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "dispensed":
        return "bg-green-100 text-green-800";
      case "missed":
        return "bg-red-100 text-red-800";
      case "error":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredLogs = dispensingLogs?.filter((log: any) => {
    const matchesPatient = patientFilter === "all" || log.patientId.toString() === patientFilter;
    const matchesMedication = medicationFilter === "all" || log.medication.toLowerCase().includes(medicationFilter.toLowerCase());
    const matchesStatus = statusFilter === "all" || log.status === statusFilter;
    
    let matchesDate = true;
    if (dateFilter === "today") {
      const today = new Date().toISOString().split('T')[0];
      matchesDate = log.scheduledTime.toISOString().split('T')[0] === today;
    } else if (dateFilter === "week") {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      matchesDate = new Date(log.scheduledTime) >= weekAgo;
    } else if (dateFilter === "month") {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      matchesDate = new Date(log.scheduledTime) >= monthAgo;
    }
    
    return matchesPatient && matchesMedication && matchesStatus && matchesDate;
  }) || [];

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedLogs = filteredLogs.slice(startIndex, startIndex + itemsPerPage);

  const formatDateTime = (date: string | Date) => {
    const d = new Date(date);
    return {
      date: d.toLocaleDateString(),
      time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  };

  return (
    <div className="space-y-6 ml-64">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Pill Dispensing Log</h2>
        <p className="text-gray-600">Track all medication dispensing activities</p>
      </div>

      {/* Filter Controls */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="all">All Time</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Patient</label>
              <Select value={patientFilter} onValueChange={setPatientFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Patients</SelectItem>
                  {patients?.map((patient: any) => (
                    <SelectItem key={patient.id} value={patient.id.toString()}>
                      {patient.firstName} {patient.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Medication</label>
              <Select value={medicationFilter} onValueChange={setMedicationFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Medications</SelectItem>
                  {Array.from(new Set(dispensingLogs?.map((log: any) => log.medication) || [])).map((medication: string) => (
                    <SelectItem key={medication} value={medication}>
                      {medication}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="dispensed">Dispensed</SelectItem>
                  <SelectItem value="missed">Missed</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dispensing Log Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="mr-2 h-5 w-5" />
            Dispensing Log ({filteredLogs.length} entries)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-16 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="mx-auto h-12 w-12 text-gray-300 mb-4" />
              <p className="text-gray-500">No dispensing logs found</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left py-4 px-6 font-medium text-gray-900">Date & Time</th>
                      <th className="text-left py-4 px-6 font-medium text-gray-900">Patient</th>
                      <th className="text-left py-4 px-6 font-medium text-gray-900">Medication</th>
                      <th className="text-left py-4 px-6 font-medium text-gray-900">Dosage</th>
                      <th className="text-left py-4 px-6 font-medium text-gray-900">Dispenser</th>
                      <th className="text-left py-4 px-6 font-medium text-gray-900">Status</th>
                      <th className="text-left py-4 px-6 font-medium text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {paginatedLogs.map((log: any) => {
                      const scheduledDateTime = formatDateTime(log.scheduledTime);
                      const actualDateTime = log.actualTime ? formatDateTime(log.actualTime) : null;
                      
                      return (
                        <tr key={log.id}>
                          <td className="py-4 px-6 text-gray-900">
                            <div>
                              <p className="font-medium">{scheduledDateTime.date}</p>
                              <p className="text-sm text-gray-600">
                                {actualDateTime ? actualDateTime.time : scheduledDateTime.time}
                              </p>
                            </div>
                          </td>
                          <td className="py-4 px-6 text-gray-900">
                            {getPatientName(log.patientId)}
                          </td>
                          <td className="py-4 px-6 text-gray-900">{log.medication}</td>
                          <td className="py-4 px-6 text-gray-900">{log.dosage}</td>
                          <td className="py-4 px-6 text-gray-900">#{log.dispenserId}</td>
                          <td className="py-4 px-6">
                            <Badge className={getStatusColor(log.status)}>
                              {log.status}
                            </Badge>
                          </td>
                          <td className="py-4 px-6">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              
              {/* Pagination */}
              <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
                <div className="text-sm text-gray-700">
                  Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredLogs.length)} of {filteredLogs.length} results
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <span className="text-sm text-gray-700">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
