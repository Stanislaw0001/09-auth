import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { parseSetCookie } from 'cookie';
import { checkSession } from '@/lib/api/serverApi';

const privateRoutes = ['/notes', '/profile'];
const publicRoutes = ['/sign-in', '/sign-up'];

function matchesRoute(pathname: string, route: string) {
    return pathname === route || pathname.startsWith(`${route}/`);
}

export async function proxy(request: NextRequest) {
    const cookieStore = await cookies();
    const { pathname } = request.nextUrl;
    const isPrivateRoute = privateRoutes.some((route) =>
        matchesRoute(pathname, route)
    );
    const isPublicRoute = publicRoutes.some((route) =>
        matchesRoute(pathname, route)
    );

    const hasAccessToken = Boolean(cookieStore.get('accessToken')?.value);
    const hasRefreshToken = Boolean(cookieStore.get('refreshToken')?.value);
    let isAuthenticated = hasAccessToken;
    let setCookies: ReturnType<typeof parseSetCookie>[] = [];

    if (!hasAccessToken && hasRefreshToken) {
        try {
            const sessionResponse = await checkSession(
                cookieStore.toString()
            );
            const setCookie = sessionResponse.headers['set-cookie'];
            const cookieStrings = setCookie
                ? Array.isArray(setCookie)
                    ? setCookie
                    : [setCookie]
                : [];
            setCookies = cookieStrings.map((cookieString) =>
                parseSetCookie(cookieString)
            );

            for (const { name, value, ...options } of setCookies) {
                if (value !== undefined) {
                    cookieStore.set(name, value, { ...options });
                }
            }

            isAuthenticated = Boolean(
                cookieStore.get('accessToken')?.value
            );
        } catch (error) {
            console.error('Failed to validate the session in proxy.', error);
        }
    }

    let response: NextResponse;

    if (isPrivateRoute && !isAuthenticated) {
        response = NextResponse.redirect(new URL('/sign-in', request.url));
    } else if (isPublicRoute && isAuthenticated) {
        response = NextResponse.redirect(new URL('/', request.url));
    } else {
        response = NextResponse.next();
    }

    for (const { name, value, ...options } of setCookies) {
        if (value !== undefined) {
            response.cookies.set(name, value, { ...options });
        }
    }

    return response;
}

export const config = {
    matcher: ['/notes/:path*', '/profile/:path*', '/sign-in', '/sign-up'],
};
