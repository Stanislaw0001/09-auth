'use client';

import { useEffect, type ReactNode } from 'react';
import { checkSession, getMe } from '@/lib/api/clientApi';
import { useAuthStore } from '@/lib/store/authStore';

interface AuthProviderProps {
    children: ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
    const setUser = useAuthStore((state) => state.setUser);
    const clearIsAuthenticated = useAuthStore(
        (state) => state.clearIsAuthenticated
    );

    useEffect(() => {
        let isActive = true;

        async function restoreSession() {
            try {
                const session = await checkSession();

                if (!isActive) {
                    return;
                }

                if (!session.success) {
                    clearIsAuthenticated();
                    return;
                }

                const user = await getMe();
                if (isActive) {
                    setUser(user);
                }
            } catch (error) {
                console.error('Failed to restore the user session.', error);
                if (isActive) {
                    clearIsAuthenticated();
                }
            }
        }

        void restoreSession();

        return () => {
            isActive = false;
        };
    }, [clearIsAuthenticated, setUser]);

    return children;
}
