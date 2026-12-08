'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { updateMe } from '@/lib/api/clientApi';
import { useAuthStore } from '@/lib/store/authStore';
import css from '../Profile.module.css';

export default function EditProfilePage() {
    const router = useRouter();
    const user = useAuthStore((state) => state.user);
    const setUser = useAuthStore((state) => state.setUser);
    const [username, setUsername] = useState('');
    const [error, setError] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setUsername(user?.username ?? '');
    }, [user?.username]);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError('');

        const updatedUsername = username.trim();
        if (!updatedUsername) {
            setError('Username is required.');
            return;
        }

        setIsSaving(true);

        try {
            const updatedUser = await updateMe({ username: updatedUsername });
            setUser(updatedUser);
            router.push('/profile');
        } catch (updateError) {
            setError(
                updateError instanceof Error
                    ? updateError.message
                    : 'Unable to update your profile. Please try again.'
            );
        } finally {
            setIsSaving(false);
        }
    }

    if (!user) {
        return (
            <main className={css.mainContent}>
                <div className={css.profileCard}>
                    <p>Loading profile...</p>
                </div>
            </main>
        );
    }

    return (
        <main className={css.mainContent}>
            <div className={css.profileCard}>
                <h1 className={css.formTitle}>Edit Profile</h1>

                <div className={css.avatarWrapper}>
                    <Image
                        src={user.avatar}
                        alt="User Avatar"
                        width={120}
                        height={120}
                        className={css.avatar}
                    />
                </div>

                <form className={css.profileInfo} onSubmit={handleSubmit}>
                    <div className={css.usernameWrapper}>
                        <label htmlFor="username">Username:</label>
                        <input
                            id="username"
                            type="text"
                            className={css.input}
                            value={username}
                            onChange={(event) => setUsername(event.target.value)}
                            required
                        />
                    </div>

                    <p>Email: {user.email}</p>

                    <div className={css.actions}>
                        <button
                            type="submit"
                            className={css.saveButton}
                            disabled={isSaving}
                        >
                            {isSaving ? 'Saving...' : 'Save'}
                        </button>
                        <button
                            type="button"
                            className={css.cancelButton}
                            onClick={() => router.push('/profile')}
                        >
                            Cancel
                        </button>
                    </div>

                    {error && (
                        <p className={css.error} role="alert">
                            {error}
                        </p>
                    )}
                </form>
            </div>
        </main>
    );
}
