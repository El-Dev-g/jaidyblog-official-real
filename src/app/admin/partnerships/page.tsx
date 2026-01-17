

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Inquiry } from '@/lib/types';

export default function PartnershipsPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchInquiries() {
      try {
        const response = await fetch('/api/partnerships');
        if (!response.ok) throw new Error('Failed to fetch inquiries');
        const data = await response.json();
        setInquiries(data);
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load partnership inquiries.' });
      } finally {
        setIsLoading(false);
      }
    }
    fetchInquiries();
  }, [toast]);

  const handleRowClick = (inquiryId: string) => {
    router.push(`/admin/partnerships/${inquiryId}`);
  };

  return (
    <>
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Partnership Inquiries</CardTitle>
          <CardDescription>
            Review and manage advertising and partnership requests from potential clients.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Inquiry Contact</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                 <TableRow><TableCell colSpan={1} className="text-center h-24"><Loader2 className="animate-spin h-8 w-8 text-primary mx-auto" /></TableCell></TableRow>
              ) : inquiries.map((inquiry) => (
                <TableRow key={inquiry.id} onClick={() => handleRowClick(inquiry.id)} className="cursor-pointer">
                  <TableCell>
                      <div className="font-medium">{inquiry.contactPerson}</div>
                      <div className="text-sm text-muted-foreground break-all">{inquiry.email}</div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
