import { 
  type Customer, 
  type InsertCustomer,
  type Loan,
  type InsertLoan,
  type Due,
  type InsertDue,
  type Setting,
  type InsertSetting,
  type LoanWithCustomer,
  type DueWithCustomer
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Customers
  getCustomers(): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer | undefined>;
  deleteCustomer(id: string): Promise<boolean>;

  // Loans
  getLoans(): Promise<Loan[]>;
  getLoansWithCustomers(): Promise<LoanWithCustomer[]>;
  getLoan(id: string): Promise<Loan | undefined>;
  getLoansByCustomer(customerId: string): Promise<Loan[]>;
  createLoan(loan: InsertLoan): Promise<Loan>;
  updateLoan(id: string, loan: Partial<InsertLoan>): Promise<Loan | undefined>;
  deleteLoan(id: string): Promise<boolean>;

  // Dues
  getDues(): Promise<Due[]>;
  getDuesWithCustomers(): Promise<DueWithCustomer[]>;
  getDue(id: string): Promise<Due | undefined>;
  getDuesByCustomer(customerId: string): Promise<Due[]>;
  getDuesByLoan(loanId: string): Promise<Due[]>;
  createDue(due: InsertDue): Promise<Due>;
  updateDue(id: string, due: Partial<InsertDue>): Promise<Due | undefined>;
  deleteDue(id: string): Promise<boolean>;

  // Settings
  getSettings(): Promise<Setting[]>;
  getSetting(key: string): Promise<Setting | undefined>;
  setSetting(setting: InsertSetting): Promise<Setting>;
  updateSetting(key: string, value: string): Promise<Setting | undefined>;
  deleteSetting(key: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private customers: Map<string, Customer>;
  private loans: Map<string, Loan>;
  private dues: Map<string, Due>;
  private settings: Map<string, Setting>;

  constructor() {
    this.customers = new Map();
    this.loans = new Map();
    this.dues = new Map();
    this.settings = new Map();
  }

  // Customers methods
  async getCustomers(): Promise<Customer[]> {
    return Array.from(this.customers.values());
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    return this.customers.get(id);
  }

  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const id = randomUUID();
    const customer: Customer = { 
      ...insertCustomer, 
      id, 
      createdAt: new Date() 
    };
    this.customers.set(id, customer);
    return customer;
  }

  async updateCustomer(id: string, updates: Partial<InsertCustomer>): Promise<Customer | undefined> {
    const existing = this.customers.get(id);
    if (!existing) return undefined;
    
    const updated: Customer = { ...existing, ...updates };
    this.customers.set(id, updated);
    return updated;
  }

  async deleteCustomer(id: string): Promise<boolean> {
    return this.customers.delete(id);
  }

  // Loans methods
  async getLoans(): Promise<Loan[]> {
    return Array.from(this.loans.values());
  }

  async getLoansWithCustomers(): Promise<LoanWithCustomer[]> {
    const loans = Array.from(this.loans.values());
    const loansWithCustomers: LoanWithCustomer[] = [];
    
    for (const loan of loans) {
      const customer = this.customers.get(loan.customerId);
      if (customer) {
        loansWithCustomers.push({ ...loan, customer });
      }
    }
    
    return loansWithCustomers;
  }

  async getLoan(id: string): Promise<Loan | undefined> {
    return this.loans.get(id);
  }

  async getLoansByCustomer(customerId: string): Promise<Loan[]> {
    return Array.from(this.loans.values()).filter(loan => loan.customerId === customerId);
  }

  async createLoan(insertLoan: InsertLoan): Promise<Loan> {
    const id = randomUUID();
    const loan: Loan = { 
      ...insertLoan, 
      id, 
      createdAt: new Date() 
    };
    this.loans.set(id, loan);
    return loan;
  }

  async updateLoan(id: string, updates: Partial<InsertLoan>): Promise<Loan | undefined> {
    const existing = this.loans.get(id);
    if (!existing) return undefined;
    
    const updated: Loan = { ...existing, ...updates };
    this.loans.set(id, updated);
    return updated;
  }

  async deleteLoan(id: string): Promise<boolean> {
    return this.loans.delete(id);
  }

  // Dues methods
  async getDues(): Promise<Due[]> {
    return Array.from(this.dues.values());
  }

  async getDuesWithCustomers(): Promise<DueWithCustomer[]> {
    const dues = Array.from(this.dues.values());
    const duesWithCustomers: DueWithCustomer[] = [];
    
    for (const due of dues) {
      const customer = this.customers.get(due.customerId);
      const loan = this.loans.get(due.loanId);
      if (customer && loan) {
        duesWithCustomers.push({ ...due, customer, loan });
      }
    }
    
    return duesWithCustomers;
  }

  async getDue(id: string): Promise<Due | undefined> {
    return this.dues.get(id);
  }

  async getDuesByCustomer(customerId: string): Promise<Due[]> {
    return Array.from(this.dues.values()).filter(due => due.customerId === customerId);
  }

  async getDuesByLoan(loanId: string): Promise<Due[]> {
    return Array.from(this.dues.values()).filter(due => due.loanId === loanId);
  }

  async createDue(insertDue: InsertDue): Promise<Due> {
    const id = randomUUID();
    const due: Due = { 
      ...insertDue, 
      id, 
      isPaid: insertDue.isPaid || "false",
      createdAt: new Date() 
    };
    this.dues.set(id, due);
    return due;
  }

  async updateDue(id: string, updates: Partial<InsertDue>): Promise<Due | undefined> {
    const existing = this.dues.get(id);
    if (!existing) return undefined;
    
    const updated: Due = { ...existing, ...updates };
    this.dues.set(id, updated);
    return updated;
  }

  async deleteDue(id: string): Promise<boolean> {
    return this.dues.delete(id);
  }

  // Settings methods
  async getSettings(): Promise<Setting[]> {
    return Array.from(this.settings.values());
  }

  async getSetting(key: string): Promise<Setting | undefined> {
    return Array.from(this.settings.values()).find(setting => setting.key === key);
  }

  async setSetting(insertSetting: InsertSetting): Promise<Setting> {
    const existing = await this.getSetting(insertSetting.key);
    
    if (existing) {
      const updated: Setting = { 
        ...existing, 
        value: insertSetting.value, 
        updatedAt: new Date() 
      };
      this.settings.set(existing.id, updated);
      return updated;
    } else {
      const id = randomUUID();
      const setting: Setting = { 
        ...insertSetting, 
        id, 
        updatedAt: new Date() 
      };
      this.settings.set(id, setting);
      return setting;
    }
  }

  async updateSetting(key: string, value: string): Promise<Setting | undefined> {
    const existing = await this.getSetting(key);
    if (!existing) return undefined;
    
    const updated: Setting = { 
      ...existing, 
      value, 
      updatedAt: new Date() 
    };
    this.settings.set(existing.id, updated);
    return updated;
  }

  async deleteSetting(key: string): Promise<boolean> {
    const existing = await this.getSetting(key);
    if (!existing) return false;
    
    return this.settings.delete(existing.id);
  }
}

export const storage = new MemStorage();
