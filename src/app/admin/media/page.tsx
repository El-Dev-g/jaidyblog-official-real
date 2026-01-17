

'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { PlusCircle, Trash2, UploadCloud, X, ImageIcon, Video, Music, MoreHorizontal, Play, Download as DownloadIcon, Loader2 } from 'lucide-react';
import { useDropzone } from 'react-dropzone';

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
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { MediaAsset, MediaType } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationLink, PaginationEllipsis, PaginationNext } from '@/components/ui/pagination';


const getFileType = (file: File): MediaType => {
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.startsWith('audio/')) return 'audio';
  return 'image'; // default
};

const TypeIcon = ({ type, className }: { type: MediaType; className?: string }) => {
  const Icon = type === 'video' ? Video : type === 'audio' ? Music : ImageIcon;
  return <Icon className={cn('h-5 w-5', className)} />;
};

export default function MediaPage() {
  const { toast } = useToast();
  const [mediaItems, setMediaItems] = useState<MediaAsset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [files, setFiles] = useState<(File & { preview: string })[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    async function fetchMedia() {
        try {
            const response = await fetch('/api/media');
            if (!response.ok) throw new Error('Failed to fetch media');
            const data = await response.json();
            setMediaItems(data);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not load media library.' });
        } finally {
            setIsLoading(false);
        }
    }
    fetchMedia();
  }, [toast]);

  const totalPages = Math.ceil(mediaItems.length / itemsPerPage);
  const paginatedMediaItems = mediaItems.slice(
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


  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/*': [], 'video/*': [], 'audio/*': [] },
    onDrop: (acceptedFiles: File[]) => {
      setFiles(acceptedFiles.map(file => Object.assign(file, {
        preview: URL.createObjectURL(file)
      })));
    },
  });

  const handleDelete = async () => {
    if (!itemToDelete) return;
    try {
        const item = mediaItems.find(i => i.id === itemToDelete);
        if (item && item.id.startsWith('new-media-')) {
            URL.revokeObjectURL(item.url);
        }
        await fetch(`/api/media/${itemToDelete}`, { method: 'DELETE' });
        setMediaItems(items => items.filter(item => item.id !== itemToDelete));
        setItemToDelete(null);
        toast({ title: 'Media Deleted', description: 'The asset has been removed.' });
    } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not delete media asset.' });
    }
  };

  const handleUpload = async () => {
    if (files.length === 0) return;
    try {
        const uploadPromises = files.map(file => {
            const formData = new FormData();
            formData.append('file', file);
            return fetch('/api/media', { method: 'POST', body: formData });
        });
        const responses = await Promise.all(uploadPromises);
        const newMediaItems = await Promise.all(responses.map(res => res.json()));

        setMediaItems(prev => [...newMediaItems, ...prev]);
        setIsUploadDialogOpen(false);
        setFiles([]);
        toast({ title: `${files.length} file(s) uploaded successfully!` });
    } catch (error) {
        toast({ variant: 'destructive', title: 'Upload Failed', description: 'Could not upload media.' });
    }
  };
  
  const removeFile = (fileName: string) => {
    const file = files.find(f => f.name === fileName);
    if (file) { URL.revokeObjectURL(file.preview); }
    setFiles(files.filter(file => file.name !== fileName));
  };
  
  const handleAction = (action: 'play' | 'download', itemName: string) => {
    const message = action === 'play' ? `Playing "${itemName}"` : `Downloading "${itemName}"`;
    toast({ title: 'Action Triggered (Demo)', description: message });
  };


  const itemForDialog = itemToDelete ? mediaItems.find(item => item.id === itemToDelete) : null;

  return (
    <>
      <div className="space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Media Library</CardTitle>
              <CardDescription>Manage your images, videos, and audio assets.</CardDescription>
            </div>
            <Button onClick={() => setIsUploadDialogOpen(true)}>
              <PlusCircle />
              Upload Media
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
                <div className="flex flex-col items-center justify-center text-center p-12 min-h-[400px]">
                    <Loader2 className="animate-spin h-12 w-12 text-primary" />
                </div>
            ) : mediaItems.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {paginatedMediaItems.map((item) => (
                      <Card key={item.id} className="group overflow-hidden relative">

                    <div className="aspect-square relative bg-muted flex items-center justify-center">
                      {item.type === 'image' && (
                        <Image src={item.url} alt={item.description} fill className="object-cover transition-transform group-hover:scale-105" sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw" data-ai-hint={item.hint} />
                      )}
                      {item.type === 'video' && (<video src={item.url} controls className="w-full h-full object-cover" />)}
                      {item.type === 'audio' && (<div className="flex flex-col items-center gap-2"><Music className="w-16 h-16 text-muted-foreground" /><audio src={item.url} controls className="w-full max-w-[200px]" /></div>)}
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                       <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="secondary" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /><span className="sr-only">More actions</span></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          {['video', 'audio'].includes(item.type) && (<DropdownMenuItem onClick={() => handleAction('play', item.description)}><Play className="mr-2 h-4 w-4" />Play</DropdownMenuItem>)}
                          <DropdownMenuItem onClick={() => handleAction('download', item.description)}><DownloadIcon className="mr-2 h-4 w-4" />Download</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setItemToDelete(item.id)}><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <CardFooter className="p-2 bg-card/80 backdrop-blur-sm absolute bottom-0 w-full flex items-center justify-between">
                      <p className="text-xs text-card-foreground truncate">{item.description}</p>
                      <TypeIcon type={item.type} className="text-card-foreground flex-shrink-0" />
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
                <div className="flex flex-col items-center justify-center text-center border-2 border-dashed border-muted rounded-lg p-12 min-h-[400px]">
                  <ImageIcon className="text-muted-foreground size-16 mb-4"/>
                  <h3 className="text-xl font-semibold">No Media Found</h3>
                  <p className="text-muted-foreground">Start by uploading your first media asset.</p>
              </div>
            )}
          </CardContent>
           <CardFooter className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
                Showing <strong>{(currentPage - 1) * itemsPerPage + 1}-{(currentPage - 1) * itemsPerPage + paginatedMediaItems.length}</strong> of <strong>{mediaItems.length}</strong> assets
            </div>
            {renderPagination()}
            </CardFooter>
        </Card>
      </div>

      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Upload Media</DialogTitle><DialogDescription>Drag and drop files here or click to select files.</DialogDescription></DialogHeader>
          <div {...getRootProps()} className={`mt-4 flex justify-center rounded-lg border-2 border-dashed border-muted-foreground px-6 py-10 transition-colors ${isDragActive ? 'bg-accent' : ''}`}>
            <input {...getInputProps()} />
            <div className="text-center"><UploadCloud className="mx-auto h-12 w-12 text-muted-foreground" /><p className="mt-4 text-sm text-muted-foreground">{isDragActive ? 'Drop the files here...' : 'Drag & drop files here, or click to select files'}</p><p className="text-xs text-muted-foreground/80">Images, Video, and Audio up to 50MB</p></div>
          </div>
          {files.length > 0 && (<div className="mt-4 space-y-2"><h4 className="font-medium">Selected files:</h4><ul className="space-y-1">{files.map(file => (<li key={file.name} className="flex items-center justify-between text-sm bg-muted/50 p-2 rounded-md"><span className="truncate">{file.name}</span><Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeFile(file.name)}><X className="h-4 w-4"/></Button></li>))}</ul></div>)}
          <DialogFooter><Button variant="outline" onClick={() => { setIsUploadDialogOpen(false); setFiles([])}}>Cancel</Button><Button onClick={handleUpload} disabled={files.length === 0}>Upload {files.length > 0 ? `${files.length} File(s)` : ''}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={!!itemToDelete} onOpenChange={(open) => !open && setItemToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This action cannot be undone. This will permanently delete the media file "{itemForDialog?.description}".</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDelete} variant="destructive">Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
