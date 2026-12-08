import { Metadata } from 'next';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import NotesClient from './Notes.client';
import { NOTES_PER_PAGE, notesQueryOptions } from '@/lib/notes-query';

const INITIAL_NOTES_QUERY = {
    page: 1,
    perPage: NOTES_PER_PAGE,
    search: '',
};

interface NotesPageProps {
    params: Promise<{ slug: string[] }>;
}

export async function generateMetadata({ params }: NotesPageProps): Promise<Metadata> {
    const { slug } = await params;
    const tag = slug[0] || 'all';
    const title = `Notes tagged "${tag}" | NoteHub`;
    const description = `Browse notes filtered by ${tag}.`;

    return {
        title,
        description,
        openGraph: {
            title,
            description,
            url: `https://notehub-api.goit.study/notes/filter/${encodeURIComponent(tag)}`,
            images: [
                {
                    url: 'https://ac.goit.global/fullstack/react/notehub-og-meta.jpg',
                    width: 1200,
                    height: 630,
                    alt: `NoteHub notes filtered by ${tag}`,
                },
            ],
        },
    }
}

export default async function NotesPage({ params }: NotesPageProps) {
    const { slug } = await params;
    const tag = slug[0] || 'all';
    const queryClient = new QueryClient();

    await queryClient.prefetchQuery(notesQueryOptions({
        ...INITIAL_NOTES_QUERY,
        tag,
    }));

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <NotesClient tag={tag} />
        </HydrationBoundary>
    );
}
