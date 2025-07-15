import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { loginSchema, insertPatientSchema, insertPrescriptionSchema, insertDispensingLogSchema, insertReminderSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password, role } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user || user.password !== password || user.role !== role) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      // Remove password from response
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error) {
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = z.object({
        email: z.string().email(),
        password: z.string().min(6),
        role: z.enum(["patient", "doctor", "guardian"]),
        firstName: z.string().min(1),
        lastName: z.string().min(1),
      }).parse(req.body);
      
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already registered" });
      }
      
      const user = await storage.createUser(userData);
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error) {
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  // Patient routes
  app.get("/api/patients", async (req, res) => {
    try {
      const patients = await storage.getAllPatients();
      res.json(patients);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch patients" });
    }
  });

  app.get("/api/patients/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const patient = await storage.getPatient(id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      res.json(patient);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch patient" });
    }
  });

  app.post("/api/patients", async (req, res) => {
    try {
      const patientData = insertPatientSchema.parse(req.body);
      const patient = await storage.createPatient(patientData);
      res.json(patient);
    } catch (error) {
      res.status(400).json({ message: "Invalid patient data" });
    }
  });

  app.put("/api/patients/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updateData = insertPatientSchema.partial().parse(req.body);
      const patient = await storage.updatePatient(id, updateData);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      res.json(patient);
    } catch (error) {
      res.status(400).json({ message: "Invalid patient data" });
    }
  });

  app.delete("/api/patients/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deletePatient(id);
      if (!deleted) {
        return res.status(404).json({ message: "Patient not found" });
      }
      res.json({ message: "Patient deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete patient" });
    }
  });

  // Prescription routes
  app.get("/api/prescriptions", async (req, res) => {
    try {
      const prescriptions = await storage.getAllPrescriptions();
      res.json(prescriptions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch prescriptions" });
    }
  });

  app.get("/api/prescriptions/patient/:patientId", async (req, res) => {
    try {
      const patientId = parseInt(req.params.patientId);
      const prescriptions = await storage.getPrescriptionsByPatientId(patientId);
      res.json(prescriptions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch prescriptions" });
    }
  });

  app.get("/api/prescriptions/doctor/:doctorId", async (req, res) => {
    try {
      const doctorId = parseInt(req.params.doctorId);
      const prescriptions = await storage.getPrescriptionsByDoctorId(doctorId);
      res.json(prescriptions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch prescriptions" });
    }
  });

  app.post("/api/prescriptions", async (req, res) => {
    try {
      const prescriptionData = insertPrescriptionSchema.parse(req.body);
      const prescription = await storage.createPrescription(prescriptionData);
      res.json(prescription);
    } catch (error) {
      res.status(400).json({ message: "Invalid prescription data" });
    }
  });

  app.put("/api/prescriptions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updateData = insertPrescriptionSchema.partial().parse(req.body);
      const prescription = await storage.updatePrescription(id, updateData);
      if (!prescription) {
        return res.status(404).json({ message: "Prescription not found" });
      }
      res.json(prescription);
    } catch (error) {
      res.status(400).json({ message: "Invalid prescription data" });
    }
  });

  app.delete("/api/prescriptions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deletePrescription(id);
      if (!deleted) {
        return res.status(404).json({ message: "Prescription not found" });
      }
      res.json({ message: "Prescription deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete prescription" });
    }
  });

  // Dispensing log routes
  app.get("/api/dispensing-logs", async (req, res) => {
    try {
      const logs = await storage.getAllDispensingLogs();
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dispensing logs" });
    }
  });

  app.get("/api/dispensing-logs/patient/:patientId", async (req, res) => {
    try {
      const patientId = parseInt(req.params.patientId);
      const logs = await storage.getDispensingLogsByPatientId(patientId);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dispensing logs" });
    }
  });

  app.post("/api/dispensing-logs", async (req, res) => {
    try {
      const logData = insertDispensingLogSchema.parse(req.body);
      const log = await storage.createDispensingLog(logData);
      res.json(log);
    } catch (error) {
      res.status(400).json({ message: "Invalid dispensing log data" });
    }
  });

  app.put("/api/dispensing-logs/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updateData = insertDispensingLogSchema.partial().parse(req.body);
      const log = await storage.updateDispensingLog(id, updateData);
      if (!log) {
        return res.status(404).json({ message: "Dispensing log not found" });
      }
      res.json(log);
    } catch (error) {
      res.status(400).json({ message: "Invalid dispensing log data" });
    }
  });

  // Reminder routes
  app.get("/api/reminders", async (req, res) => {
    try {
      const reminders = await storage.getAllReminders();
      res.json(reminders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch reminders" });
    }
  });

  app.get("/api/reminders/patient/:patientId", async (req, res) => {
    try {
      const patientId = parseInt(req.params.patientId);
      const reminders = await storage.getRemindersByPatientId(patientId);
      res.json(reminders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch reminders" });
    }
  });

  app.post("/api/reminders", async (req, res) => {
    try {
      const reminderData = insertReminderSchema.parse(req.body);
      const reminder = await storage.createReminder(reminderData);
      res.json(reminder);
    } catch (error) {
      res.status(400).json({ message: "Invalid reminder data" });
    }
  });

  app.put("/api/reminders/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updateData = insertReminderSchema.partial().parse(req.body);
      const reminder = await storage.updateReminder(id, updateData);
      if (!reminder) {
        return res.status(404).json({ message: "Reminder not found" });
      }
      res.json(reminder);
    } catch (error) {
      res.status(400).json({ message: "Invalid reminder data" });
    }
  });

  app.delete("/api/reminders/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteReminder(id);
      if (!deleted) {
        return res.status(404).json({ message: "Reminder not found" });
      }
      res.json({ message: "Reminder deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete reminder" });
    }
  });

  // Analytics/Dashboard routes
  app.get("/api/analytics/dashboard", async (req, res) => {
    try {
      const patients = await storage.getAllPatients();
      const prescriptions = await storage.getAllPrescriptions();
      const dispensingLogs = await storage.getAllDispensingLogs();
      
      const totalPatients = patients.length;
      const activePrescriptions = prescriptions.filter(p => p.status === "active").length;
      const today = new Date().toISOString().split('T')[0];
      const pillsDispensedToday = dispensingLogs.filter(log => 
        log.actualTime && log.actualTime.toISOString().split('T')[0] === today && log.status === "dispensed"
      ).length;
      
      const totalScheduled = dispensingLogs.filter(log => 
        log.scheduledTime.toISOString().split('T')[0] === today
      ).length;
      
      const adherenceRate = totalScheduled > 0 ? (pillsDispensedToday / totalScheduled) * 100 : 0;
      
      res.json({
        totalPatients,
        activePrescriptions,
        pillsDispensedToday,
        adherenceRate: Math.round(adherenceRate * 10) / 10,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Simulate IoT dispenser status
  app.get("/api/dispensers/status", async (req, res) => {
    try {
      const dispensers = [
        { id: "001", status: "online", lastSeen: new Date() },
        { id: "002", status: "online", lastSeen: new Date() },
        { id: "003", status: "offline", lastSeen: new Date(Date.now() - 1000 * 60 * 60) },
      ];
      res.json(dispensers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dispenser status" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
