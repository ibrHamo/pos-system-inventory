import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

// الحصول على تقارير المبيعات
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || 'daily' // daily, weekly, monthly, yearly
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    const where: any = {}
    
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      }
    }

    // الحصول على المبيعات
    const sales = await prisma.sale.findMany({
      where,
      include: {
        items: {
          include: {
            product: true
          }
        }
      },
      orderBy: {
        date: 'asc'
      }
    })

    // تجميع البيانات حسب الفترة المطلوبة
    const salesByPeriod = sales.reduce((acc: Record<string, any>, sale: { date: Date; total: number; tax: number; discount: number; items: any[] }) => {
      let key: string | undefined;
      const date = new Date(sale.date)
      
      switch (period) {
        case 'daily':
          key = date.toISOString().split('T')[0]
          break
        case 'weekly':
          const weekNumber = Math.ceil((date.getDate() + new Date(date.getFullYear(), date.getMonth(), 1).getDay()) / 7)
          key = `${date.getFullYear()}-W${weekNumber}`
          break
        case 'monthly':
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
          break
        case 'yearly':
          key = date.getFullYear().toString()
          break
      }

      if (!key) return acc;

      if (!acc[key]) {
        acc[key] = {
          period: key,
          totalSales: 0,
          totalTax: 0,
          totalDiscount: 0,
          netSales: 0,
          orderCount: 0,
          averageOrderValue: 0,
          topProducts: new Map()
        }
      }

      acc[key].totalSales += sale.total
      acc[key].totalTax += sale.tax
      acc[key].totalDiscount += sale.discount
      acc[key].netSales = acc[key].totalSales - acc[key].totalDiscount
      acc[key].orderCount++
      acc[key].averageOrderValue = acc[key].netSales / acc[key].orderCount

      // تجميع المنتجات الأكثر مبيعاً
      sale.items.forEach((item: { productId: string; product: { name: string }; quantity: number; price: number }) => {
        const productStats = acc[key].topProducts.get(item.productId) || {
          name: item.product.name,
          quantity: 0,
          revenue: 0
        }
        productStats.quantity += item.quantity
        productStats.revenue += item.price * item.quantity
        acc[key].topProducts.set(item.productId, productStats)
      })

      return acc
    }, {})

    // تحويل المنتجات الأكثر مبيعاً إلى مصفوفة وترتيبها
    Object.keys(salesByPeriod).forEach((key: string) => {
      const topProductsMap = salesByPeriod[key].topProducts as Map<string, { revenue: number }>;
      salesByPeriod[key].topProducts = Array.from(topProductsMap.values())
        .sort((a: { revenue: number }, b: { revenue: number }) => b.revenue - a.revenue)
        .slice(0, 5)
    })

    // إحصائيات إضافية
    const summary = {
      totalSales: sales.reduce((sum: number, sale: { total: number }) => sum + sale.total, 0),
      totalTax: sales.reduce((sum: number, sale: { tax: number }) => sum + sale.tax, 0),
      totalDiscount: sales.reduce((sum: number, sale: { discount: number }) => sum + sale.discount, 0),
      netSales: sales.reduce((sum: number, sale: { total: number; discount: number }) => sum + sale.total - sale.discount, 0),
      orderCount: sales.length,
      averageOrderValue: sales.length > 0 ? 
        sales.reduce((sum: number, sale: { total: number; discount: number }) => sum + (sale.total - sale.discount), 0) / sales.length : 0
    }

    return NextResponse.json({
      period,
      summary,
      data: Object.values(salesByPeriod)
    })
  } catch (error) {
    console.error('خطأ في جلب تقارير المبيعات:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب تقارير المبيعات' },
      { status: 500 }
    )
  }
}
