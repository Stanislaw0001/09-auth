'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import NoteList from '@/components/NoteList/NoteList';
import Pagination from '@/components/Pagination/Pagination';
import SearchBox from '@/components/SearchBox/SearchBox';
import { NOTES_PER_PAGE, notesQueryOptions } from '@/lib/notes-query';
import css from './NotesPage.module.css';

interface NotesProps {
    tag: string;
}

export default function NotesClient({ tag }: NotesProps) {
    const [searchInput, setSearchInput] = useState('');
    const [search, setSearch] = useState('');
    const [pagination, setPagination] = useState({ tag, page: 1 });
    const page = pagination.tag === tag ? pagination.page : 1;
    const setPage = useCallback(
        (nextPage: number) => setPagination({ tag, page: nextPage }),
        [tag]
    );

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            setSearch(searchInput.trim());
            setPage(1);
        }, 400);

        return () => window.clearTimeout(timeoutId);
    }, [searchInput, setPage]);

    const { data, isPending, isError, error } = useQuery({
        ...notesQueryOptions({ page, perPage: NOTES_PER_PAGE, search, tag }),
    });

    return (
        <main className={css.main}>
            <header className={css.toolbar}>
                <SearchBox value={searchInput} onChange={setSearchInput} />
                {data && data.totalPages > 1 && (
                    <Pagination
                        totalPages={data.totalPages}
                        page={page}
                        setPage={setPage}
                    />
                )}
                <Link
                    className={css.createButton}
                    href="/notes/action/create"
                >
                    Create note +
                </Link>
            </header>

            {isPending && <p>Завантаження...</p>}
            {isError && <p role="alert">Помилка: {error.message}</p>}
            {data && data.notes.length > 0 && (
                <div className={css.container}>
                    <NoteList notes={data.notes} />
                </div>
            )}
        </main>
    );
}

