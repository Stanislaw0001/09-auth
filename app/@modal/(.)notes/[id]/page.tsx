import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { noteQueryOptions } from '@/lib/notes-query';
import NotePreviewClient from './NotePreview.client';

type Props = {
    params: Promise<{ id: string }>;
};

export default async function NotePreview({ params }: Props) {
    const { id } = await params;
    const queryClient = new QueryClient();

    await queryClient.prefetchQuery(noteQueryOptions(id));

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <NotePreviewClient id={id} />
        </HydrationBoundary>
    );
}