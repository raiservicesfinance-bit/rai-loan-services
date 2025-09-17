import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { type LoanWithCustomer, type DueWithCustomer } from "@shared/schema";
import { Download } from "lucide-react";

export default function Reports() {
  const { data: loans, isLoading: loansLoading } = useQuery<LoanWithCustomer[]>({
    queryKey: ["/api/loans"],
  });

  const { data: dues, isLoading: duesLoading } = useQuery<DueWithCustomer[]>({
    queryKey: ["/api/dues"],
  });

  const exportToCSV = () => {
    if (!loans || !dues) return;

    // Combine loans and dues data for export
    const csvData = loans.map(loan => {
      const loanDues = dues.filter(due => due.loanId === loan.id);
      const totalDue = loanDues.reduce((sum, due) => sum + parseFloat(due.dueAmount), 0);
      const paidDues = loanDues.filter(due => due.isPaid === "true").length;
      const pendingDues = loanDues.filter(due => due.isPaid === "false").length;

      return {
        customerName: loan.customer.name,
        loanAmount: loan.loanAmount,
        loanPurpose: loan.loanPurpose,
        monthlyPercentage: loan.monthlyPercentage,
        repayMethod: loan.repayMethod,
        totalDue: totalDue.toFixed(2),
        paidDues,
        pendingDues,
        loanDate: new Date(loan.createdAt).toLocaleDateString()
      };
    });

    // Convert to CSV string
    const headers = Object.keys(csvData[0] || {});
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => headers.map(header => `"${row[header as keyof typeof row]}"`).join(','))
    ].join('\n');

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `rai-services-report-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isLoading = loansLoading || duesLoading;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Reports</h1>
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-muted rounded w-1/3"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded"></div>
                  <div className="h-4 bg-muted rounded w-2/3"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const totalLoanAmount = loans?.reduce((sum, loan) => sum + parseFloat(loan.loanAmount), 0) || 0;
  const totalDueAmount = dues?.reduce((sum, due) => sum + parseFloat(due.dueAmount), 0) || 0;
  const totalPaidDues = dues?.filter(due => due.isPaid === "true").length || 0;
  const totalPendingDues = dues?.filter(due => due.isPaid === "false").length || 0;

  return (
    <div className="space-y-4" data-testid="reports-page">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Reports</h1>
        <Button onClick={exportToCSV} disabled={!loans?.length} data-testid="button-export-csv">
          <Download className="mr-2 h-4 w-4" />
          Export to CSV
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Loan Amount</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalLoanAmount.toFixed(2)}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Due Amount</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalDueAmount.toFixed(2)}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Paid Dues</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{totalPaidDues}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pending Dues</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{totalPendingDues}</div>
          </CardContent>
        </Card>
      </div>

      {/* Loans Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle>Loans Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Loan Amount</TableHead>
                <TableHead>Purpose</TableHead>
                <TableHead>Monthly %</TableHead>
                <TableHead>Repay Method</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loans?.map((loan) => {
                const loanDues = dues?.filter(due => due.loanId === loan.id) || [];
                const hasPendingDues = loanDues.some(due => due.isPaid === "false");
                
                return (
                  <TableRow key={loan.id}>
                    <TableCell>{loan.customer.name}</TableCell>
                    <TableCell>₹{parseFloat(loan.loanAmount).toFixed(2)}</TableCell>
                    <TableCell>{loan.loanPurpose}</TableCell>
                    <TableCell>{loan.monthlyPercentage}%</TableCell>
                    <TableCell>
                      {loan.repayMethod === "interest_only" ? "Interest Only" : "Principal + Interest"}
                    </TableCell>
                    <TableCell>{new Date(loan.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        hasPendingDues 
                          ? "bg-yellow-100 text-yellow-800" 
                          : "bg-green-100 text-green-800"
                      }`}>
                        {hasPendingDues ? "Active" : "Completed"}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
              {loans?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    No loans found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}