'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const result = await Promise.race([
        supabase.auth.signInWithPassword({ email, password }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Login request timed out. Check your internet connection and try again.')), 15000)
        ),
      ]);
      if (result.error) throw result.error;
      router.replace('/admin');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Login failed. Check your email and password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080b09] px-5 py-10 text-white">
      <form onSubmit={handleLogin} className="w-full max-w-md space-y-5 rounded-2xl border border-white/10 bg-[#101713] p-8">
        <div>
          <p className="text-sm font-bold text-lime-400">HASSNAIN ASAD</p>
          <h1 className="mt-2 text-3xl font-bold">Admin Login</h1>
          <p className="mt-2 text-sm text-gray-400">Sign in to manage your portfolio projects.</p>
        </div>
        <label className="block space-y-2 text-sm text-gray-300">Email
          <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-white/10 bg-black/30 p-3 text-white" placeholder="Admin email" />
        </label>
        <label className="block space-y-2 text-sm text-gray-300">Password
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg border border-white/10 bg-black/30 p-3 text-white" placeholder="Password" />
        </label>
        <button type="submit" disabled={loading} className="w-full rounded-lg bg-lime-400 px-5 py-3 font-bold text-black disabled:opacity-60">{loading ? 'Signing in...' : 'Sign In'}</button>
        {message && <p role="alert" className="break-words text-sm text-red-400">{message}</p>}
        <a href="/" className="block text-center text-sm text-lime-400">← Back to website</a>
      </form>
    </main>
  );
}
