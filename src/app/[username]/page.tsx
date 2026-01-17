'use client';

import Image from 'next/image';
import { AppLogo } from '@/components/app-logo';
import { cn } from '@/lib/utils';
import { ArrowUpRight, Loader2, Smile, Twitter, Linkedin, Youtube, Instagram, Github, Link as LinkIcon, ExternalLink } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { notFound, useParams } from 'next/navigation';
import type { LinkInBioData } from '@/contexts/link-in-bio-context';

type PageData = Omit<LinkInBioData, 'domain'>;

const iconMap: Record<string, { component: React.ReactNode; color: string }> = {
    Link: { component: <LinkIcon />, color: 'text-white' },
    Twitter: { component: <Twitter />, color: 'text-sky-400' },
    Linkedin: { component: <Linkedin />, color: 'text-blue-500' },
    Youtube: { component: <Youtube />, color: 'text-red-500' },
    Instagram: { component: <Instagram />, color: 'text-pink-500' },
    Github: { component: <Github />, color: 'text-gray-300' },
    Smile: { component: <Smile />, color: 'text-yellow-400' },
};

const getIcon = (iconName?: string) => {
    if (iconName && iconMap[iconName]) {
        const { component, color } = iconMap[iconName];
        return React.cloneElement(component as React.ReactElement, { className: `h-5 w-5 mr-3 ${color}` });
    }
    return null;
}

const linkClasses = "group relative flex w-full items-center justify-between rounded-2xl p-4 text-left font-medium transition-all duration-300 hover:scale-[1.02] hover:shadow-xl bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/20 overflow-hidden";

export default function LinksPage() {
  const params = useParams();
  const username = params.username as string;
  const [data, setData] = useState<PageData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!username) return;

    async function fetchData() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/user/${username}`);
        if (!response.ok) {
          throw new Error('User not found');
        }
        const jsonData: PageData = await response.json();
        setData(jsonData);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, [username]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#0f172a]">
        <Loader2 className="h-12 w-12 animate-spin text-purple-500" />
      </div>
    );
  }

  if (error || !data) {
    notFound();
  }

  const featuredLink = data.layout === 'featured' && data.links.length > 0 ? data.links[0] : null;
  const otherLinks = data.layout === 'featured' ? data.links.slice(1) : data.links;

  return (
    <div className="min-h-screen w-full font-sans transition-colors bg-[#0f172a] text-white selection:bg-purple-500/30 overflow-x-hidden">
      {/* Background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[60%] h-[60%] rounded-full bg-purple-600/10 blur-[120px]" />
        <div className="absolute top-[20%] -right-[10%] w-[55%] h-[55%] rounded-full bg-blue-600/10 blur-[120px]" />
        <div className="absolute -bottom-[10%] left-[20%] w-[65%] h-[65%] rounded-full bg-pink-600/5 blur-[120px]" />
      </div>

      <div className="relative container mx-auto flex min-h-screen flex-col items-center p-6 pt-20 md:p-12">
        <div className="w-full max-w-xl">
          <div className="flex flex-col items-center text-center mb-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <div className="relative mb-6 h-32 w-32 group">
              <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-purple-600 to-pink-600 opacity-75 blur-md group-hover:opacity-100 transition duration-500" />
              {data.avatarUrl ? (
                <div className="relative h-full w-full rounded-full overflow-hidden border-2 border-white/10 bg-slate-900">
                  <Image
                    src={typeof data.avatarUrl === 'string' ? data.avatarUrl : '/placeholder-avatar.png'}
                    alt={data.name}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              ) : (
                <div className="relative h-full w-full rounded-full bg-slate-800 flex items-center justify-center border-2 border-white/10 text-4xl font-bold">
                  {data.name.charAt(0)}
                </div>
              )}
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-white/70">
              {data.name}
            </h1>
            <p className="mt-4 text-lg text-slate-400 max-w-sm mx-auto leading-relaxed">
                {data.description}
            </p>
          </div>

          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
            {featuredLink && (
              <a
                href={featuredLink.url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(linkClasses, "bg-gradient-to-r from-purple-600/20 to-pink-600/20 border-purple-500/30 hover:border-purple-500/50 py-8 px-6")}
              >
                <div className="flex items-center">
                  <div className="p-3 rounded-xl bg-purple-500/20 mr-4">
                    {getIcon(featuredLink.icon)}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">{featuredLink.title}</h2>
                    <p className="text-sm text-purple-200/60">Featured Link</p>
                  </div>
                </div>
                <ArrowUpRight className="h-6 w-6 text-purple-400" />
              </a>
            )}

            <div className={cn(
              "space-y-4",
              data.layout === 'grid' && 'grid grid-cols-2 gap-4 space-y-0'
            )}>
              {otherLinks.map((link, idx) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                      linkClasses,
                      data.layout === 'grid' && 'aspect-square flex-col justify-center text-center items-center gap-3',
                      "animate-in fade-in slide-in-from-bottom-2"
                  )}
                  style={{ animationDelay: `${(idx + 1) * 100 + 300}ms`, animationFillMode: 'both' }}
                >
                  <div className="flex items-center">
                    {getIcon(link.icon)}
                    <span className="font-semibold">{link.title}</span>
                  </div>
                  <ExternalLink className={cn("h-4 w-4 text-slate-500 group-hover:text-white transition-colors", data.layout === 'grid' && 'hidden')} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <footer className="mt-auto pt-20 pb-8 animate-in fade-in duration-1000 delay-700">
          <a
            href="/"
            className="group flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
          >
            <AppLogo className="h-4 w-4 opacity-60 group-hover:opacity-100" />
            <span className="text-xs font-medium text-slate-500 group-hover:text-slate-300">Created with Jaidyblog</span>
          </a>
        </footer>
      </div>
    </div>
  );
}
