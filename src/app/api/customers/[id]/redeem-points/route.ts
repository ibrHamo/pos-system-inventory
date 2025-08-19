import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

// استرداد نقاط الولاء
export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { points } = await request.json()

    if (!points || points <= 0) {
      return NextResponse.json(
        { error: 'عدد النقاط المطلوب استردادها غير صحيح' },
        { status: 400 }
      )
    }

    // التحقق من وجود العميل ونقاط كافية
    const customer = await prisma.customer.findUnique({
      where: { id: params.id }
    })

    if (!customer) {
      return NextResponse.json(
        { error: 'العميل غير موجود' },
        { status: 404 }
      )
    }

    if (customer.loyaltyPoints < points) {
      return NextResponse.json(
        { error: 'نقاط الولاء غير كافية' },
        { status: 400 }
      )
    }

    // تحديث نقاط الولاء
    const updatedCustomer = await prisma.customer.update({
      where: { id: params.id },
      data: {
        loyaltyPoints: {
          decrement: points
        }
      }
    })

    // إنشاء سجل استرداد النقاط
    await prisma.$executeRaw`
      INSERT INTO loyalty_redemption_history (
        customer_id,
        points_redeemed,
        redemption_date,
        created_at,
        updated_at
      ) VALUES (
        ${params.id},
        ${points},
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
      )
    `

    return NextResponse.json({
      message: 'تم استرداد النقاط بنجاح',
      customer: updatedCustomer
    })
  } catch (error) {
    console.error('خطأ في استرداد النقاط:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء استرداد النقاط' },
      { status: 500 }
    )
  }
}
