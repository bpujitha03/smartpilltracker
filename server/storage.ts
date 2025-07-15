import { 
  users, patients, prescriptions, dispensingLogs, reminders,
  type User, type Patient, type Prescription, type DispensingLog, type Reminder,
  type InsertUser, type InsertPatient, type InsertPrescription, type InsertDispensingLog, type InsertReminder
} from "@shared/schema";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User | undefined>;
  
  // Patient operations
  getPatient(id: number): Promise<Patient | undefined>;
  getPatientsByUserId(userId: number): Promise<Patient[]>;
  getAllPatients(): Promise<Patient[]>;
  createPatient(patient: InsertPatient): Promise<Patient>;
  updatePatient(id: number, patient: Partial<InsertPatient>): Promise<Patient | undefined>;
  deletePatient(id: number): Promise<boolean>;
  
  // Prescription operations
  getPrescription(id: number): Promise<Prescription | undefined>;
  getPrescriptionsByPatientId(patientId: number): Promise<Prescription[]>;
  getPrescriptionsByDoctorId(doctorId: number): Promise<Prescription[]>;
  getAllPrescriptions(): Promise<Prescription[]>;
  createPrescription(prescription: InsertPrescription): Promise<Prescription>;
  updatePrescription(id: number, prescription: Partial<InsertPrescription>): Promise<Prescription | undefined>;
  deletePrescription(id: number): Promise<boolean>;
  
  // Dispensing log operations
  getDispensingLog(id: number): Promise<DispensingLog | undefined>;
  getDispensingLogsByPatientId(patientId: number): Promise<DispensingLog[]>;
  getDispensingLogsByPrescriptionId(prescriptionId: number): Promise<DispensingLog[]>;
  getAllDispensingLogs(): Promise<DispensingLog[]>;
  createDispensingLog(log: InsertDispensingLog): Promise<DispensingLog>;
  updateDispensingLog(id: number, log: Partial<InsertDispensingLog>): Promise<DispensingLog | undefined>;
  
  // Reminder operations
  getReminder(id: number): Promise<Reminder | undefined>;
  getRemindersByPatientId(patientId: number): Promise<Reminder[]>;
  getRemindersByPrescriptionId(prescriptionId: number): Promise<Reminder[]>;
  getAllReminders(): Promise<Reminder[]>;
  createReminder(reminder: InsertReminder): Promise<Reminder>;
  updateReminder(id: number, reminder: Partial<InsertReminder>): Promise<Reminder | undefined>;
  deleteReminder(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User> = new Map();
  private patients: Map<number, Patient> = new Map();
  private prescriptions: Map<number, Prescription> = new Map();
  private dispensingLogs: Map<number, DispensingLog> = new Map();
  private reminders: Map<number, Reminder> = new Map();
  
  private currentUserId = 1;
  private currentPatientId = 1;
  private currentPrescriptionId = 1;
  private currentDispensingLogId = 1;
  private currentReminderId = 1;

  constructor() {
    // Create default users for testing
    this.createUser({
      email: "doctor@example.com",
      password: "password123",
      role: "doctor",
      firstName: "Dr. John",
      lastName: "Smith"
    });
    
    this.createUser({
      email: "patient@example.com",
      password: "password123",
      role: "patient",
      firstName: "Jane",
      lastName: "Doe"
    });
    
    this.createUser({
      email: "guardian@example.com",
      password: "password123",
      role: "guardian",
      firstName: "Bob",
      lastName: "Johnson"
    });
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = {
      ...insertUser,
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updateData: Partial<InsertUser>): Promise<User | undefined> {
    const existing = this.users.get(id);
    if (!existing) return undefined;
    
    const updated: User = { ...existing, ...updateData };
    this.users.set(id, updated);
    return updated;
  }

  // Patient operations
  async getPatient(id: number): Promise<Patient | undefined> {
    return this.patients.get(id);
  }

  async getPatientsByUserId(userId: number): Promise<Patient[]> {
    return Array.from(this.patients.values()).filter(patient => patient.userId === userId);
  }

  async getAllPatients(): Promise<Patient[]> {
    return Array.from(this.patients.values());
  }

  async createPatient(insertPatient: InsertPatient): Promise<Patient> {
    const id = this.currentPatientId++;
    const patient: Patient = {
      ...insertPatient,
      id,
      createdAt: new Date(),
    };
    this.patients.set(id, patient);
    return patient;
  }

  async updatePatient(id: number, updateData: Partial<InsertPatient>): Promise<Patient | undefined> {
    const existing = this.patients.get(id);
    if (!existing) return undefined;
    
    const updated: Patient = { ...existing, ...updateData };
    this.patients.set(id, updated);
    return updated;
  }

  async deletePatient(id: number): Promise<boolean> {
    return this.patients.delete(id);
  }

  // Prescription operations
  async getPrescription(id: number): Promise<Prescription | undefined> {
    return this.prescriptions.get(id);
  }

  async getPrescriptionsByPatientId(patientId: number): Promise<Prescription[]> {
    return Array.from(this.prescriptions.values()).filter(prescription => prescription.patientId === patientId);
  }

  async getPrescriptionsByDoctorId(doctorId: number): Promise<Prescription[]> {
    return Array.from(this.prescriptions.values()).filter(prescription => prescription.doctorId === doctorId);
  }

  async getAllPrescriptions(): Promise<Prescription[]> {
    return Array.from(this.prescriptions.values());
  }

  async createPrescription(insertPrescription: InsertPrescription): Promise<Prescription> {
    const id = this.currentPrescriptionId++;
    const prescription: Prescription = {
      ...insertPrescription,
      id,
      createdAt: new Date(),
    };
    this.prescriptions.set(id, prescription);
    return prescription;
  }

  async updatePrescription(id: number, updateData: Partial<InsertPrescription>): Promise<Prescription | undefined> {
    const existing = this.prescriptions.get(id);
    if (!existing) return undefined;
    
    const updated: Prescription = { ...existing, ...updateData };
    this.prescriptions.set(id, updated);
    return updated;
  }

  async deletePrescription(id: number): Promise<boolean> {
    return this.prescriptions.delete(id);
  }

  // Dispensing log operations
  async getDispensingLog(id: number): Promise<DispensingLog | undefined> {
    return this.dispensingLogs.get(id);
  }

  async getDispensingLogsByPatientId(patientId: number): Promise<DispensingLog[]> {
    return Array.from(this.dispensingLogs.values()).filter(log => log.patientId === patientId);
  }

  async getDispensingLogsByPrescriptionId(prescriptionId: number): Promise<DispensingLog[]> {
    return Array.from(this.dispensingLogs.values()).filter(log => log.prescriptionId === prescriptionId);
  }

  async getAllDispensingLogs(): Promise<DispensingLog[]> {
    return Array.from(this.dispensingLogs.values());
  }

  async createDispensingLog(insertLog: InsertDispensingLog): Promise<DispensingLog> {
    const id = this.currentDispensingLogId++;
    const log: DispensingLog = {
      ...insertLog,
      id,
      createdAt: new Date(),
    };
    this.dispensingLogs.set(id, log);
    return log;
  }

  async updateDispensingLog(id: number, updateData: Partial<InsertDispensingLog>): Promise<DispensingLog | undefined> {
    const existing = this.dispensingLogs.get(id);
    if (!existing) return undefined;
    
    const updated: DispensingLog = { ...existing, ...updateData };
    this.dispensingLogs.set(id, updated);
    return updated;
  }

  // Reminder operations
  async getReminder(id: number): Promise<Reminder | undefined> {
    return this.reminders.get(id);
  }

  async getRemindersByPatientId(patientId: number): Promise<Reminder[]> {
    return Array.from(this.reminders.values()).filter(reminder => reminder.patientId === patientId);
  }

  async getRemindersByPrescriptionId(prescriptionId: number): Promise<Reminder[]> {
    return Array.from(this.reminders.values()).filter(reminder => reminder.prescriptionId === prescriptionId);
  }

  async getAllReminders(): Promise<Reminder[]> {
    return Array.from(this.reminders.values());
  }

  async createReminder(insertReminder: InsertReminder): Promise<Reminder> {
    const id = this.currentReminderId++;
    const reminder: Reminder = {
      ...insertReminder,
      id,
      createdAt: new Date(),
    };
    this.reminders.set(id, reminder);
    return reminder;
  }

  async updateReminder(id: number, updateData: Partial<InsertReminder>): Promise<Reminder | undefined> {
    const existing = this.reminders.get(id);
    if (!existing) return undefined;
    
    const updated: Reminder = { ...existing, ...updateData };
    this.reminders.set(id, updated);
    return updated;
  }

  async deleteReminder(id: number): Promise<boolean> {
    return this.reminders.delete(id);
  }
}

export const storage = new MemStorage();
