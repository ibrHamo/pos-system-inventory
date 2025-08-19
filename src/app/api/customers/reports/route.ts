import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

// تقارير العملاء
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || 'monthly' // monthly, yearly
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    const where: any = {}
    
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      }
    }

    // إحصائيات عامة
    const generalStats = await prisma.customer.aggregate({
      _count: {
        _all: true // إجمالي عدد العملاء
      },
      _sum: {
        loyaltyPoints: true // إجمالي نقاط الولاء
      }
    })

    // العملاء الأكثر شراءً
    const topCustomers = await prisma.customer.findMany({
      take: 10,
      include: {
        sales: {
          where,
          select: {
            total: true
          }
        },
        _count: {
          select: { sales: true }
        }
      },
      orderBy: {
        sales: {
          _count: 'desc'
        }
      }
    })

    // تحليل سلوك العملاء
    const customerBehavior = await prisma.sale.groupBy({
      by: ['customerId'],
      where,
      _sum: {
        total: true
      },
      _avg: {
        total: true
      },
      _count: {
        _all: true
      }
    })

    // تصنيف العملاء
    const customerSegments = {
      vip: 0, // أكثر من 10000 ريال
      regular: 0, // بين 1000 و 10000 ريال
      occasional: 0 // أقل من 1000 ريال
    }

    customerBehavior.forEach((customer: { _sum: { total: number | null } }) => {
      const totalSpent = customer._sum.total || 0
      if (totalSpent > 10000) {
        customerSegments.vip++
      } else if (totalSpent > 1000) {
        customerSegments.regular++
      } else {
        customerSegments.occasional++
      }
    })

    // معدل الاحتفاظ بالعملاء
    const totalCustomers = generalStats._count._all
    const activeCustomers = customerBehavior.length
    const retentionRate = totalCustomers > 0 ? (activeCustomers / totalCustomers) * 100 : 0

    return NextResponse.json({
      general: {
        totalCustomers: generalStats._count._all,
        totalLoyaltyPoints: generalStats._sum.loyaltyPoints || 0,
        activeCustomers,
        retentionRate
      },
      topCustomers: topCustomers.map((customer: { id: string; name: string; _count: { sales: number }; sales: { total: number }[]; loyaltyPoints: number | null }) => ({
        id: customer.id,
        name: customer.name,
        totalOrders: customer._count.sales,
        totalSpent: customer.sales.reduce((sum: number, sale: { total: number }) => sum + sale.total, 0),
        loyaltyPoints: customer.loyaltyPoints
      })),
      segments: customerSegments,
      behavior: {
        averageOrderValue: customerBehavior.reduce((sum: number, c: { _avg: { total: number | null } }) => sum + (c._avg.total || 0), 0) / customerBehavior.length,
        averageOrdersPerCustomer: customerBehavior.reduce((sum: number, c: { _count: { _all: number } }) => sum + c._count._all, 0) / customerBehavior.length
      }
    })
  } catch (error) {
    console.error('خطأ في جلب تقارير العملاء:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب تقارير العملاء' },
      { status: 500 }
    )
  }
}
