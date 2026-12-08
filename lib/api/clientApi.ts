import { api } from '@/lib/api/api';
import type { Note, NoteTag } from '@/types/note';
import type { User } from '@/types/user';

export interface FetchNotesParams {
    page: number;
    perPage: number;
    search?: string;
    tag?: string;
}

export interface FetchNotesResponse {
    notes: Note[];
    totalPages: number;
}

export interface CreateNoteInput {
    title: string;
    content: string;
    tag: NoteTag;
}

export interface AuthInput {
    email: string;
    password: string;
}

export interface UpdateMeInput {
    username: string;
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
    });

    return data;
}

export async function fetchNoteById(noteId: string): Promise<Note> {
    const { data } = await api.get<Note>(
        `/notes/${encodeURIComponent(noteId)}`
    );

    return data;
}

export async function createNote(note: CreateNoteInput): Promise<Note> {
    const { data } = await api.post<Note>('/notes', note);

    return data;
}

export async function deleteNote(noteId: string): Promise<Note> {
    const { data } = await api.delete<Note>(
        `/notes/${encodeURIComponent(noteId)}`
    );

    return data;
}

export async function register(input: AuthInput): Promise<User> {
    const { data } = await api.post<User>('/auth/register', input);

    return data;
}

export async function login(input: AuthInput): Promise<User> {
    const { data } = await api.post<User>('/auth/login', input);

    return data;
}

export async function logout(): Promise<unknown> {
    const { data } = await api.post<unknown>('/auth/logout');

    return data;
}

export async function checkSession(): Promise<{ success: boolean }> {
    const { data } = await api.get<{ success: boolean }>('/auth/session');

    return data;
}

export async function getMe(): Promise<User> {
    const { data } = await api.get<User>('/users/me');

    return data;
}

export async function updateMe(input: UpdateMeInput): Promise<User> {
    const { data } = await api.patch<User>('/users/me', input);

    return data;
}
