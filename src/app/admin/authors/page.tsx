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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, UserPlus, Loader2, Clock, Mail, Copy, CheckCircle } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { User, Role } from '@/lib/types';
import { AuthorForm } from '@/components/authors/author-form';
import { useToast } from '@/hooks/use-toast';
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationLink, PaginationEllipsis, PaginationNext } from '@/components/ui/pagination';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Invitation {
  id: string;
  email: string;
  name: string;
  status: 'pending' | 'accepted' | 'expired';
  expires_at: string;
  created_at: string;
  roles?: { name: string };
}

export default function AuthorsPage() {
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isInviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const itemsPerPage = 5;

  useEffect(() => {
    async function fetchData() {
      try {
        const [usersResponse, rolesResponse, invitationsResponse] = await Promise.all([
          fetch('/api/users'),
          fetch('/api/roles'),
          fetch('/api/invitations'),
        ]);
        if (!usersResponse.ok) throw new Error('Failed to fetch users');
        if (!rolesResponse.ok) throw new Error('Failed to fetch roles');
        
        const usersData = await usersResponse.json();
        const rolesData = await rolesResponse.json();
        const invitationsData = invitationsResponse.ok ? await invitationsResponse.json() : [];

        setUsers(usersData);
        setRoles(rolesData);
        setInvitations(invitationsData.filter((i: Invitation) => i.status === 'pending'));
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load data.' });
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [toast]);

  const totalPages = Math.ceil(users.length / itemsPerPage);
  const paginatedUsers = users.slice(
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

  const handleInvite = async (data: { name: string; email: string; role_id: string }) => {
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to invite author');
      }
      
      if (result.inviteUrl) {
        setInviteLink(result.inviteUrl);
      }
      
      setInvitations((prev) => [{
        id: result.id,
        email: data.email,
        name: data.name,
        status: 'pending',
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        created_at: new Date().toISOString(),
      }, ...prev]);
      
      setInviteDialogOpen(false);
      toast({ 
        title: 'Invitation Sent!', 
        description: result.inviteUrl 
          ? 'Copy the invite link to share with the user.' 
          : `An email has been sent to ${data.email}.` 
      });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: (error as Error).message });
    }
  };

  const handleEdit = async (data: { name: string; email: string; role_id: string }) => {
    if (!selectedUser) return;
    try {
      const response = await fetch(`/api/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update author');
      const updatedUser = await response.json();
      setUsers((prev) => prev.map((user) => (user.id === selectedUser.id ? updatedUser : user)));
      setEditDialogOpen(false);
      setSelectedUser(null);
      toast({ title: 'Author Updated', description: `${data.name}'s information has been updated.` });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not update author.' });
    }
  };
  
  const handleDelete = async () => {
    if (!selectedUser) return;
    const deletedUserName = selectedUser.name;
    try {
      const response = await fetch(`/api/users/${selectedUser.id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to remove author');
      setUsers((prev) => prev.filter((user) => user.id !== selectedUser.id));
      setDeleteDialogOpen(false);
      toast({ variant: 'destructive', title: 'Author Removed', description: `${deletedUserName} has been removed.` });
      setSelectedUser(null);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not remove author.' });
    }
  };

  const handleCancelInvite = async (invitationId: string) => {
    try {
      await fetch(`/api/invitations/${invitationId}`, { method: 'DELETE' });
      setInvitations((prev) => prev.filter((inv) => inv.id !== invitationId));
      toast({ title: 'Invitation Cancelled' });
    } catch {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not cancel invitation.' });
    }
  };

  const copyInviteLink = () => {
    if (inviteLink) {
      navigator.clipboard.writeText(inviteLink);
      toast({ title: 'Link Copied!', description: 'Invitation link copied to clipboard.' });
    }
  };

  const openEditDialog = (user: User) => {
    setSelectedUser(user);
    setEditDialogOpen(true);
  };
  
  const openDeleteDialog = (user: User) => {
    setSelectedUser(user);
    setDeleteDialogOpen(true);
  };

  return (
    <>
      <Card className="w-full">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Authors & Users</CardTitle>
            <CardDescription>
              Manage authors, user profiles, roles, and permissions.
            </CardDescription>
          </div>
          <Button onClick={() => { setInviteDialogOpen(true); setInviteLink(null); }}>
            <UserPlus className="mr-2 h-4 w-4" />
            Invite Author
          </Button>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="users">
            <TabsList className="mb-4">
              <TabsTrigger value="users">Active Users ({users.length})</TabsTrigger>
              <TabsTrigger value="pending">Pending Invitations ({invitations.length})</TabsTrigger>
            </TabsList>
            
            <TabsContent value="users">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Author</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={3} className="text-center h-24"><Loader2 className="animate-spin h-8 w-8 text-primary mx-auto" /></TableCell></TableRow>
                  ) : paginatedUsers.length === 0 ? (
                    <TableRow><TableCell colSpan={3} className="text-center h-24 text-muted-foreground">No users found</TableCell></TableRow>
                  ) : paginatedUsers.map((user) => {
                    const avatarImage = PlaceHolderImages.find((img) => img.id === user.avatar);
                    const userRoleName = user.roles && user.roles.length > 0 ? user.roles[0].name : 'N/A';
                    return (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="flex items-center gap-4">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={avatarImage?.url} alt={user.name} data-ai-hint={avatarImage?.hint} />
                              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">{user.name}</div>
                              <div className="text-sm text-muted-foreground">{user.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={userRoleName === 'Admin' ? 'default' : 'secondary'}>{userRoleName}</Badge>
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
                              <DropdownMenuItem onSelect={() => openEditDialog(user)}>
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem onSelect={() => openDeleteDialog(user)} className="text-destructive focus:text-destructive">
                                Remove
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TabsContent>
            
            <TabsContent value="pending">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invited User</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Expires</TableHead>
                    <TableHead>
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={4} className="text-center h-24"><Loader2 className="animate-spin h-8 w-8 text-primary mx-auto" /></TableCell></TableRow>
                  ) : invitations.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="text-center h-24 text-muted-foreground">No pending invitations</TableCell></TableRow>
                  ) : invitations.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell>
                        <div className="flex items-center gap-4">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-primary/10">
                              <Mail className="h-5 w-5 text-primary" />
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{inv.name}</div>
                            <div className="text-sm text-muted-foreground">{inv.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="gap-1">
                          <Clock className="h-3 w-3" />
                          Pending
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(inv.expires_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleCancelInvite(inv.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          Cancel
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
        <CardFooter className="flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
            Showing <strong>{paginatedUsers.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}-{(currentPage - 1) * itemsPerPage + paginatedUsers.length}</strong> of <strong>{users.length}</strong> users
          </div>
          {renderPagination()}
        </CardFooter>
      </Card>

      <Dialog open={isInviteDialogOpen} onOpenChange={(open) => { setInviteDialogOpen(open); if (!open) setInviteLink(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite New Author</DialogTitle>
            <DialogDescription>
              Enter the details of the new author. They will receive an email to set up their account.
            </DialogDescription>
          </DialogHeader>
          {inviteLink ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 p-4 rounded-lg bg-primary/10 border border-primary/20">
                <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                <p className="text-sm">Invitation created! Share this link with the user:</p>
              </div>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={inviteLink} 
                  readOnly 
                  className="flex-1 px-3 py-2 text-sm border rounded-md bg-muted"
                />
                <Button onClick={copyInviteLink} size="sm">
                  <Copy className="h-4 w-4 mr-2" />
                  Copy
                </Button>
              </div>
              <Button onClick={() => { setInviteDialogOpen(false); setInviteLink(null); }} className="w-full">
                Done
              </Button>
            </div>
          ) : (
            <AuthorForm
              roles={roles}
              onSubmit={handleInvite}
              onCancel={() => setInviteDialogOpen(false)}
              submitButtonText="Send Invitation"
            />
          )}
        </DialogContent>
      </Dialog>
      
      <Dialog open={isEditDialogOpen} onOpenChange={(isOpen) => { setEditDialogOpen(isOpen); if (!isOpen) setSelectedUser(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Author</DialogTitle>
            <DialogDescription>Update the author's details below.</DialogDescription>
          </DialogHeader>
          <AuthorForm
            user={selectedUser}
            roles={roles}
            onSubmit={handleEdit}
            onCancel={() => { setEditDialogOpen(false); setSelectedUser(null); }}
            submitButtonText="Save Changes"
          />
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={(isOpen) => { setDeleteDialogOpen(isOpen); if (!isOpen) setSelectedUser(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently remove <span className="font-semibold">{selectedUser?.name}</span> as an author.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
