import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertLoanSchema, type Customer, type LoanWithCustomer, type InsertLoan } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Plus, CreditCard } from "lucide-react";

export default function Loans() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const { data: customers } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const { data: loans, isLoading } = useQuery<LoanWithCustomer[]>({
    queryKey: ["/api/loans"],
  });

  const loanMutation = useMutation({
    mutationFn: async (data: InsertLoan) => {
      return apiRequest("POST", "/api/loans", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/loans"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dues"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      setOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Loan created successfully and due entry generated",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create loan",
        variant: "destructive",
      });
    },
  });

  const form = useForm<InsertLoan>({
    resolver: zodResolver(insertLoanSchema),
    defaultValues: {
      customerId: "",
      loanAmount: "",
      loanPurpose: "",
      referencedBy: "",
      monthlyPercentage: "",
      repayMethod: "interest_only",
    },
  });

  const onSubmit = (data: InsertLoan) => {
    loanMutation.mutate(data);
  };

  return (
    <div className="space-y-4" data-testid="loans-page">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Loans</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-loan">
              <Plus className="mr-2 h-4 w-4" />
              Add Loan
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add New Loan</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="customerId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Select Customer</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-loan-customer">
                            <SelectValue placeholder="Select a customer" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {customers?.map((customer) => (
                            <SelectItem key={customer.id} value={customer.id}>
                              {customer.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="loanAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Loan Amount</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} data-testid="input-loan-amount" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="loanPurpose"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Loan Purpose</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-loan-purpose" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="referencedBy"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Referenced By</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-loan-reference" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="monthlyPercentage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Monthly Percentage (%)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} data-testid="input-loan-percentage" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="repayMethod"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Repay Method</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex flex-col space-y-1"
                          data-testid="radio-loan-repay-method"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="interest_only" id="interest_only" />
                            <label htmlFor="interest_only" className="text-sm">
                              Interest Only Monthly - Customer pays only interest per month
                            </label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="principal_interest_maturity" id="principal_interest_maturity" />
                            <label htmlFor="principal_interest_maturity" className="text-sm">
                              Principal + Interest on Maturity - Customer pays both at maturity
                            </label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loanMutation.isPending} data-testid="button-save-loan">
                    {loanMutation.isPending ? "Creating..." : "Create Loan"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Loans List</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-muted rounded animate-pulse"></div>
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Purpose</TableHead>
                  <TableHead>Referenced By</TableHead>
                  <TableHead>Monthly %</TableHead>
                  <TableHead>Repay Method</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loans?.map((loan) => (
                  <TableRow key={loan.id} data-testid={`row-loan-${loan.id}`}>
                    <TableCell data-testid={`text-loan-customer-${loan.id}`}>{loan.customer.name}</TableCell>
                    <TableCell>₹{parseFloat(loan.loanAmount).toFixed(2)}</TableCell>
                    <TableCell>{loan.loanPurpose}</TableCell>
                    <TableCell>{loan.referencedBy}</TableCell>
                    <TableCell>{loan.monthlyPercentage}%</TableCell>
                    <TableCell>
                      {loan.repayMethod === "interest_only" ? "Interest Only" : "Principal + Interest"}
                    </TableCell>
                    <TableCell>{new Date(loan.createdAt).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
                {loans?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground">
                      No loans found. Create your first loan!
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}