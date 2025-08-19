import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'
import * as bcrypt from 'bcryptjs'
import { encrypt } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    // التحقق من البيانات المطلوبة
    if (!email || !password) {
      return NextResponse.json(
        { error: 'جميع الحقول مطلوبة' },
        { status: 400 }
      )
    }

    // البحث عن المستخدم
    console.log('Searching for user with email:', email);
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    })
    console.log('User found:', user);

    if (!user) {
      return NextResponse.json(
        { error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' },
        { status: 401 }
      )
    }

    // التحقق من كلمة المرور
    console.log('Comparing passwords...');
    const isValidPassword = await bcrypt.compare(password, user.password)
    console.log('Password is valid:', isValidPassword);

    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' },
        { status: 401 }
      )
    }

    // إنشاء توكن JWT
    const token = await encrypt({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    })

    // إرجاع الاستجابة مع التوكن
    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    })

    // إضافة التوكن في الكوكيز
    response.cookies.set({
      name: 'token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 // يوم واحد
    })

    return response
  } catch (error) {
    console.error('خطأ في تسجيل الدخول:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تسجيل الدخول' },
      { status: 500 }
    )
  }
}
