import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

// الحصول على مبيعة محددة
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const sale = await prisma.sale.findUnique({
      where: { id: params.id },
      include: {
        customer: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        items: {
          include: {
            product: true
          }
        }
      }
    })

    if (!sale) {
      return NextResponse.json(
        { error: 'الفاتورة غير موجودة' },
        { status: 404 }
      )
    }

    return NextResponse.json(sale)
  } catch (error) {
    console.error('خطأ في جلب الفاتورة:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب الفاتورة' },
      { status: 500 }
    )
  }
}

// إلغاء مبيعة
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // التحقق من وجود المبيعة
    const sale = await prisma.sale.findUnique({
      where: { id: params.id },
      include: {
        items: true,
        customer: true
      }
    })

    if (!sale) {
      return NextResponse.json(
        { error: 'الفاتورة غير موجودة' },
        { status: 404 }
      )
    }

    // إعادة الكميات إلى المخزون وإلغاء نقاط الولاء
    const transactionOperations = []

    // إعادة الكميات إلى المخزون
    for (const item of sale.items) {
      transactionOperations.push(
        prisma.product.update({
          where: { id: item.productId },
          data: {
            quantity: {
              increment: item.quantity
            }
          }
        })
      )
    }

    // إلغاء نقاط الولاء للعميل إذا كان موجوداً
    if (sale.customerId) {
      const loyaltyPoints = Math.floor(sale.total / 100)
      transactionOperations.push(
        prisma.customer.update({
          where: { id: sale.customerId },
          data: {
            loyaltyPoints: {
              decrement: loyaltyPoints
            }
          }
        })
      )
    }

    // حذف المبيعة
    transactionOperations.push(
      prisma.saleItem.deleteMany({
        where: { saleId: params.id }
      })
    )
    transactionOperations.push(
      prisma.sale.delete({
        where: { id: params.id }
      })
    )

    await prisma.$transaction(transactionOperations)

    return NextResponse.json({ message: 'تم إلغاء الفاتورة بنجاح' })
  } catch (error) {
    console.error('خطأ في إلغاء الفاتورة:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء إلغاء الفاتورة' },
      { status: 500 }
    )
  }
}
