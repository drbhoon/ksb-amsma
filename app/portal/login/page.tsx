import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Header } from '@/components/marketing/Header';
import { Footer } from '@/components/marketing/Footer';
import { getCurrentPortalUser } from '@/lib/portal-auth';

export const metadata = { title: 'Portal Login' };

export default async function PortalLoginPage() {
  const user = await getCurrentPortalUser();
  if (user) redirect(user.isTest ? '/portal/test' : user.role === 'ADMIN' ? '/portal/admin' : user.role === 'MEMBER' ? '/forum' : '/portal');
  return (
    <><Header /><main className="membership-surface min-h-[70vh] py-14 md:py-20">
      <div className="container-x max-w-3xl">
        <p className="membership-kicker !text-[#96501f]">Secure access</p>
        <h1 className="mt-2 text-3xl font-bold">Choose your portal</h1>
        <p className="mt-3 mb-8 text-stone-600">Select the portal that matches your AMSMA role. Each one signs you in with a six-digit code sent to your registered email; no password is needed.</p>
        <div className="grid gap-5 sm:grid-cols-3">
          <Link href="/portal/committee/login" className="membership-card p-6 transition hover:border-[#c9ad84] hover:bg-[#f8f2e7]">
            <h2 className="text-xl font-bold text-[#273d33]">Committee Login</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">For Managing Committee application reviews and votes.</p>
          </Link>
          <Link href="/portal/admin/login" className="membership-card p-6 transition hover:border-[#c9ad84] hover:bg-[#f8f2e7]">
            <h2 className="text-xl font-bold text-[#273d33]">Admin Login</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">For Secretariat administration and final confirmation.</p>
          </Link>
          {/* A member had no door here at all: their sign-in is /forum/login,
              which nothing on the site linked to. */}
          <Link href="/forum/login" className="membership-card p-6 transition hover:border-[#c9ad84] hover:bg-[#f8f2e7]">
            <h2 className="text-xl font-bold text-[#273d33]">Member Login</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">For approved AMSMA members and registered visitors.</p>
          </Link>
        </div>
        <p className="mt-8 text-sm text-stone-600">
          Not registered with AMSMA yet?{' '}
          <Link href="/register" className="font-semibold text-[#96501f] hover:underline">Register here</Link>
          {' '}— give your name and trade, confirm your email with a code, and you are signed in for a month.
        </p>
      </div>
    </main><Footer /></>
  );
}
