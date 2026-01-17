'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Image from 'next/image';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, PlusCircle, Link as LinkIcon, Edit, Trash2, Loader2, ImageIcon, DollarSign } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationLink, PaginationEllipsis, PaginationNext } from '@/components/ui/pagination';
import type { AffiliateLink } from '@/lib/types';

const linkSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters.'),
  url: z.string().url('Please enter a valid URL.'),
  image_url: z.string().url('Please enter a valid image URL.').optional().or(z.literal('')),
  description: z.string().max(200, 'Description must be less than 200 characters.').optional(),
  price: z.string().optional(),
});
type LinkFormValues = z.infer<typeof linkSchema>;

function AffiliateLinkForm({
  link,
  onSubmit,
  onCancel,
}: {
  link?: AffiliateLink | null;
  onSubmit: (values: LinkFormValues) => void;
  onCancel: () => void;
}) {
  const form = useForm<LinkFormValues>({
    resolver: zodResolver(linkSchema),
    defaultValues: link 
      ? { 
          name: link.name, 
          url: link.url,
          image_url: link.image_url || '',
          description: link.description || '',
          price: link.price || '',
        } 
      : { name: '', url: '', image_url: '', description: '', price: '' },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Product Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Premium Wireless Headphones" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Affiliate URL</FormLabel>
              <FormControl>
                <Input placeholder="https://product.com/?ref=yourid" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="image_url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Product Image URL</FormLabel>
              <FormControl>
                <Input placeholder="https://example.com/product-image.jpg" {...field} />
              </FormControl>
              <FormDescription>Optional. Leave empty for a placeholder image.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Brief description of the product..." 
                  className="resize-none"
                  rows={3}
                  {...field} 
                />
              </FormControl>
              <FormDescription>Optional. Max 200 characters.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Price</FormLabel>
              <FormControl>
                <Input placeholder="$99.99" {...field} />
              </FormControl>
              <FormDescription>Optional. Include currency symbol.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
          <Button type="submit">{link ? 'Save Changes' : 'Add Product'}</Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

export default function AffiliatePage() {
  const { toast } = useToast();
  const [links, setLinks] = useState<AffiliateLink[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedLink, setSelectedLink] = useState<AffiliateLink | null>(null);
  const [isFormOpen, setFormOpen] = useState(false);
  const [isDeleteOpen, setDeleteOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    async function fetchLinks() {
      try {
        const response = await fetch('/api/affiliate-links');
        if (!response.ok) throw new Error('Failed to fetch links');
        const data = await response.json();
        setLinks(data);
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load affiliate links.' });
      } finally {
        setIsLoading(false);
      }
    }
    fetchLinks();
  }, [toast]);

  const totalPages = Math.ceil(links.length / itemsPerPage);
  const paginatedLinks = links.slice(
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
            <PaginationContent>
                <PaginationItem><PaginationPrevious onClick={() => handlePageChange(currentPage - 1)} isActive={currentPage > 1} /></PaginationItem>
                {startPage > 1 && (<><PaginationItem><PaginationLink onClick={() => handlePageChange(1)}>1</PaginationLink></PaginationItem>{startPage > 2 && <PaginationItem><PaginationEllipsis /></PaginationItem>}</>)}
                {pageNumbers.map(number => (<PaginationItem key={number}><PaginationLink isActive={number === currentPage} onClick={() => handlePageChange(number)}>{number}</PaginationLink></PaginationItem>))}
                {endPage < totalPages && (<><PaginationItem><PaginationEllipsis /></PaginationItem><PaginationItem><PaginationLink onClick={() => handlePageChange(totalPages)}>{totalPages}</PaginationLink></PaginationItem></>)}
                <PaginationItem><PaginationNext onClick={() => handlePageChange(currentPage + 1)} isActive={currentPage < totalPages} /></PaginationItem>
            </PaginationContent>
        </Pagination>
    );
  };
  
  const handleAdd = async (data: LinkFormValues) => {
    try {
      const response = await fetch('/api/affiliate-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to add link');
      const newLink = await response.json();
      setLinks(prev => [newLink, ...prev]);
      setFormOpen(false);
      toast({ title: 'Affiliate Product Added!' });
    } catch (error) {
       toast({ variant: 'destructive', title: 'Error', description: 'Could not add affiliate product.' });
    }
  };
  
  const handleEdit = async (data: LinkFormValues) => {
    if (!selectedLink) return;
    try {
      const response = await fetch(`/api/affiliate-links/${selectedLink.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update link');
      const updatedLink = await response.json();
      setLinks(prev => prev.map(link => (link.id === selectedLink.id ? updatedLink : link)));
      setFormOpen(false);
      setSelectedLink(null);
      toast({ title: 'Affiliate Product Updated!' });
    } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not update affiliate product.' });
    }
  };
  
  const handleDelete = async () => {
    if (!selectedLink) return;
    try {
        await fetch(`/api/affiliate-links/${selectedLink.id}`, { method: 'DELETE' });
        setLinks(prev => prev.filter(link => link.id !== selectedLink.id));
        setDeleteOpen(false);
        toast({ title: 'Affiliate Product Removed.', variant: 'destructive' });
        setSelectedLink(null);
    } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not remove affiliate product.' });
    }
  };
  
  const openForm = (link: AffiliateLink | null = null) => {
    setSelectedLink(link);
    setFormOpen(true);
  };
  
  const openDeleteDialog = (link: AffiliateLink) => {
    setSelectedLink(link);
    setDeleteOpen(true);
  };

  return (
    <>
      <Card className="w-full">
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Affiliate Products</CardTitle>
                <CardDescription>
                Manage your affiliate products and track their performance.
                </CardDescription>
            </div>
            <Button onClick={() => openForm()}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Product
            </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[60px]">Image</TableHead>
                <TableHead>Product Name</TableHead>
                <TableHead className="hidden md:table-cell">Price</TableHead>
                <TableHead className="text-right">Clicks</TableHead>
                <TableHead className="text-right">Earnings</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                 <TableRow><TableCell colSpan={6} className="text-center h-24"><Loader2 className="animate-spin h-8 w-8 text-primary mx-auto" /></TableCell></TableRow>
              ) : paginatedLinks.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center h-24 text-muted-foreground">No affiliate products yet. Add your first one!</TableCell></TableRow>
              ) : paginatedLinks.map((link) => (
                <TableRow key={link.id}>
                  <TableCell>
                    <div className="relative w-10 h-10 rounded-md overflow-hidden bg-muted">
                      {link.image_url ? (
                        <Image src={link.image_url} alt={link.name} fill className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon className="h-5 w-5 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">{link.name}</span>
                      {link.description && (
                        <span className="text-xs text-muted-foreground line-clamp-1">{link.description}</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {link.price ? (
                      <span className="font-semibold text-primary">{link.price}</span>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">{link.clicks.toLocaleString()}</TableCell>
                  <TableCell className="text-right font-semibold">${link.earnings.toLocaleString('en-US', {minimumFractionDigits: 2})}</TableCell>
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
                        <DropdownMenuItem onSelect={() => openForm(link)}>
                          <Edit className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => openDeleteDialog(link)} className="text-destructive focus:text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
             Showing <strong>{paginatedLinks.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}-{(currentPage - 1) * itemsPerPage + paginatedLinks.length}</strong> of <strong>{links.length}</strong> products
          </div>
          {renderPagination()}
        </CardFooter>
      </Card>
      
      <Dialog open={isFormOpen} onOpenChange={(isOpen) => { setFormOpen(isOpen); if (!isOpen) setSelectedLink(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedLink ? 'Edit Affiliate Product' : 'Add New Affiliate Product'}</DialogTitle>
          </DialogHeader>
          <AffiliateLinkForm
            link={selectedLink}
            onSubmit={selectedLink ? handleEdit : handleAdd}
            onCancel={() => { setFormOpen(false); setSelectedLink(null); }}
          />
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={isDeleteOpen} onOpenChange={(isOpen) => { setDeleteOpen(isOpen); if (!isOpen) setSelectedLink(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the affiliate product <span className="font-semibold">{selectedLink?.name}</span>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
