import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

// الحصول على منتج محدد
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        category: true
      }
    })

    if (!product) {
      return NextResponse.json(
        { error: 'المنتج غير موجود' },
        { status: 404 }
      )
    }

    return NextResponse.json(product)
  } catch (error) {
    console.error('خطأ في جلب المنتج:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب المنتج' },
      { status: 500 }
    )
  }
}

// تحديث منتج
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const {
      name,
      description,
      sku,
      price,
      costPrice,
      quantity,
      minQuantity,
      barcode,
      categoryId
    } = body

    // التحقق من وجود المنتج
    const existingProduct = await prisma.product.findUnique({
      where: { id: params.id }
    })

    if (!existingProduct) {
      return NextResponse.json(
        { error: 'المنتج غير موجود' },
        { status: 404 }
      )
    }

    // التحقق من تكرار SKU
    if (sku && sku !== existingProduct.sku) {
      const productWithSku = await prisma.product.findUnique({
        where: { sku }
      })

      if (productWithSku) {
        return NextResponse.json(
          { error: 'رقم SKU موجود بالفعل' },
          { status: 400 }
        )
      }
    }

    // تحديث المنتج
    const product = await prisma.product.update({
      where: { id: params.id },
      data: {
        name,
        description,
        sku,
        price: price ? parseFloat(price.toString()) : undefined,
        costPrice: costPrice ? parseFloat(costPrice.toString()) : undefined,
        quantity: quantity !== undefined ? quantity : undefined,
        minQuantity: minQuantity !== undefined ? minQuantity : undefined,
        barcode,
        categoryId
      },
      include: {
        category: true
      }
    })

    return NextResponse.json(product)
  } catch (error) {
    console.error('خطأ في تحديث المنتج:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تحديث المنتج' },
      { status: 500 }
    )
  }
}

// حذف منتج
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // التحقق من وجود المنتج
    const product = await prisma.product.findUnique({
      where: { id: params.id }
    })

    if (!product) {
      return NextResponse.json(
        { error: 'المنتج غير موجود' },
        { status: 404 }
      )
    }

    // التحقق من عدم وجود مبيعات مرتبطة بالمنتج
    const salesCount = await prisma.saleItem.count({
      where: { productId: params.id }
    })

    if (salesCount > 0) {
      return NextResponse.json(
        { error: 'لا يمكن حذف المنتج لوجود مبيعات مرتبطة به' },
        { status: 400 }
      )
    }

    // حذف المنتج
    await prisma.product.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'تم حذف المنتج بنجاح' })
  } catch (error) {
    console.error('خطأ في حذف المنتج:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء حذف المنتج' },
      { status: 500 }
    )
  }
}
