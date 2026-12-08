'use client';

import { useActionState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { createNote } from '@/lib/api/clientApi';
import { NOTE_TAGS } from '@/types/note';
import { useNoteStore } from '@/lib/store/noteStore';
import css from './NoteForm.module.css';

interface NoteFormState {
    titleError?: string;
    contentError?: string;
    tagError?: string;
    status?: string;
}

const initialState: NoteFormState = {};

export default function NoteForm() {
    const queryClient = useQueryClient();
    const router = useRouter();
    const draft = useNoteStore(state => state.draft);
    const setDraft = useNoteStore(state => state.setDraft);
    const clearDraft = useNoteStore(state => state.clearDraft);

    async function handleSubmit(
        _previousState: NoteFormState,
        formData: FormData
    ): Promise<NoteFormState> {
        const titleValue = formData.get('title');
        const contentValue = formData.get('content');
        const tagValue = formData.get('tag');
        const title =
            typeof titleValue === 'string' ? titleValue.trim() : '';
        const content =
            typeof contentValue === 'string' ? contentValue : '';
        const tag =
            typeof tagValue === 'string'
                ? NOTE_TAGS.find(availableTag => availableTag === tagValue)
                : undefined;

        const errors: NoteFormState = {};

        if (!title) {
            errors.titleError = 'Title is required';
        } else if (title.length < 3) {
            errors.titleError = 'Title must be at least 3 characters';
        } else if (title.length > 50) {
            errors.titleError = 'Title must be at most 50 characters';
        }

        if (content.length > 500) {
            errors.contentError = 'Content must be at most 500 characters';
        }

        if (!tag) {
            errors.tagError = 'Tag is required';
        }

        const hasErrors = Object.values(errors).some(Boolean);
        if (hasErrors || !tag) {
            return errors;
        }

        try {
            await createNote({ title, content, tag });
            clearDraft();
            await queryClient.invalidateQueries({ queryKey: ['notes'] });
            router.push('/notes/filter/all');
            return initialState;
        } catch (error) {
            return {
                status:
                    error instanceof Error
                        ? `Could not create the note: ${error.message}`
                        : 'Could not create the note. Please try again.',
            };
        }
    }

    const [state, formAction, isPending] = useActionState(handleSubmit, initialState);

    return (
        <form className={css.form} action={formAction}>
            <div className={css.formGroup}>
                <label htmlFor="title">Title</label>
                <input
                    id="title"
                    type="text"
                    name="title"
                    className={css.input}
                    defaultValue={draft.title}
                    onChange={event => setDraft({ title: event.target.value })}
                    required
                    aria-invalid={Boolean(state.titleError)}
                    aria-describedby={state.titleError ? 'title-error' : undefined}
                />
                {state.titleError && (
                    <span id="title-error" className={css.error}>
                        {state.titleError}
                    </span>
                )}
            </div>

            <div className={css.formGroup}>
                <label htmlFor="content">Content</label>
                <textarea
                    id="content"
                    name="content"
                    rows={8}
                    className={css.textarea}
                    defaultValue={draft.content}
                    onChange={event => setDraft({ content: event.target.value })}
                    aria-invalid={Boolean(state.contentError)}
                    aria-describedby={
                        state.contentError ? 'content-error' : undefined
                    }
                />
                {state.contentError && (
                    <span id="content-error" className={css.error}>
                        {state.contentError}
                    </span>
                )}
            </div>

            <div className={css.formGroup}>
                <label htmlFor="tag">Tag</label>
                <select
                    id="tag"
                    name="tag"
                    className={css.select}
                    defaultValue={draft.tag}
                    onChange={event => {
                        const tag = NOTE_TAGS.find(
                            availableTag => availableTag === event.target.value
                        );
                        if (tag) setDraft({ tag });
                    }}
                    required
                    aria-invalid={Boolean(state.tagError)}
                    aria-describedby={state.tagError ? 'tag-error' : undefined}
                >
                    {NOTE_TAGS.map(tag => (
                        <option key={tag} value={tag}>
                            {tag}
                        </option>
                    ))}
                </select>
                {state.tagError && (
                    <span id="tag-error" className={css.error}>
                        {state.tagError}
                    </span>
                )}
            </div>

            {state.status && (
                <p className={css.error} role="alert">
                    {state.status}
                </p>
            )}

            <div className={css.actions}>
                <button
                    type="button"
                    className={css.cancelButton}
                    onClick={() => router.back()}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className={css.submitButton}
                    disabled={isPending}
                >
                    {isPending ? 'Creating...' : 'Create note'}
                </button>
            </div>
        </form>
    );
}
