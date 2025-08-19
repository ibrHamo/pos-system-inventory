import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

// الحصول على عميل محدد
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const customer = await prisma.customer.findUnique({
      where: { id: params.id },
      include: {
        sales: {
          include: {
            items: {
              include: {
                product: true
              }
            }
          },
          orderBy: {
            date: 'desc'
          }
        }
      }
    })

    if (!customer) {
      return NextResponse.json(
        { error: 'العميل غير موجود' },
        { status: 404 }
      )
    }

    // إحصائيات إضافية
    const stats = await prisma.sale.aggregate({
      where: { customerId: params.id },
      _sum: {
        total: true
      },
      _avg: {
        total: true
      },
      _count: true
    })

    // المنتجات المفضلة
    const favoriteProducts = await prisma.saleItem.groupBy({
      by: ['productId'],
      where: {
        sale: {
          customerId: params.id
        }
      },
      _sum: {
        quantity: true
      },
      _count: {
        productId: true
      },
      orderBy: {
        _sum: {
          quantity: 'desc'
        }
      },
      take: 5
    })

    const favoriteProductsWithDetails = await Promise.all(
      (favoriteProducts || []).map(async (item: { productId: string; _sum: { quantity: number | null }; _count: { productId: number } }) => {
        const product = await prisma.product.findUnique({
          where: { id: item.productId }
        })
        return {
          product,
          totalQuantity: item._sum.quantity,
          purchaseCount: item._count.productId
        }
      })
    )

    return NextResponse.json({
      ...customer,
      stats: {
        totalSpent: stats._sum.total || 0,
        averageOrderValue: stats._avg.total || 0,
        totalOrders: stats._count,
        favoriteProducts: favoriteProductsWithDetails
      }
    })
  } catch (error) {
    console.error('خطأ في جلب العميل:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب العميل' },
      { status: 500 }
    )
  }
}

// تحديث عميل
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { name, phone, email, address, loyaltyPoints } = body

    // التحقق من وجود العميل
    const existingCustomer = await prisma.customer.findUnique({
      where: { id: params.id }
    })

    if (!existingCustomer) {
      return NextResponse.json(
        { error: 'العميل غير موجود' },
        { status: 404 }
      )
    }

    // التحقق من تكرار رقم الهاتف أو البريد الإلكتروني
    if (phone && phone !== existingCustomer.phone) {
      const customerWithPhone = await prisma.customer.findUnique({
        where: { phone }
      })

      if (customerWithPhone) {
        return NextResponse.json(
          { error: 'رقم الهاتف مستخدم بالفعل' },
          { status: 400 }
        )
      }
    }

    if (email && email !== existingCustomer.email) {
      const customerWithEmail = await prisma.customer.findUnique({
        where: { email }
      })

      if (customerWithEmail) {
        return NextResponse.json(
          { error: 'البريد الإلكتروني مستخدم بالفعل' },
          { status: 400 }
        )
      }
    }

    // تحديث العميل
    const customer = await prisma.customer.update({
      where: { id: params.id },
      data: {
        name,
        phone,
        email,
        address,
        loyaltyPoints: loyaltyPoints !== undefined ? loyaltyPoints : undefined
      }
    })

    return NextResponse.json(customer)
  } catch (error) {
    console.error('خطأ في تحديث العميل:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تحديث العميل' },
      { status: 500 }
    )
  }
}

// حذف عميل
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // التحقق من وجود العميل
    const customer = await prisma.customer.findUnique({
      where: { id: params.id },
      include: {
        sales: true
      }
    })

    if (!customer) {
      return NextResponse.json(
        { error: 'العميل غير موجود' },
        { status: 404 }
      )
    }

    // التحقق من عدم وجود مبيعات مرتبطة بالعميل
    if (customer.sales.length > 0) {
      return NextResponse.json(
        { error: 'لا يمكن حذف العميل لوجود مبيعات مرتبطة به' },
        { status: 400 }
      )
    }

    // حذف العميل
    await prisma.customer.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'تم حذف العميل بنجاح' })
  } catch (error) {
    console.error('خطأ في حذف العميل:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء حذف العميل' },
      { status: 500 }
    )
  }
}
