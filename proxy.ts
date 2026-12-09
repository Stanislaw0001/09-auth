import { NextRequest, NextResponse } from 'next/server';
import { parseSetCookie } from 'cookie';
import { checkSession } from '@/lib/api/serverApi';

const privateRoutes = ['/notes', '/profile'];
const publicRoutes = ['/sign-in', '/sign-up'];

function matchesRoute(pathname: string, route: string) {
    return pathname === route || pathname.startsWith(`${route}/`);
}

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const isPrivateRoute = privateRoutes.some((route) =>
        matchesRoute(pathname, route)
    );
    const isPublicRoute = publicRoutes.some((route) =>
        matchesRoute(pathname, route)
    );

    const hasAccessToken = request.cookies.has('accessToken');
    const hasRefreshToken = request.cookies.has('refreshToken');
    let isAuthenticated = hasAccessToken;
    let setCookies: string[] = [];

    if (!hasAccessToken && hasRefreshToken) {
        try {
            const sessionResponse = await checkSession(
                request.headers.get('cookie') ?? ''
            );
            isAuthenticated = sessionResponse.data.success;
            const setCookie = sessionResponse.headers['set-cookie'];
            setCookies = setCookie
                ? Array.isArray(setCookie)
                    ? setCookie
                    : [setCookie]
                : [];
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

    for (const cookieString of setCookies) {
        const parsed = parseSetCookie(cookieString);
        if (parsed.value !== undefined) {
            response.cookies.set(parsed.name, parsed.value, parsed);
        }
    }

    return response;
}

export const config = {
    matcher: ['/notes/:path*', '/profile/:path*', '/sign-in', '/sign-up'],
};
