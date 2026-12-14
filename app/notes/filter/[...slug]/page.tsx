import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { notFound } from 'next/navigation';
import { fetchNotes } from '@/lib/api';
import type { NoteTag } from '@/types/note';
import NotesClient from './Notes.client';

const PER_PAGE = 12;

const tags: NoteTag[] = ['Todo', 'Work', 'Personal', 'Meeting', 'Shopping'];

type FilterPageProps = {
  params: Promise<{ slug: string[] }>;
};

export default async function NotesPage({ params }: FilterPageProps) {
  const { slug } = await params;
  const slugValue = slug[0];

  if (!slugValue || (slugValue !== 'all' && !tags.includes(slugValue as NoteTag))) {
    notFound();
  }

  const tag = slugValue === 'all' ? undefined : (slugValue as NoteTag);
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ['notes', 1, PER_PAGE, '', tag],
    queryFn: () => fetchNotes({ page: 1, perPage: PER_PAGE, tag }),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NotesClient tag={tag} />
    </HydrationBoundary>
  );
}
