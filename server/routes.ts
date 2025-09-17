import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertCustomerSchema, 
  insertLoanSchema, 
  insertDueSchema, 
  insertSettingSchema 
} from "@shared/schema";
import { z } from "zod";

// Helper function to calculate due date and amount
function calculateDue(loan: any) {
  const loanAmount = parseFloat(loan.loanAmount);
  const monthlyPercentage = parseFloat(loan.monthlyPercentage);
  const loanDate = new Date(loan.createdAt);
  
  if (loan.repayMethod === "interest_only") {
    // Interest Only Monthly: Due = (Loan Amount × Monthly %) every month, Due Date = 30 days from loan date
    const dueAmount = (loanAmount * monthlyPercentage) / 100;
    const dueDate = new Date(loanDate);
    dueDate.setDate(dueDate.getDate() + 30);
    return {
      dueAmount: dueAmount.toFixed(2),
      dueDate: dueDate.toISOString().split('T')[0]
    };
  } else {
    // Principal + Interest on Maturity: Due = Principal + Total Interest, Due Date = maturity date (assuming 12 months)
    const totalInterest = (loanAmount * monthlyPercentage * 12) / 100;
    const dueAmount = loanAmount + totalInterest;
    const dueDate = new Date(loanDate);
    dueDate.setFullYear(dueDate.getFullYear() + 1); // 1 year maturity
    return {
      dueAmount: dueAmount.toFixed(2),
      dueDate: dueDate.toISOString().split('T')[0]
    };
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Customer routes
  app.get("/api/customers", async (req, res) => {
    try {
      const customers = await storage.getCustomers();
      res.json(customers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch customers" });
    }
  });

  app.get("/api/customers/:id", async (req, res) => {
    try {
      const customer = await storage.getCustomer(req.params.id);
      if (!customer) {
        return res.status(404).json({ error: "Customer not found" });
      }
      res.json(customer);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch customer" });
    }
  });

  app.post("/api/customers", async (req, res) => {
    try {
      const validatedData = insertCustomerSchema.parse(req.body);
      const customer = await storage.createCustomer(validatedData);
      res.status(201).json(customer);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create customer" });
    }
  });

  app.put("/api/customers/:id", async (req, res) => {
    try {
      const validatedData = insertCustomerSchema.partial().parse(req.body);
      const customer = await storage.updateCustomer(req.params.id, validatedData);
      if (!customer) {
        return res.status(404).json({ error: "Customer not found" });
      }
      res.json(customer);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update customer" });
    }
  });

  app.delete("/api/customers/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteCustomer(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Customer not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete customer" });
    }
  });

  // Loan routes
  app.get("/api/loans", async (req, res) => {
    try {
      const loans = await storage.getLoansWithCustomers();
      res.json(loans);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch loans" });
    }
  });

  app.get("/api/loans/:id", async (req, res) => {
    try {
      const loan = await storage.getLoan(req.params.id);
      if (!loan) {
        return res.status(404).json({ error: "Loan not found" });
      }
      res.json(loan);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch loan" });
    }
  });

  app.post("/api/loans", async (req, res) => {
    try {
      const validatedData = insertLoanSchema.parse(req.body);
      const loan = await storage.createLoan(validatedData);
      
      // Automatically create due entry
      const dueCalculation = calculateDue(loan);
      await storage.createDue({
        customerId: loan.customerId,
        loanId: loan.id,
        dueAmount: dueCalculation.dueAmount,
        dueDate: dueCalculation.dueDate,
        isPaid: "false"
      });
      
      res.status(201).json(loan);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create loan" });
    }
  });

  app.put("/api/loans/:id", async (req, res) => {
    try {
      const validatedData = insertLoanSchema.partial().parse(req.body);
      const loan = await storage.updateLoan(req.params.id, validatedData);
      if (!loan) {
        return res.status(404).json({ error: "Loan not found" });
      }
      res.json(loan);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update loan" });
    }
  });

  app.delete("/api/loans/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteLoan(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Loan not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete loan" });
    }
  });

  // Due routes
  app.get("/api/dues", async (req, res) => {
    try {
      const dues = await storage.getDuesWithCustomers();
      res.json(dues);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dues" });
    }
  });

  app.get("/api/dues/:id", async (req, res) => {
    try {
      const due = await storage.getDue(req.params.id);
      if (!due) {
        return res.status(404).json({ error: "Due not found" });
      }
      res.json(due);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch due" });
    }
  });

  app.post("/api/dues", async (req, res) => {
    try {
      const validatedData = insertDueSchema.parse(req.body);
      const due = await storage.createDue(validatedData);
      res.status(201).json(due);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create due" });
    }
  });

  app.put("/api/dues/:id", async (req, res) => {
    try {
      const validatedData = insertDueSchema.partial().parse(req.body);
      const due = await storage.updateDue(req.params.id, validatedData);
      if (!due) {
        return res.status(404).json({ error: "Due not found" });
      }
      res.json(due);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update due" });
    }
  });

  app.delete("/api/dues/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteDue(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Due not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete due" });
    }
  });

  // Settings routes
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.get("/api/settings/:key", async (req, res) => {
    try {
      const setting = await storage.getSetting(req.params.key);
      if (!setting) {
        return res.status(404).json({ error: "Setting not found" });
      }
      res.json(setting);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch setting" });
    }
  });

  app.post("/api/settings", async (req, res) => {
    try {
      const validatedData = insertSettingSchema.parse(req.body);
      const setting = await storage.setSetting(validatedData);
      res.status(201).json(setting);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create setting" });
    }
  });

  app.put("/api/settings/:key", async (req, res) => {
    try {
      const { value } = req.body;
      if (!value) {
        return res.status(400).json({ error: "Value is required" });
      }
      const setting = await storage.updateSetting(req.params.key, value);
      if (!setting) {
        return res.status(404).json({ error: "Setting not found" });
      }
      res.json(setting);
    } catch (error) {
      res.status(500).json({ error: "Failed to update setting" });
    }
  });

  app.delete("/api/settings/:key", async (req, res) => {
    try {
      const deleted = await storage.deleteSetting(req.params.key);
      if (!deleted) {
        return res.status(404).json({ error: "Setting not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete setting" });
    }
  });

  // Dashboard stats route
  app.get("/api/stats", async (req, res) => {
    try {
      const customers = await storage.getCustomers();
      const loans = await storage.getLoans();
      const dues = await storage.getDues();
      
      const totalDues = dues
        .filter(due => due.isPaid === "false")
        .reduce((sum, due) => sum + parseFloat(due.dueAmount), 0);

      res.json({
        totalCustomers: customers.length,
        totalLoans: loans.length,
        totalDues: totalDues.toFixed(2)
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
