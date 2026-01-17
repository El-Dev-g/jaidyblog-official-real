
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
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationLink, PaginationEllipsis, PaginationNext } from '@/components/ui/pagination';
import type { Affiliate, Referral } from '@/lib/types';
import { format } from 'date-fns';

type AffiliateWithStats = Affiliate & {
  referrals: number;
  conversions: number;
  earnings: number;
};

export default function AffiliateProgramPage() {
  const { toast } = useToast();
  const [affiliates, setAffiliates] = useState<AffiliateWithStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    async function fetchAffiliates() {
      try {
        const response = await fetch('/api/affiliates');
        if (!response.ok) throw new Error('Failed to fetch affiliates');
        const data = await response.json();
        setAffiliates(data);
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load affiliate data.' });
      } finally {
        setIsLoading(false);
      }
    }
    fetchAffiliates();
  }, [toast]);
  
  const handleStatusUpdate = async (id: string, status: Affiliate['status']) => {
    try {
        const response = await fetch(`/api/affiliates/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status }),
        });
        if (!response.ok) throw new Error('Failed to update status');
        const updatedAffiliate = await response.json();
        
        setAffiliates(prev => prev.map(aff => (aff.id === id ? { ...aff, ...updatedAffiliate } : aff)));

        toast({ title: `Affiliate ${status}`, description: `The application has been ${status.toLowerCase()}.` });
    } catch(error) {
        toast({ variant: 'destructive', title: 'Error', description: (error as Error).message });
    }
  };

  const totalPages = Math.ceil(affiliates.length / itemsPerPage);
  const paginatedAffiliates = affiliates.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };
  
  const getStatusBadge = (status: Affiliate['status']) => {
    switch(status) {
        case 'Approved': return <Badge variant="secondary">{status}</Badge>;
        case 'Rejected': return <Badge variant="destructive">{status}</Badge>;
        case 'Pending': return <Badge variant="outline">{status}</Badge>;
    }
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;
    const pageNumbers = [];
    for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
    }
    return (
        <Pagination>
            <PaginationContent>
                <PaginationItem><PaginationPrevious onClick={() => handlePageChange(currentPage - 1)} isActive={currentPage > 1} /></PaginationItem>
                {pageNumbers.map(number => (
                    <PaginationItem key={number}>
                        <PaginationLink isActive={number === currentPage} onClick={() => handlePageChange(number)}>{number}</PaginationLink>
                    </PaginationItem>
                ))}
                <PaginationItem><PaginationNext onClick={() => handlePageChange(currentPage + 1)} isActive={currentPage < totalPages} /></PaginationItem>
            </PaginationContent>
        </Pagination>
    );
  };

  return (
    <>
      <Card className="w-full">
        <CardHeader>
            <CardTitle>Affiliate Program Management</CardTitle>
            <CardDescription>
                Review and manage your affiliate partners.
            </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Affiliate</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Referrals</TableHead>
                <TableHead className="text-right">Conversions</TableHead>
                <TableHead className="text-right">Earnings</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                 <TableRow><TableCell colSpan={6} className="text-center h-24"><Loader2 className="animate-spin h-8 w-8 text-primary mx-auto" /></TableCell></TableRow>
              ) : paginatedAffiliates.map((affiliate) => (
                <TableRow key={affiliate.id}>
                    <TableCell>
                        <div className="font-medium">{affiliate.name}</div>
                        <div className="text-sm text-muted-foreground">{affiliate.email}</div>
                    </TableCell>
                    <TableCell>{getStatusBadge(affiliate.status)}</TableCell>
                    <TableCell className="text-right">{affiliate.referrals}</TableCell>
                    <TableCell className="text-right">{affiliate.conversions}</TableCell>
                    <TableCell className="text-right font-semibold">${affiliate.earnings.toFixed(2)}</TableCell>
                    <TableCell>
                        {affiliate.status === 'Pending' && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button aria-haspopup="true" size="icon" variant="ghost">
                                        <MoreHorizontal className="h-4 w-4" />
                                        <span className="sr-only">Toggle menu</span>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                    <DropdownMenuItem onSelect={() => handleStatusUpdate(affiliate.id, 'Approved')}>
                                        <CheckCircle className="mr-2 h-4 w-4"/> Approve
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onSelect={() => handleStatusUpdate(affiliate.id, 'Rejected')} className="text-destructive focus:text-destructive">
                                        <XCircle className="mr-2 h-4 w-4"/> Reject
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
             Showing <strong>{(currentPage - 1) * itemsPerPage + 1}-{(currentPage - 1) * itemsPerPage + paginatedAffiliates.length}</strong> of <strong>{affiliates.length}</strong> affiliates
          </div>
          {renderPagination()}
        </CardFooter>
      </Card>
    </>
  );
}
