import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  BarChart3, 
  Download, 
  Eye, 
  TrendingUp, 
  Users, 
  Pill, 
  AlertTriangle, 
  Server,
  FileText
} from "lucide-react";

export default function Reports() {
  const [reportType, setReportType] = useState("adherence");
  const [dateRange, setDateRange] = useState("last_30_days");
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const { data: analytics } = useQuery({
    queryKey: ["/api/analytics/dashboard"],
  });

  const { data: patients } = useQuery({
    queryKey: ["/api/patients"],
  });

  const { data: prescriptions } = useQuery({
    queryKey: ["/api/prescriptions"],
  });

  const { data: dispensingLogs } = useQuery({
    queryKey: ["/api/dispensing-logs"],
  });

  const { data: dispensers } = useQuery({
    queryKey: ["/api/dispensers/status"],
  });

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    
    // Simulate report generation
    setTimeout(() => {
      toast({
        title: "Report Generated",
        description: `${reportType.charAt(0).toUpperCase() + reportType.slice(1)} report has been generated successfully.`,
      });
      setIsGenerating(false);
    }, 2000);
  };

  const calculateMetrics = () => {
    const totalPatients = patients?.length || 0;
    const totalPrescriptions = prescriptions?.length || 0;
    const totalDispensed = dispensingLogs?.filter((log: any) => log.status === "dispensed").length || 0;
    const totalMissed = dispensingLogs?.filter((log: any) => log.status === "missed").length || 0;
    const onlineDispensers = dispensers?.filter((d: any) => d.status === "online").length || 0;
    const totalDispensers = dispensers?.length || 0;
    const systemUptime = totalDispensers > 0 ? (onlineDispensers / totalDispensers) * 100 : 0;

    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    
    return {
      totalPatients,
      totalPrescriptions,
      totalDispensed,
      totalMissed,
      systemUptime: Math.round(systemUptime * 10) / 10,
      adherenceRate: analytics?.adherenceRate || 0,
      // Mock trend data for demonstration
      patientTrend: +5.2,
      dispensedTrend: +12.3,
      missedTrend: -3.1,
      uptimeTrend: +0.8,
    };
  };

  const metrics = calculateMetrics();

  const recentReports = [
    {
      id: 1,
      name: "Monthly Adherence Report",
      type: "Adherence",
      dateRange: "Nov 1-30, 2024",
      generated: "Dec 1, 2024",
      status: "ready",
    },
    {
      id: 2,
      name: "Weekly Dispensing Report",
      type: "Dispensing",
      dateRange: "Dec 9-15, 2024",
      generated: "Dec 15, 2024",
      status: "ready",
    },
    {
      id: 3,
      name: "Patient Health Summary",
      type: "Patient",
      dateRange: "Q4 2024",
      generated: "Dec 10, 2024",
      status: "processing",
    },
    {
      id: 4,
      name: "System Performance Report",
      type: "System",
      dateRange: "Dec 1-15, 2024",
      generated: "Dec 15, 2024",
      status: "ready",
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ready":
        return "bg-green-100 text-green-800";
      case "processing":
        return "bg-yellow-100 text-yellow-800";
      case "error":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const keyMetrics = [
    {
      title: "Average Adherence",
      value: `${metrics.adherenceRate}%`,
      trend: "+2.1%",
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Total Dispensed",
      value: metrics.totalDispensed,
      trend: `+${metrics.dispensedTrend}%`,
      icon: Pill,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Missed Doses",
      value: metrics.totalMissed,
      trend: `${metrics.missedTrend}%`,
      icon: AlertTriangle,
      color: "text-red-600",
      bgColor: "bg-red-100",
    },
    {
      title: "System Uptime",
      value: `${metrics.systemUptime}%`,
      trend: `+${metrics.uptimeTrend}%`,
      icon: Server,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
  ];

  return (
    <div className="space-y-6 ml-64">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Reports & Analytics</h2>
        <p className="text-gray-600">Generate comprehensive reports on medication adherence and system performance</p>
      </div>

      {/* Report Generation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="mr-2 h-5 w-5" />
            Generate Report
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="adherence">Adherence Report</SelectItem>
                  <SelectItem value="dispensing">Dispensing Report</SelectItem>
                  <SelectItem value="patient">Patient Report</SelectItem>
                  <SelectItem value="system">System Performance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="last_7_days">Last 7 days</SelectItem>
                  <SelectItem value="last_30_days">Last 30 days</SelectItem>
                  <SelectItem value="last_3_months">Last 3 months</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-end">
              <Button 
                onClick={handleGenerateReport}
                disabled={isGenerating}
                className="w-full bg-primary hover:bg-blue-700"
              >
                {isGenerating ? "Generating..." : "Generate Report"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {keyMetrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                    <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                    <p className={`text-sm ${metric.trend.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                      {metric.trend} from last month
                    </p>
                  </div>
                  <div className={`p-3 rounded-full ${metric.bgColor}`}>
                    <Icon className={`h-6 w-6 ${metric.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Reports */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="mr-2 h-5 w-5" />
            Recent Reports
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left py-4 px-6 font-medium text-gray-900">Report Name</th>
                  <th className="text-left py-4 px-6 font-medium text-gray-900">Type</th>
                  <th className="text-left py-4 px-6 font-medium text-gray-900">Date Range</th>
                  <th className="text-left py-4 px-6 font-medium text-gray-900">Generated</th>
                  <th className="text-left py-4 px-6 font-medium text-gray-900">Status</th>
                  <th className="text-left py-4 px-6 font-medium text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recentReports.map((report) => (
                  <tr key={report.id}>
                    <td className="py-4 px-6 text-gray-900">{report.name}</td>
                    <td className="py-4 px-6 text-gray-900">{report.type}</td>
                    <td className="py-4 px-6 text-gray-900">{report.dateRange}</td>
                    <td className="py-4 px-6 text-gray-900">{report.generated}</td>
                    <td className="py-4 px-6">
                      <Badge className={getStatusColor(report.status)}>
                        {report.status}
                      </Badge>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2">
                        {report.status === "ready" ? (
                          <>
                            <Button variant="ghost" size="sm">
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </>
                        ) : (
                          <Button variant="ghost" size="sm" disabled>
                            <Download className="h-4 w-4 text-gray-400" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>System Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">Total Patients</span>
                <span className="text-lg font-bold text-gray-900">{metrics.totalPatients}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">Active Prescriptions</span>
                <span className="text-lg font-bold text-gray-900">{metrics.totalPrescriptions}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">Dispensers Online</span>
                <span className="text-lg font-bold text-gray-900">
                  {dispensers?.filter((d: any) => d.status === "online").length || 0}/{dispensers?.length || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">System Health</span>
                <span className="text-lg font-bold text-green-600">Excellent</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Performance Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">Medication Adherence</span>
                  <span className="text-sm font-bold text-gray-900">{metrics.adherenceRate}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full" 
                    style={{ width: `${metrics.adherenceRate}%` }}
                  ></div>
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">System Uptime</span>
                  <span className="text-sm font-bold text-gray-900">{metrics.systemUptime}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${metrics.systemUptime}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  System performance is optimal with high adherence rates and excellent uptime.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
