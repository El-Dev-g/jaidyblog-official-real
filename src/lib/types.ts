

import type { ReactNode } from "react";

export type Role = {
  id: string;
  name: "Admin" | "Editor" | "Author" | "Contributor";
};

// This type represents the raw data structure from Supabase
export type UserData = {
  id: string;
  name: string;
  avatar: string;
  email: string;
  user_roles: {
    roles: Role | null;
  }[];
};


export type User = {
  id: string;
  name: string;
  avatar: string;
  avatar_url?: string;
  email: string;
  roles: Role[];
};

export type MediaType = 'image' | 'video' | 'audio';

export type MediaAsset = {
  id: string;
  description: string;
  url: string;
  type: MediaType;
  hint: string;
};

export type Post = {
  id: string;
  title: string;
  slug: string;
  content: string;
  author: User;
  category: string;
  status: "Published" | "Draft" | "Scheduled";
  publishedAt: Date;
  imageUrl: string;
  imageHint: string;
  tags: string[];
  comments: number;
  likes: number;
  featured?: boolean;
  premium?: boolean;
  featuredImage?: {
    url?: string;
    alt?: string;
  },
  seo: {
    title: string;
    metaDescription: string;
  };
};

export type StatCard = {
  title: string;
  value: string;
  change: string;
  changeType: "increase" | "decrease" | "neutral";
  icon: ReactNode;
};

export interface AffiliateLink {
  id: string;
  name: string;
  url: string;
  clicks: number;
  earnings: number;
  image_url?: string;
  description?: string;
  price?: string;
}

export type BackupStatus = 'Completed' | 'In Progress' | 'Failed';

export interface Backup {
  id: string;
  createdAt: Date;
  status: BackupStatus;
  size: string;
  files: number;
}

export type CommentStatus = 'Approved' | 'Pending' | 'Spam' | 'Rejected';

export interface Comment {
  id: number;
  author: string;
  avatar: string;
  text: string;
  post: string;
  status: CommentStatus;
}

export type InquiryStatus = 'New' | 'Contacted' | 'Negotiating' | 'Closed' | 'Rejected';

export interface Inquiry {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  website: string;
  status: InquiryStatus;
}

export interface Subscriber {
  email: string;
  subscribedAt: Date;
}

export interface Subscription {
  id: string;
  email: string;
  plan: 'Premium Monthly' | 'Premium Yearly';
  status: 'Active' | 'Cancelled' | 'Past Due';
  renewalDate: Date;
}

export interface Affiliate {
    id: string;
    name: string;
    email: string;
    website: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    referral_code: string;
    created_at: Date;
}

export interface Referral {
    id: string;
    affiliate_id: string;
    ip_address: string;
    created_at: Date;
    converted: boolean;
    converted_at: Date | null;
    user_id: string | null;
}

export interface Payout {
  id: string;
  affiliate_id: string;
  amount: number;
  status: 'Pending' | 'Paid' | 'Rejected';
  requested_at: Date;
  paid_at: Date | null;
  affiliate: Affiliate;
}
