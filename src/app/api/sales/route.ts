import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'

// الحصول على جميع المبيعات
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const customerId = searchParams.get('customerId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    const where: any = {}

    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      }
    }

    if (customerId) {
      where.customerId = customerId
    }

    const [sales, total] = await Promise.all([
      prisma.sale.findMany({
        where,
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
        },
        orderBy: {
          date: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.sale.count({ where })
    ])

    // احتساب إجماليات المبيعات
    const totalSales = sales.reduce((sum: number, sale: { total: number }) => sum + sale.total, 0)
    const totalTax = sales.reduce((sum: number, sale: { tax: number }) => sum + sale.tax, 0)
    const totalDiscount = sales.reduce((sum: number, sale: { discount: number }) => sum + sale.discount, 0)
    const netSales = totalSales - totalDiscount

    return NextResponse.json({
      sales,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        page,
        limit
      },
      summary: {
        totalSales,
        totalTax,
        totalDiscount,
        netSales
      }
    })
  } catch (error) {
    console.error('خطأ في جلب المبيعات:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب المبيعات' },
      { status: 500 }
    )
  }
}

// إنشاء مبيعة جديدة
export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session?.id) {
      return NextResponse.json(
        { error: 'غير مصرح' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const {
      items,
      customerId,
      discount = 0,
      taxRate = 0.15 // نسبة الضريبة الافتراضية 15%
    } = body

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'يجب إضافة منتج واحد على الأقل' },
        { status: 400 }
      )
    }

    // التحقق من المخزون وحساب الإجمالي
    const productsToUpdate: { id: string; quantity: number }[] = []
    let subtotal = 0

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId }
      })

      if (!product) {
        return NextResponse.json(
          { error: `المنتج غير موجود: ${item.productId}` },
          { status: 400 }
        )
      }

      if (product.quantity < item.quantity) {
        return NextResponse.json(
          { error: `الكمية غير متوفرة للمنتج: ${product.name}` },
          { status: 400 }
        )
      }

      subtotal += product.price * item.quantity
      productsToUpdate.push({
        id: product.id,
        quantity: product.quantity - item.quantity
      })
    }

    // حساب الضريبة والإجمالي النهائي
    const tax = subtotal * taxRate
    const total = subtotal + tax - discount

    // إنشاء رقم فاتورة فريد
    const date = new Date()
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const count = await prisma.sale.count({
      where: {
        date: {
          gte: new Date(date.setHours(0, 0, 0, 0))
        }
      }
    })
    const invoiceNumber = `INV-${year}${month}${day}-${String(count + 1).padStart(4, '0')}`

    // إنشاء المبيعة في قاعدة البيانات
    const transactionOperations = []

    // تحديث المخزون
    for (const product of productsToUpdate) {
      transactionOperations.push(
        prisma.product.update({
          where: { id: product.id },
          data: { quantity: product.quantity }
        })
      )
    }

    // تحديث نقاط الولاء للعميل إذا كان موجوداً
    if (customerId) {
      const loyaltyPoints = Math.floor(total / 100) // نقطة لكل 100 ريال
      transactionOperations.push(
        prisma.customer.update({
          where: { id: customerId },
          data: {
            loyaltyPoints: {
              increment: loyaltyPoints
            }
          }
        })
      )
    }

    // إنشاء المبيعة
    const salePromise = prisma.sale.create({
      data: {
        number: invoiceNumber,
        total,
        tax,
        discount,
        customerId,
        userId: session.id,
        items: {
          create: items.map(item => ({
            quantity: item.quantity,
            price: item.price,
            productId: item.productId
          }))
        }
      },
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
    transactionOperations.push(salePromise)

    const transactionResult = await prisma.$transaction(transactionOperations)
    const sale = transactionResult[transactionResult.length - 1]

    return NextResponse.json(sale)
  } catch (error) {
    console.error('خطأ في إنشاء المبيعة:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء إنشاء المبيعة' },
      { status: 500 }
    )
  }
}
