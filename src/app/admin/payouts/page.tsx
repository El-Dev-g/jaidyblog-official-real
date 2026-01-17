
'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MoreHorizontal, Loader2, CheckCircle, XCircle, Plus, DollarSign } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationLink, PaginationEllipsis, PaginationNext } from '@/components/ui/pagination';
import type { Payout } from '@/lib/types';
import { format } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';


const getStatusBadge = (status: Payout['status']) => {
    switch(status) {
        case 'Paid': return <Badge variant="secondary">{status}</Badge>;
        case 'Rejected': return <Badge variant="destructive">{status}</Badge>;
        case 'Pending': return <Badge variant="outline">{status}</Badge>;
    }
};

export default function PayoutsPage() {
  const { toast } = useToast();
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [activeTab, setActiveTab] = useState<'Pending' | 'Paid'>('Pending');
  const [isRequestDialogOpen, setIsRequestDialogOpen] = useState(false);
  const [requestAmount, setRequestAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableBalance, setAvailableBalance] = useState(0);

  useEffect(() => {
    async function fetchPayouts() {
      try {
        const [payoutsRes, affiliateRes] = await Promise.all([
          fetch('/api/payouts'),
          fetch('/api/affiliate-links'),
        ]);
        if (!payoutsRes.ok) throw new Error('Failed to fetch payouts');
        const data = await payoutsRes.json();
        setPayouts(data);
        
        if (affiliateRes.ok) {
          const affiliateLinks = await affiliateRes.json();
          const totalEarnings = affiliateLinks.reduce((acc: number, link: any) => acc + (link.earnings || 0), 0);
          const paidOut = data.filter((p: Payout) => p.status === 'Paid').reduce((acc: number, p: Payout) => acc + p.amount, 0);
          setAvailableBalance(Math.max(0, totalEarnings - paidOut));
        }
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load payout data.' });
      } finally {
        setIsLoading(false);
      }
    }
    fetchPayouts();
  }, [toast]);
  
  const handleRequestPayout = async () => {
    const amount = parseFloat(requestAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({ variant: 'destructive', title: 'Invalid Amount', description: 'Please enter a valid amount.' });
      return;
    }
    if (amount > availableBalance) {
      toast({ variant: 'destructive', title: 'Insufficient Balance', description: 'Request amount exceeds available balance.' });
      return;
    }
    
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/payouts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
      });
      
      if (!response.ok) throw new Error('Failed to request payout');
      const newPayout = await response.json();
      setPayouts(prev => [newPayout, ...prev]);
      setAvailableBalance(prev => prev - amount);
      setRequestAmount('');
      setIsRequestDialogOpen(false);
      toast({ title: 'Payout Requested', description: `Your payout request for $${amount.toFixed(2)} has been submitted.` });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not submit payout request.' });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleStatusUpdate = async (id: string, status: Payout['status']) => {
    try {
        const response = await fetch(`/api/payouts/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status }),
        });
        if (!response.ok) throw new Error('Failed to update status');
        const updatedPayout = await response.json();
        
        setPayouts(prev => prev.map(p => (p.id === id ? { ...p, ...updatedPayout } : p)));

        toast({ title: `Payout marked as ${status}`, description: `The payout request has been updated.` });
    } catch(error) {
        toast({ variant: 'destructive', title: 'Error', description: (error as Error).message });
    }
  };

  const filteredPayouts = payouts.filter(p => p.status === activeTab);

  const totalPages = Math.ceil(filteredPayouts.length / itemsPerPage);
  const paginatedPayouts = filteredPayouts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;
    // Pagination logic...
  };

  const PayoutsTable = ({ items }: { items: Payout[] }) => (
     <Table>
        <TableHeader>
            <TableRow>
            <TableHead>Affiliate</TableHead>
            <TableHead>Requested At</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead className="text-right">Actions</TableHead>
            </TableRow>
        </TableHeader>
        <TableBody>
            {isLoading ? (
                <TableRow><TableCell colSpan={4} className="text-center h-24"><Loader2 className="animate-spin h-8 w-8 text-primary mx-auto" /></TableCell></TableRow>
            ) : items.length > 0 ? (
                items.map((payout) => (
                <TableRow key={payout.id}>
                    <TableCell>
                        <div className="font-medium">{payout.affiliate.name}</div>
                        <div className="text-sm text-muted-foreground">{payout.affiliate.email}</div>
                    </TableCell>
                    <TableCell>{format(new Date(payout.requested_at), 'PPP')}</TableCell>
                    <TableCell className="text-right font-semibold">${payout.amount.toFixed(2)}</TableCell>
                    <TableCell className="text-right">
                        {payout.status === 'Pending' && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button aria-haspopup="true" size="icon" variant="ghost">
                                        <MoreHorizontal className="h-4 w-4" />
                                        <span className="sr-only">Toggle menu</span>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                    <DropdownMenuItem onSelect={() => handleStatusUpdate(payout.id, 'Paid')}>
                                        <CheckCircle className="mr-2 h-4 w-4"/> Mark as Paid
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onSelect={() => handleStatusUpdate(payout.id, 'Rejected')} className="text-destructive focus:text-destructive">
                                        <XCircle className="mr-2 h-4 w-4"/> Reject
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </TableCell>
                </TableRow>
            ))
            ) : (
                 <TableRow><TableCell colSpan={4} className="text-center h-24 text-muted-foreground">No {activeTab.toLowerCase()} payouts.</TableCell></TableRow>
            )}
        </TableBody>
    </Table>
  );

  return (
    <Card className="w-full">
    <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Affiliate Payouts</CardTitle>
            <CardDescription>
                Manage and process payout requests from your affiliates.
            </CardDescription>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Available Balance</p>
              <p className="text-2xl font-bold text-primary">${availableBalance.toFixed(2)}</p>
            </div>
            <Dialog open={isRequestDialogOpen} onOpenChange={setIsRequestDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Request Payout
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Request Payout</DialogTitle>
                  <DialogDescription>
                    Enter the amount you would like to withdraw from your available balance.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="amount">Amount</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="amount"
                        type="number"
                        placeholder="0.00"
                        className="pl-9"
                        value={requestAmount}
                        onChange={(e) => setRequestAmount(e.target.value)}
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Available: ${availableBalance.toFixed(2)}
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsRequestDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleRequestPayout} disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Submit Request
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
    </CardHeader>
    <CardContent>
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'Pending' | 'Paid')}>
            <TabsList>
                <TabsTrigger value="Pending">Pending</TabsTrigger>
                <TabsTrigger value="Paid">Paid</TabsTrigger>
            </TabsList>
            <TabsContent value="Pending">
                <PayoutsTable items={paginatedPayouts} />
            </TabsContent>
            <TabsContent value="Paid">
                <PayoutsTable items={paginatedPayouts} />
            </TabsContent>
        </Tabs>
    </CardContent>
     <CardFooter className="flex items-center justify-between">
        <div className="text-xs text-muted-foreground">
            Showing <strong>{(currentPage - 1) * itemsPerPage + 1}-{(currentPage - 1) * itemsPerPage + paginatedPayouts.length}</strong> of <strong>{filteredPayouts.length}</strong> payouts
        </div>
        {renderPagination()}
        </CardFooter>
    </Card>
  );
}
