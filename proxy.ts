import { NextRequest, NextResponse } from 'next/server';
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

    let isAuthenticated = false;

    try {
        const session = await checkSession(request.headers.get('cookie') ?? '');
        isAuthenticated = session.success;
    } catch (error) {
        console.error('Failed to validate the session in proxy.', error);
    }

    if (isPrivateRoute && !isAuthenticated) {
        return NextResponse.redirect(new URL('/sign-in', request.url));
    }

    if (isPublicRoute && isAuthenticated) {
        return NextResponse.redirect(new URL('/profile', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/notes/:path*', '/profile/:path*', '/sign-in', '/sign-up'],
};
