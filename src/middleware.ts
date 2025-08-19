import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getUserFromRequest } from './lib/auth'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  console.log('Middleware processing path:', pathname); // For debugging

  // المسارات العامة التي لا تتطلب مصادقة
  const publicPaths = ['/login', '/api/auth/login', '/api/auth/register'];

  // إذا كان المسار عامًا، اسمح بالمرور
  if (publicPaths.includes(pathname)) {
    return NextResponse.next();
  }

  // التحقق من المستخدم للمسارات المحمية
  const user = await getUserFromRequest(request);

  if (!user) {
    // بالنسبة لمسارات API المحمية، أرجع خطأ 401
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    }
    
    // بالنسبة للصفحات الأخرى المحمية، أعد التوجيه إلى صفحة تسجيل الدخول
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - / (the root path, to avoid redirect loop)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
