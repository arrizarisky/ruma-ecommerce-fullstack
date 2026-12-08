import type { Metadata } from 'next';
import { LoginForm } from '@/components/account/LoginForm';

export const metadata: Metadata = {
  title: 'Masuk Akun — Ruma.',
  description:
    'Masuk ke akun Ruma Anda untuk mengakses wishlist, Moodboard 2D, dan pelacakan pengiriman kargo furnitur.',
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string; redirect?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next, redirect } = await searchParams;
  return <LoginForm nextPath={next ?? redirect} />;
}
