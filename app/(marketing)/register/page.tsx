import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { VisitorRegisterForm } from '@/components/portal/VisitorRegisterForm';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Register',
  description: 'Register with the Aggregate and M-Sand Manufacturers Association.',
};

export default async function RegisterPage() {
  const user = await getCurrentPortalUser();
  if (user) redirect(user.role === 'VISITOR' ? '/account' : '/portal/login');

  return (
    <div className="membership-surface min-h-[70vh] py-14 md:py-20">
      <div className="container-x max-w-lg">
        <p className="membership-kicker !text-[#96501f]">Register</p>
        <h1 className="mt-2 text-3xl font-bold">Create your sign-in</h1>
        <p className="mb-8 mt-3 text-stone-600">
          Registering tells the Association who you are. It is not an application for
          membership — that is decided by the Managing Committee, and you can{' '}
          <Link href="/membership" className="font-semibold text-[#96501f] hover:underline">apply separately</Link>.
        </p>
        <div className="membership-card p-6 sm:p-8">
          <VisitorRegisterForm />
        </div>
        <p className="mt-6 text-sm text-stone-600">
          Already registered, or an approved member?{' '}
          <Link href="/forum/login" className="font-semibold text-[#96501f] hover:underline">Sign in here</Link>.
        </p>
      </div>
    </div>
  );
}
