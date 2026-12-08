'use client';

import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import Modal from '@/components/Modal/Modal';
import { noteQueryOptions } from '@/lib/notes-query';
import css from '../../../notes/[id]/NoteDetails.module.css';

interface NotePreviewClientProps {
    id: string;
}

export default function NotePreviewClient({ id }: NotePreviewClientProps) {
    const router = useRouter();
    const closeModal = useCallback(() => router.back(), [router]);
    const { data: note, isLoading, isError } = useQuery({
        ...noteQueryOptions(id),
        refetchOnMount: false,
    });

    return (
        <Modal onClose={closeModal}>
            {isLoading ? (
                <p>Loading, please wait...</p>
            ) : isError || !note ? (
                <p>Something went wrong.</p>
            ) : (
                <main className={css.main}>
                    <div className={css.container}>
                        <div className={css.item}>
                            <div className={css.header}>
                                <h2>{note.title}</h2>
                            </div>
                            <p className={css.tag}>{note.tag}</p>
                            <p className={css.content}>{note.content}</p>
                            <p className={css.date}>
                                {new Date(note.createdAt).toLocaleDateString('en-US', {
                                    timeZone: 'UTC',
                                })}
                            </p>
                        </div>
                    </div>
                </main>
            )}
        </Modal>
    );
}
