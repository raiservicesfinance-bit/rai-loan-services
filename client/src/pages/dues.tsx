import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type DueWithCustomer } from "@shared/schema";
import { AlertCircle, CheckCircle } from "lucide-react";

export default function Dues() {
  const { data: dues, isLoading } = useQuery<DueWithCustomer[]>({
    queryKey: ["/api/dues"],
  });

  return (
    <div className="space-y-4" data-testid="dues-page">
      <h1 className="text-3xl font-bold">Due Payments</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Due List</CardTitle>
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
                  <TableHead>Customer Name</TableHead>
                  <TableHead>Due Amount</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Loan Purpose</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dues?.map((due) => {
                  const dueDate = new Date(due.dueDate);
                  const today = new Date();
                  const isOverdue = dueDate < today && due.isPaid === "false";
                  const isDueSoon = dueDate <= new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000) && due.isPaid === "false";
                  
                  return (
                    <TableRow key={due.id} data-testid={`row-due-${due.id}`}>
                      <TableCell data-testid={`text-due-customer-${due.id}`}>{due.customer.name}</TableCell>
                      <TableCell className="font-medium">₹{parseFloat(due.dueAmount).toFixed(2)}</TableCell>
                      <TableCell>{new Date(due.dueDate).toLocaleDateString()}</TableCell>
                      <TableCell>{due.loan.loanPurpose}</TableCell>
                      <TableCell>
                        {due.isPaid === "true" ? (
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Paid
                          </Badge>
                        ) : isOverdue ? (
                          <Badge variant="destructive">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Overdue
                          </Badge>
                        ) : isDueSoon ? (
                          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Due Soon
                          </Badge>
                        ) : (
                          <Badge variant="outline">
                            Pending
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {due.isPaid === "false" && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            data-testid={`button-mark-paid-${due.id}`}
                          >
                            Mark as Paid
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
                {dues?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      No dues found. Create loans to generate due entries!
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