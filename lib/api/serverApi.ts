import 'server-only';
import type { AxiosResponse } from 'axios';
import { cookies } from 'next/headers';
import { api } from '@/lib/api/api';
import type { Note } from '@/types/note';
import type { User } from '@/types/user';
import type { FetchNotesParams, FetchNotesResponse } from './clientApi';

async function getCookieHeaders(cookieHeader?: string) {
    return {
        Cookie: cookieHeader ?? (await cookies()).toString(),
    };
}

export async function fetchNotes({
    page,
    perPage,
    search,
    tag,
}: FetchNotesParams): Promise<FetchNotesResponse> {
    const { data } = await api.get<FetchNotesResponse>('/notes', {
        params: {
            page,
            perPage,
            ...(search ? { search } : {}),
            ...(tag && tag.toLowerCase() !== 'all' ? { tag } : {}),
        },
        headers: await getCookieHeaders(),
    });

    return data;
}

export async function fetchNoteById(noteId: string): Promise<Note> {
    const { data } = await api.get<Note>(
        `/notes/${encodeURIComponent(noteId)}`,
        { headers: await getCookieHeaders() }
    );

    return data;
}

export async function getMe(): Promise<User> {
    const { data } = await api.get<User>('/users/me', {
        headers: await getCookieHeaders(),
    });

    return data;
}

export async function checkSession(
    cookieHeader?: string
): Promise<AxiosResponse<{ success: boolean }>> {
    return api.get<{ success: boolean }>('/auth/session', {
        headers: await getCookieHeaders(cookieHeader),
    });
}
