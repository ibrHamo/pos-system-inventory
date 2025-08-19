import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

// الحصول على فئة محددة
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const category = await prisma.category.findUnique({
      where: { id: params.id },
      include: {
        products: true,
        _count: {
          select: { products: true }
        }
      }
    })

    if (!category) {
      return NextResponse.json(
        { error: 'الفئة غير موجودة' },
        { status: 404 }
      )
    }

    return NextResponse.json(category)
  } catch (error) {
    console.error('خطأ في جلب الفئة:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب الفئة' },
      { status: 500 }
    )
  }
}

// تحديث فئة
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { name, description } = await request.json()

    if (!name) {
      return NextResponse.json(
        { error: 'اسم الفئة مطلوب' },
        { status: 400 }
      )
    }

    const category = await prisma.category.update({
      where: { id: params.id },
      data: {
        name,
        description
      }
    })

    return NextResponse.json(category)
  } catch (error) {
    console.error('خطأ في تحديث الفئة:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تحديث الفئة' },
      { status: 500 }
    )
  }
}

// حذف فئة
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // التحقق من عدم وجود منتجات في الفئة
    const productsCount = await prisma.product.count({
      where: { categoryId: params.id }
    })

    if (productsCount > 0) {
      return NextResponse.json(
        { error: 'لا يمكن حذف الفئة لوجود منتجات مرتبطة بها' },
        { status: 400 }
      )
    }

    await prisma.category.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'تم حذف الفئة بنجاح' })
  } catch (error) {
    console.error('خطأ في حذف الفئة:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء حذف الفئة' },
      { status: 500 }
    )
  }
}
