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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, PlusCircle, Download, History, Loader2, Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationLink, PaginationEllipsis, PaginationNext } from '@/components/ui/pagination';
import type { Backup, BackupStatus } from '@/lib/types';


export default function BackupsPage() {
  const { toast } = useToast();
  const [backups, setBackups] = useState<Backup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [itemToRestore, setItemToRestore] = useState<Backup | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    async function fetchBackups() {
      try {
        const response = await fetch('/api/backups');
        if (!response.ok) throw new Error('Failed to fetch backups');
        const data = await response.json();
        setBackups(data);
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load backups.' });
      } finally {
        setIsLoading(false);
      }
    }
    fetchBackups();
  }, [toast]);

  const totalPages = Math.ceil(backups.length / itemsPerPage);
  const paginatedBackups = backups.slice(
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
        } else if (currentPage + 1 >= totalPages) {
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
            <PaginationContent className="flex-wrap">
                <PaginationItem><PaginationPrevious onClick={() => handlePageChange(currentPage - 1)} isActive={currentPage > 1} /></PaginationItem>
                {startPage > 1 && (<><PaginationItem><PaginationLink onClick={() => handlePageChange(1)}>1</PaginationLink></PaginationItem>{startPage > 2 && <PaginationItem><PaginationEllipsis /></PaginationItem>}</>)}
                {pageNumbers.map(number => (<PaginationItem key={number}><PaginationLink isActive={number === currentPage} onClick={() => handlePageChange(number)}>{number}</PaginationLink></PaginationItem>))}
                {endPage < totalPages && (<><PaginationItem><PaginationEllipsis /></PaginationItem><PaginationItem><PaginationLink onClick={() => handlePageChange(totalPages)}>{totalPages}</PaginationLink></PaginationItem></>)}
                <PaginationItem><PaginationNext onClick={() => handlePageChange(currentPage + 1)} isActive={currentPage < totalPages} /></PaginationItem>
            </PaginationContent>
        </Pagination>
    );
  };

  const pollBackupStatus = async (backupId: string) => {
    const interval = setInterval(async () => {
        try {
            const res = await fetch(`/api/backups/${backupId}`);
            const updatedBackup = await res.json();
            if (updatedBackup.status === 'Completed') {
                setBackups(prev => prev.map(b => b.id === backupId ? updatedBackup : b));
                setIsCreating(false);
                toast({ title: 'Backup Created', description: 'A new backup has been successfully created.' });
                clearInterval(interval);
            }
        } catch (error) {
            console.error('Failed to poll backup status', error);
            setIsCreating(false);
            clearInterval(interval);
        }
    }, 3000);
  };

  const handleCreateBackup = async () => {
    setIsCreating(true);
    try {
        const response = await fetch('/api/backups', { method: 'POST' });
        if (!response.ok) throw new Error('Failed to create backup');
        const newBackup = await response.json();
        setBackups(prev => [newBackup, ...prev]);
        pollBackupStatus(newBackup.id);
    } catch (error) {
        setIsCreating(false);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not start backup process.' });
    }
  };

  const handleRestore = async () => {
    if (!itemToRestore) return;
    try {
        await fetch(`/api/backups/${itemToRestore.id}/restore`, { method: 'POST' });
        toast({ title: 'Restore Initiated', description: `Restoring from backup of ${format(new Date(itemToRestore.createdAt), 'PPP')}. This may take a few minutes.` });
    } catch (error) {
         toast({ variant: 'destructive', title: 'Error', description: 'Could not initiate restore.' });
    } finally {
        setItemToRestore(null);
    }
  };

  const handleDownload = (backup: Backup) => {
    toast({ title: 'Download Started', description: `Downloading backup from ${format(new Date(backup.createdAt), 'PPP')}. This is a demo.` });
  };
  const handleImport = () => { toast({ title: 'Import Started', description: 'Please select a backup file to import. This is a demo.' }); };
  const handleExport = () => { toast({ title: 'Export All Started', description: 'Your blog data is being exported. This is a demo.' }); };
  
  const getStatusBadge = (status: BackupStatus) => {
    switch (status) {
      case 'Completed': return <Badge variant="secondary">Completed</Badge>;
      case 'In Progress': return <Badge><Loader2 className="mr-2 h-3 w-3 animate-spin"/>In Progress</Badge>;
      case 'Failed': return <Badge variant="destructive">Failed</Badge>;
    }
  };


  return (
    <>
    <div className="w-full space-y-6">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <CardTitle>Backups & Migration</CardTitle>
            <CardDescription>
              Create, restore, import, and export your blog data.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={handleImport}>
              <Upload className="mr-2 h-4 w-4" />
              Import
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
            <Button size="sm" onClick={handleCreateBackup} disabled={isCreating}>
              <PlusCircle className="mr-2 h-4 w-4" />
              {isCreating ? 'Creating...' : 'Backup'}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table className="min-w-[500px]">
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Size</TableHead>
                <TableHead className="hidden sm:table-cell">Files</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                 <TableRow><TableCell colSpan={5} className="text-center h-24"><Loader2 className="animate-spin h-8 w-8 text-primary mx-auto" /></TableCell></TableRow>
              ) : paginatedBackups.map((backup) => (
                <TableRow key={backup.id}>
                  <TableCell className="font-medium whitespace-nowrap">{format(new Date(backup.createdAt), 'MMM dd, yyyy')}</TableCell>
                  <TableCell>{getStatusBadge(backup.status)}</TableCell>
                  <TableCell>{backup.size}</TableCell>
                  <TableCell className="hidden sm:table-cell">{backup.files}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost" disabled={backup.status !== 'Completed'}>
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleDownload(backup)}>
                          <Download className="mr-2 h-4 w-4"/>
                          Download
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setItemToRestore(backup)}>
                          <History className="mr-2 h-4 w-4"/>
                          Restore
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-muted-foreground">
             Showing <strong>{(currentPage - 1) * itemsPerPage + 1}-{(currentPage - 1) * itemsPerPage + paginatedBackups.length}</strong> of <strong>{backups.length}</strong> backups
          </div>
          {renderPagination()}
        </CardFooter>
      </Card>
    </div>
    <AlertDialog open={!!itemToRestore} onOpenChange={(open) => !open && setItemToRestore(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure you want to restore?</AlertDialogTitle>
            <AlertDialogDescription>
                This action will replace your current blog data with the backup from <span className="font-semibold">{itemToRestore ? format(new Date(itemToRestore.createdAt), 'PPP') : ''}</span>. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRestore}>
              Yes, Restore
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
