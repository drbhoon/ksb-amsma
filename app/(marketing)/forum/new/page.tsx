import { notFound, redirect } from 'next/navigation';
import { getForumView, parseForumSpace } from '@/lib/forum';
import { ForumShell } from '@/components/forum/ForumShell';
import { NewTopicForm } from '@/components/forum/ForumForms';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'New Discussion', robots: { index: false, follow: false } };

export default async function NewForumTopicPage({ searchParams }: { searchParams: Promise<{ space?: string }> }) {
  const slug = (await searchParams).space || 'public';
  const space = parseForumSpace(slug);
  if (!space) notFound();
  const view = await getForumView();
  if (!view.user) redirect(`/forum/login?next=/forum/new%3Fspace%3D${slug}`);
  if (!view.spaces.includes(space)) notFound();

  const eyebrow = space === 'COMMITTEE' ? 'Committee area' : space === 'PUBLIC' ? 'Open discussion' : 'Member area';

  return (
    <ForumShell
      title="Start a discussion"
      eyebrow={eyebrow}
      userName={view.user.name}
      spaces={view.spaces}
      postingSuspended={view.user.forumPostingSuspended}
      held={false}
    >
      {view.postableSpaces.includes(space) && (
        <div className="max-w-3xl">
          <NewTopicForm space={slug as 'public' | 'members' | 'committee'} isPublic={space === 'PUBLIC'} held={view.held} />
        </div>
      )}
    </ForumShell>
  );
}
