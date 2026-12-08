import type { Metadata } from 'next';
import { RegisterForm } from '@/components/account/RegisterForm';

export const metadata: Metadata = {
  title: 'Daftar Akun — Ruma.',
  description:
    'Buat akun Ruma baru untuk menyimpan koleksi furnitur favorit, Moodboard 2D, dan buku alamat pengiriman Anda.',
};

interface RegisterPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const { next } = await searchParams;
  return <RegisterForm nextPath={next} />;
}
