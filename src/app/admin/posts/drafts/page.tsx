'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationLink,
  PaginationEllipsis,
  PaginationNext
} from '@/components/ui/pagination';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { Post } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Loader2, FileEdit, PlusCircle } from 'lucide-react';

export default function DraftsPage() {
  const { toast } = useToast();
  const [drafts, setDrafts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [postToDelete, setPostToDelete] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 10;

  useEffect(() => {
    async function fetchDrafts() {
      try {
        const response = await fetch('/api/posts');
        if (!response.ok) throw new Error('Failed to fetch posts');
        const data = await response.json();
        setDrafts(data.filter((post: Post) => post.status === 'Draft'));
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not load drafts.',
        });
      } finally {
        setIsLoading(false);
      }
    }
    fetchDrafts();
  }, [toast]);

  const getImage = (id: string) => PlaceHolderImages.find(img => img.id === id);

  const handleDeletePost = async () => {
    if (!postToDelete) return;
    try {
      const response = await fetch(`/api/posts/${postToDelete}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete draft');
      setDrafts(currentDrafts => currentDrafts.filter(p => p.id !== postToDelete));
      toast({
        title: 'Draft Deleted',
        description: 'The draft has been successfully deleted.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not delete the draft.',
      });
    } finally {
      setPostToDelete(null);
    }
  };

  const postForDialog = postToDelete ? drafts.find(p => p.id === postToDelete) : null;

  const totalPages = Math.ceil(drafts.length / postsPerPage);
  const paginatedDrafts = drafts.slice(
    (currentPage - 1) * postsPerPage,
    currentPage * postsPerPage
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

  return (
    <>
      <Card className="w-full overflow-hidden">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <CardTitle>Drafts</CardTitle>
            <CardDescription>
              Manage your draft posts. Continue editing or publish when ready.
            </CardDescription>
          </div>
          <Button asChild>
            <Link href="/admin/posts/new">
              <PlusCircle className="mr-2 h-4 w-4" />
              New Draft
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table className="min-w-[500px]">
            <TableHeader>
              <TableRow>
                <TableHead className="hidden w-[100px] sm:table-cell">
                  <span className="sr-only">Image</span>
                </TableHead>
                <TableHead>Title</TableHead>
                <TableHead className="hidden md:table-cell">Category</TableHead>
                <TableHead className="hidden md:table-cell">Last Modified</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24">
                    <Loader2 className="animate-spin h-8 w-8 text-primary mx-auto" />
                  </TableCell>
                </TableRow>
              ) : paginatedDrafts.length > 0 ? paginatedDrafts.map((draft) => (
                <TableRow key={draft.id}>
                  <TableCell className="hidden sm:table-cell">
                    <Image
                      alt={draft.title}
                      className="aspect-square rounded-md object-cover"
                      height="64"
                      src={getImage(draft.imageUrl)?.url || ''}
                      width="64"
                      data-ai-hint={draft.imageHint}
                    />
                  </TableCell>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <FileEdit className="h-4 w-4 text-muted-foreground" />
                      <span>{draft.title}</span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{draft.category}</TableCell>
                  <TableCell className="hidden md:table-cell">
                    {draft.updatedAt ? format(new Date(draft.updatedAt), 'MMM dd, yyyy') : '-'}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                          <Link href={`/admin/posts/${draft.id}/edit`}>
                            <Edit className="mr-2 h-4 w-4" />
                            Continue Editing
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => setPostToDelete(draft.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24">
                    <div className="flex flex-col items-center gap-2">
                      <FileEdit className="h-8 w-8 text-muted-foreground" />
                      <p className="text-muted-foreground">No drafts found</p>
                      <Button asChild variant="outline" size="sm">
                        <Link href="/admin/posts/new">Create your first draft</Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-muted-foreground">
            {drafts.length > 0 && (
              <>Showing <strong>{(currentPage - 1) * postsPerPage + 1}-{Math.min(currentPage * postsPerPage, drafts.length)}</strong> of <strong>{drafts.length}</strong> drafts</>
            )}
          </div>
          <div className="overflow-x-auto max-w-full">
            {renderPagination()}
          </div>
        </CardFooter>
      </Card>

      <AlertDialog open={!!postToDelete} onOpenChange={(open) => !open && setPostToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this draft?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The draft "{postForDialog?.title}" will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePost} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
