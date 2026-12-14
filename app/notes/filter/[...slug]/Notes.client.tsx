'use client';
import type { NoteTag } from '@/types/note';
import css from './NotesPage.module.css';
import { useState } from 'react';
import Link from 'next/link';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useDebouncedCallback } from 'use-debounce';

import { fetchNotes } from '@/lib/api';
import NoteList from '@/components/NoteList/NoteList';
import Pagination from '@/components/Pagination/Pagination';
import SearchBox from '@/components/SearchBox/SearchBox';

const PER_PAGE = 12;

interface NotesClientProps {
  tag: string;
}

export default function NotesClient({ tag }: NotesClientProps) {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const debouncedSearch = useDebouncedCallback((value: string) => {
    setSearchQuery(value.trim());
    setPage(1);
  }, 500);

  function handleSearchChange(value: string) {
    setSearchInput(value);
    debouncedSearch(value);
  }

  const { data, isPending, isError, isFetching } = useQuery({
    queryKey: ['notes', page, PER_PAGE, searchQuery, tag],
    queryFn: () =>
      fetchNotes({
        page,
        perPage: PER_PAGE,
        search: searchQuery || undefined,
        tag: tag === 'all' ? undefined : (tag as NoteTag),
      }),
    placeholderData: keepPreviousData,
  });

  const notes = data?.notes ?? [];
  const totalPages = data?.totalPages ?? 0;

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox value={searchInput} onChange={handleSearchChange} />

        {totalPages > 1 && (
          <Pagination totalPages={totalPages} currentPage={page} onPageChange={setPage} />
        )}

        <Link href="/notes/action/create" className={css.button}>
          Create note +
        </Link>
      </header>

      {isPending && <p>Loading notes...</p>}
      {isError && <p>Could not load notes.</p>}
      {isFetching && !isPending && <p>Updating notes...</p>}

      {notes.length > 0 && <NoteList notes={notes} />}

      {!isPending && !isError && notes.length === 0 && <p>No notes found.</p>}
    </div>
  );
}
