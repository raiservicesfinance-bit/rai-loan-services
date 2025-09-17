import { sql } from "drizzle-orm";
import { pgTable, text, varchar, date, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Customers table
export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  dateOfBirth: date("date_of_birth").notNull(),
  aadhaarNumber: text("aadhaar_number").notNull(),
  mobileNumber: text("mobile_number").notNull(),
  address: text("address").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Loans table
export const loans = pgTable("loans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull().references(() => customers.id),
  loanAmount: numeric("loan_amount", { precision: 10, scale: 2 }).notNull(),
  loanPurpose: text("loan_purpose").notNull(),
  referencedBy: text("referenced_by").notNull(),
  monthlyPercentage: numeric("monthly_percentage", { precision: 5, scale: 2 }).notNull(),
  repayMethod: text("repay_method").notNull(), // "interest_only" or "principal_interest_maturity"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Dues table
export const dues = pgTable("dues", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull().references(() => customers.id),
  loanId: varchar("loan_id").notNull().references(() => loans.id),
  dueAmount: numeric("due_amount", { precision: 10, scale: 2 }).notNull(),
  dueDate: date("due_date").notNull(),
  isPaid: text("is_paid").default("false").notNull(), // "true" or "false"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Settings table
export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Insert schemas
export const insertCustomerSchema = createInsertSchema(customers).omit({
  id: true,
  createdAt: true,
});

export const insertLoanSchema = createInsertSchema(loans).omit({
  id: true,
  createdAt: true,
});

export const insertDueSchema = createInsertSchema(dues).omit({
  id: true,
  createdAt: true,
});

export const insertSettingSchema = createInsertSchema(settings).omit({
  id: true,
  updatedAt: true,
});

// Types
export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;

export type Loan = typeof loans.$inferSelect;
export type InsertLoan = z.infer<typeof insertLoanSchema>;

export type Due = typeof dues.$inferSelect;
export type InsertDue = z.infer<typeof insertDueSchema>;

export type Setting = typeof settings.$inferSelect;
export type InsertSetting = z.infer<typeof insertSettingSchema>;

// Extended types for joined data
export type LoanWithCustomer = Loan & {
  customer: Customer;
};

export type DueWithCustomer = Due & {
  customer: Customer;
  loan: Loan;
};
