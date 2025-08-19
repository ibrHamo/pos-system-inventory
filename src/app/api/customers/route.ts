import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

// الحصول على جميع العملاء
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const sort = searchParams.get('sort') || 'name'
    const order = searchParams.get('order') || 'asc'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    const where: any = {}
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ]
    }

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        include: {
          _count: {
            select: { sales: true }
          },
          sales: {
            select: {
              total: true,
              date: true
            },
            orderBy: {
              date: 'desc'
            },
            take: 1
          }
        },
        orderBy: {
          [sort]: order
        },
        skip,
        take: limit
      }),
      prisma.customer.count({ where })
    ])

    // إضافة إحصائيات إضافية لكل عميل
    const customersWithStats = await Promise.all(
      customers.map(async (customer: { id: string; _count: { sales: number }; sales: any[] }) => {
        const totalSpent = await prisma.sale.aggregate({
          where: { customerId: customer.id },
          _sum: {
            total: true
          }
        })

        return {
          ...customer,
          totalSpent: totalSpent._sum.total || 0,
          totalOrders: customer._count.sales,
          lastOrder: customer.sales[0] || null,
          averageOrderValue: customer._count.sales > 0 
            ? (totalSpent._sum.total || 0) / customer._count.sales 
            : 0
        }
      })
    )

    return NextResponse.json({
      customers: customersWithStats,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        page,
        limit
      }
    })
  } catch (error) {
    console.error('خطأ في جلب العملاء:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب العملاء' },
      { status: 500 }
    )
  }
}

// إضافة عميل جديد
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, phone, email, address } = body

    // التحقق من البيانات المطلوبة
    if (!name) {
      return NextResponse.json(
        { error: 'اسم العميل مطلوب' },
        { status: 400 }
      )
    }

    // التحقق من عدم تكرار رقم الهاتف أو البريد الإلكتروني
    if (phone) {
      const existingCustomerWithPhone = await prisma.customer.findUnique({
        where: { phone }
      })

      if (existingCustomerWithPhone) {
        return NextResponse.json(
          { error: 'رقم الهاتف مستخدم بالفعل' },
          { status: 400 }
        )
      }
    }

    if (email) {
      const existingCustomerWithEmail = await prisma.customer.findUnique({
        where: { email }
      })

      if (existingCustomerWithEmail) {
        return NextResponse.json(
          { error: 'البريد الإلكتروني مستخدم بالفعل' },
          { status: 400 }
        )
      }
    }

    // إنشاء العميل
    const customer = await prisma.customer.create({
      data: {
        name,
        phone,
        email,
        address,
        loyaltyPoints: 0
      }
    })

    return NextResponse.json(customer)
  } catch (error) {
    console.error('خطأ في إنشاء العميل:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء إنشاء العميل' },
      { status: 500 }
    )
  }
}
