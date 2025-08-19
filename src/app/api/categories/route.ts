import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

// الحصول على جميع الفئات
export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { products: true }
        }
      }
    })

    return NextResponse.json(categories)
  } catch (error) {
    console.error('خطأ في جلب الفئات:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب الفئات' },
      { status: 500 }
    )
  }
}

// إنشاء فئة جديدة
export async function POST(request: Request) {
  try {
    const { name, description } = await request.json()

    if (!name) {
      return NextResponse.json(
        { error: 'اسم الفئة مطلوب' },
        { status: 400 }
      )
    }

    const category = await prisma.category.create({
      data: {
        name,
        description
      }
    })

    return NextResponse.json(category)
  } catch (error) {
    console.error('خطأ في إنشاء الفئة:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء إنشاء الفئة' },
      { status: 500 }
    )
  }
}
