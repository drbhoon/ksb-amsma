import { redirect } from 'next/navigation';
import { getCurrentPortalUser, safePortalReturnPath, portalHome } from '@/lib/portal-auth';
import { PortalLoginScreen } from '@/components/portal/PortalLoginScreen';
import { getReviewLoginIdentity } from '@/lib/portal-login';

export const metadata = { title: 'Admin Login' };

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const query = await searchParams;
  const user = await getCurrentPortalUser();
  if (user) redirect(portalHome(user));
  const nextPath = safePortalReturnPath(query.next || '/portal/admin');
  const assignedReview = await getReviewLoginIdentity(nextPath, 'ADMIN');
  return <PortalLoginScreen portalType="ADMIN" nextPath={nextPath} assignedReview={assignedReview} />;
}
