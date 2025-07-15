import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Plus, Edit, Trash2, FileText, Clock } from "lucide-react";
import PrescriptionForm from "@/components/prescription-form";

export default function Prescriptions() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPrescription, setEditingPrescription] = useState(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: prescriptions, isLoading } = useQuery({
    queryKey: ["/api/prescriptions"],
  });

  const { data: patients } = useQuery({
    queryKey: ["/api/patients"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/prescriptions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prescriptions"] });
      toast({
        title: "Prescription Deleted",
        description: "Prescription has been deleted successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleEdit = (prescription: any) => {
    setEditingPrescription(prescription);
    setIsFormOpen(true);
  };

  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to delete this prescription?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleAddNew = () => {
    setEditingPrescription(null);
    setIsFormOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "completed":
        return "bg-gray-100 text-gray-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPatientName = (patientId: number) => {
    const patient = patients?.find((p: any) => p.id === patientId);
    return patient ? `${patient.firstName} ${patient.lastName}` : "Unknown Patient";
  };

  const formatFrequency = (frequency: string) => {
    switch (frequency) {
      case "once_daily":
        return "Once daily";
      case "twice_daily":
        return "Twice daily";
      case "three_times_daily":
        return "Three times daily";
      case "as_needed":
        return "As needed";
      default:
        return frequency;
    }
  };

  return (
    <div className="space-y-6 ml-64">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Prescription Management</h2>
            <p className="text-gray-600">Create and manage patient prescriptions</p>
          </div>
          <Button onClick={handleAddNew} className="bg-primary hover:bg-blue-700">
            <Plus className="mr-2 h-4 w-4" />
            Add Prescription
          </Button>
        </div>
      </div>

      {/* Active Prescriptions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="mr-2 h-5 w-5" />
            Active Prescriptions ({prescriptions?.filter((p: any) => p.status === "active").length || 0})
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
          ) : !prescriptions || prescriptions.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-gray-300 mb-4" />
              <p className="text-gray-500">No prescriptions found</p>
              <Button onClick={handleAddNew} className="mt-4">
                Add your first prescription
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Medication</TableHead>
                    <TableHead>Dosage</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {prescriptions.map((prescription: any) => (
                    <TableRow key={prescription.id}>
                      <TableCell>
                        <div className="font-medium text-gray-900">
                          {getPatientName(prescription.patientId)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-gray-900">
                          {prescription.medication}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-gray-900">{prescription.dosage}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-gray-900">
                          {formatFrequency(prescription.frequency)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-gray-900">
                          {prescription.startDate} - {prescription.endDate || "Ongoing"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(prescription.status)}>
                          {prescription.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(prescription)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(prescription.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <PrescriptionForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        prescription={editingPrescription}
      />
    </div>
  );
}
