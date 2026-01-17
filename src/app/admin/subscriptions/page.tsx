

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Download, Loader2 } from 'lucide-react';
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationLink, PaginationEllipsis, PaginationNext } from '@/components/ui/pagination';
import type { Subscription } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export default function SubscriptionsPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    async function fetchSubscriptions() {
      try {
        const response = await fetch('/api/subscriptions');
        if (!response.ok) throw new Error('Failed to fetch subscriptions');
        const data = await response.json();
        setSubscriptions(data);
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load subscriptions.' });
      } finally {
        setIsLoading(false);
      }
    }
    fetchSubscriptions();
  }, [toast]);

  const totalPages = Math.ceil(subscriptions.length / itemsPerPage);
  const paginatedSubscriptions = subscriptions.slice(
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
    const pageNumbers = [];
    const maxPagesToShow = 5;
    let startPage, endPage;
    if (totalPages <= maxPagesToShow) {
      startPage = 1;
      endPage = totalPages;
    } else {
      if (currentPage <= 3) {
        startPage = 1;
        endPage = maxPagesToShow;
      } else if (currentPage + 2 >= totalPages) {
        startPage = totalPages - maxPagesToShow + 1;
        endPage = totalPages;
      } else {
        startPage = currentPage - 2;
        endPage = currentPage + 2;
      }
    }
    for (let i = startPage; i <= endPage; i++) { pageNumbers.push(i); }
    return (
        <Pagination>
            <PaginationContent>
                <PaginationItem><PaginationPrevious onClick={() => handlePageChange(currentPage - 1)} isActive={currentPage > 1} /></PaginationItem>
                {startPage > 1 && (<><PaginationItem><PaginationLink onClick={() => handlePageChange(1)}>1</PaginationLink></PaginationItem>{startPage > 2 && <PaginationItem><PaginationEllipsis /></PaginationItem>}</>)}
                {pageNumbers.map((num) => (<PaginationItem key={num}><PaginationLink onClick={() => handlePageChange(num)} isActive={currentPage === num}>{num}</PaginationLink></PaginationItem>))}
                {endPage < totalPages && (<>{endPage < totalPages - 1 && <PaginationItem><PaginationEllipsis /></PaginationItem>}<PaginationItem><PaginationLink onClick={() => handlePageChange(totalPages)}>{totalPages}</PaginationLink></PaginationItem></>)}
                <PaginationItem><PaginationNext onClick={() => handlePageChange(currentPage + 1)} isActive={currentPage < totalPages} /></PaginationItem>
            </PaginationContent>
        </Pagination>
    );
  };

  const getStatusBadge = (status: Subscription['status']) => {
    switch(status) {
      case 'Active': return <Badge variant="secondary">{status}</Badge>;
      case 'Cancelled': return <Badge variant="outline">{status}</Badge>;
      case 'Past Due': return <Badge variant="destructive">{status}</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const handleRowClick = (subscriptionId: string) => {
    router.push(`/admin/subscriptions/${subscriptionId}`);
  };

  return (
    <Card className="w-full">
<CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <CardTitle>Subscriptions</CardTitle>
            <CardDescription>View and manage all active and past subscriptions.</CardDescription>
          </div>
<Button variant="outline" onClick={() => {
              const csvContent = "data:text/csv;charset=utf-8," 
                + "Email,Plan,Status\n" 
                + subscriptions.map(s => `${s.email},${s.plan},${s.status}`).join("\n");
              const encodedUri = encodeURI(csvContent);
              const link = document.createElement("a");
              link.setAttribute("href", encodedUri);
              link.setAttribute("download", "subscriptions.csv");
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              toast({ title: 'Export Complete', description: 'Subscription data has been downloaded.' });
            }}>
                <Download className="mr-2 h-4 w-4" />
                Export Data
            </Button>
        </CardHeader>
        <CardContent className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[300px]">Subscriber Email</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
                <TableRow><TableCell colSpan={3} className="text-center h-24"><Loader2 className="animate-spin h-8 w-8 text-primary mx-auto" /></TableCell></TableRow>
            ) : paginatedSubscriptions.map(sub => (
              <TableRow key={sub.id} onClick={() => handleRowClick(sub.id)} className="cursor-pointer">
                <TableCell className="font-medium max-w-xs truncate break-all">
                    {sub.email}
                </TableCell>
                <TableCell>{sub.plan}</TableCell>
                <TableCell>{getStatusBadge(sub.status)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
       <CardFooter className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-muted-foreground">
             Showing <strong>{(currentPage - 1) * itemsPerPage + 1}-{(currentPage - 1) * itemsPerPage + paginatedSubscriptions.length}</strong> of <strong>{subscriptions.length}</strong> subscriptions
          </div>
          {renderPagination()}
        </CardFooter>
    </Card>
  );
}
