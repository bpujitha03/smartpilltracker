import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull(), // 'patient', 'doctor', 'guardian'
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const patients = pgTable("patients", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  dateOfBirth: text("date_of_birth").notNull(),
  gender: text("gender"),
  address: text("address"),
  emergencyContactName: text("emergency_contact_name"),
  emergencyContactPhone: text("emergency_contact_phone"),
  medicalConditions: text("medical_conditions"),
  notes: text("notes"),
  status: text("status").default("active"), // 'active', 'inactive', 'monitoring'
  createdAt: timestamp("created_at").defaultNow(),
});

export const prescriptions = pgTable("prescriptions", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").references(() => patients.id).notNull(),
  doctorId: integer("doctor_id").references(() => users.id).notNull(),
  medication: text("medication").notNull(),
  dosage: text("dosage").notNull(),
  frequency: text("frequency").notNull(), // 'once_daily', 'twice_daily', 'three_times_daily', 'as_needed'
  startDate: text("start_date").notNull(),
  endDate: text("end_date"),
  instructions: text("instructions"),
  status: text("status").default("active"), // 'active', 'completed', 'cancelled'
  createdAt: timestamp("created_at").defaultNow(),
});

export const dispensingLogs = pgTable("dispensing_logs", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").references(() => patients.id).notNull(),
  prescriptionId: integer("prescription_id").references(() => prescriptions.id).notNull(),
  medication: text("medication").notNull(),
  dosage: text("dosage").notNull(),
  dispenserId: text("dispenser_id").notNull(),
  scheduledTime: timestamp("scheduled_time").notNull(),
  actualTime: timestamp("actual_time"),
  status: text("status").notNull(), // 'dispensed', 'missed', 'error'
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reminders = pgTable("reminders", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").references(() => patients.id).notNull(),
  prescriptionId: integer("prescription_id").references(() => prescriptions.id).notNull(),
  scheduledTime: timestamp("scheduled_time").notNull(),
  status: text("status").default("pending"), // 'pending', 'sent', 'acknowledged'
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertPatientSchema = createInsertSchema(patients).omit({
  id: true,
  createdAt: true,
});

export const insertPrescriptionSchema = createInsertSchema(prescriptions).omit({
  id: true,
  createdAt: true,
});

export const insertDispensingLogSchema = createInsertSchema(dispensingLogs).omit({
  id: true,
  createdAt: true,
});

export const insertReminderSchema = createInsertSchema(reminders).omit({
  id: true,
  createdAt: true,
});

// Login schema
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  role: z.enum(["patient", "doctor", "guardian"]),
});

// Types
export type User = typeof users.$inferSelect;
export type Patient = typeof patients.$inferSelect;
export type Prescription = typeof prescriptions.$inferSelect;
export type DispensingLog = typeof dispensingLogs.$inferSelect;
export type Reminder = typeof reminders.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertPatient = z.infer<typeof insertPatientSchema>;
export type InsertPrescription = z.infer<typeof insertPrescriptionSchema>;
export type InsertDispensingLog = z.infer<typeof insertDispensingLogSchema>;
export type InsertReminder = z.infer<typeof insertReminderSchema>;

export type LoginCredentials = z.infer<typeof loginSchema>;
