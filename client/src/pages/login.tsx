import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { setAuthState } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { loginSchema, type LoginCredentials } from "@shared/schema";
import { Pill, User, UserCheck, Shield } from "lucide-react";

export default function Login() {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const { toast } = useToast();
  
  const form = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      role: "patient",
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const response = await apiRequest("POST", "/api/auth/login", credentials);
      return response.json();
    },
    onSuccess: (data) => {
      setAuthState(data.user);
      window.location.reload();
    },
    onError: (error) => {
      toast({
        title: "Login Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleRoleSelect = (role: string) => {
    setSelectedRole(role);
    form.setValue("role", role as any);
  };

  const onSubmit = (data: LoginCredentials) => {
    loginMutation.mutate(data);
  };

  if (!selectedRole) {
    return (
      <div className="min-h-screen flex items-center justify-center medical-gradient">
        <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-2xl shadow-xl">
          <div className="text-center">
            <Pill className="mx-auto h-12 w-12 text-primary mb-4" />
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Smart Pill Dispensing System</h2>
            <p className="text-gray-600">Intelligent medication management for better health outcomes</p>
          </div>
          
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-800 text-center">Select Login Type</h3>
            
            <Button
              onClick={() => handleRoleSelect("patient")}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-4 px-6 rounded-xl h-auto"
            >
              <User className="mr-3 h-5 w-5" />
              <span className="text-lg">Patient Login</span>
            </Button>
            
            <Button
              onClick={() => handleRoleSelect("doctor")}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-4 px-6 rounded-xl h-auto"
            >
              <UserCheck className="mr-3 h-5 w-5" />
              <span className="text-lg">Doctor Login</span>
            </Button>
            
            <Button
              onClick={() => handleRoleSelect("guardian")}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-medium py-4 px-6 rounded-xl h-auto"
            >
              <Shield className="mr-3 h-5 w-5" />
              <span className="text-lg">Guardian Login</span>
            </Button>
          </div>
          
          <div className="text-center text-sm text-gray-500 mt-6">
            <p>Secure access to your medication management system</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center medical-gradient">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6">
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-gray-900">
              {selectedRole?.charAt(0).toUpperCase() + selectedRole?.slice(1)} Login
            </h3>
          </div>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="Enter your email"
                        className="px-4 py-3 rounded-xl"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Enter your password"
                        className="px-4 py-3 rounded-xl"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Button
                type="submit"
                className="w-full bg-primary hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-xl"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? "Logging in..." : "Login"}
              </Button>
            </form>
          </Form>
          
          <div className="mt-4 text-center">
            <button
              onClick={() => setSelectedRole(null)}
              className="text-sm text-gray-600 hover:text-gray-800"
            >
              ← Back to role selection
            </button>
          </div>
          
          <div className="mt-6 text-center text-sm text-gray-500">
            <p>Demo credentials:</p>
            <p>Email: {selectedRole}@example.com</p>
            <p>Password: password123</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
