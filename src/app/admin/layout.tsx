import type { ReactNode } from 'react';
import { SidebarProvider, Sidebar } from '@/components/ui/sidebar';
import { Nav } from '@/components/nav';
import { Header } from '@/components/header';
import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import type { User } from '@/lib/types';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  const { data: adminRole, error: roleError } = await supabase
    .from('user_roles')
    .select('role_id, roles(name)')
    .eq('user_id', user.id)
    .single();

  const isAdmin = adminRole?.roles && (adminRole.roles as any).name === 'Admin';

  if (roleError || !isAdmin) {
    await supabase.auth.signOut();
    redirect('/admin/login?error=not_admin');
  }
  
  const { data: profileData, error: profileError } = await supabase
    .from('users')
    .select('*, roles:user_roles!inner(roles(name))')
    .eq('id', user.id)
    .single();
    
  if (profileError || !profileData) {
      redirect('/admin/login?error=profile_not_found');
  }

  const profile: User = {
    ...profileData,
    roles: profileData.roles.map((r: any) => r.roles).filter(Boolean)
  }
  
return (
      <SidebarProvider>
        <div className="flex flex-1 overflow-hidden">
          <Sidebar>
            <Nav />
          </Sidebar>
          <div className="flex flex-col flex-1 min-w-0">
            <Header user={profile as User} />
              <main className="flex-grow p-4 lg:p-6 bg-background overflow-hidden">

              {children}
            </main>
          </div>
        </div>
      </SidebarProvider>
    );
}
