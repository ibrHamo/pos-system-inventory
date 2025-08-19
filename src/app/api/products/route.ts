import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

// الحصول على جميع المنتجات
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const search = searchParams.get('search')
    const sort = searchParams.get('sort') || 'name'
    const order = searchParams.get('order') || 'asc'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    const where: any = {}
    
    if (category) {
      where.categoryId = category
    }
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
        { barcode: { contains: search, mode: 'insensitive' } }
      ]
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: true
        },
        orderBy: {
          [sort]: order
        },
        skip,
        take: limit
      }),
      prisma.product.count({ where })
    ])

    return NextResponse.json({
      products,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        page,
        limit
      }
    })
  } catch (error) {
    console.error('خطأ في جلب المنتجات:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب المنتجات' },
      { status: 500 }
    )
  }
}

// إضافة منتج جديد
export async function POST(request: Request) {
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

    // التحقق من البيانات المطلوبة
    if (!name || !sku || !price || !costPrice || !categoryId) {
      return NextResponse.json(
        { error: 'جميع الحقول المطلوبة يجب تعبئتها' },
        { status: 400 }
      )
    }

    // التحقق من عدم تكرار SKU
    const existingProduct = await prisma.product.findUnique({
      where: { sku }
    })

    if (existingProduct) {
      return NextResponse.json(
        { error: 'رقم SKU موجود بالفعل' },
        { status: 400 }
      )
    }

    // التحقق من وجود الفئة
    const category = await prisma.category.findUnique({
      where: { id: categoryId }
    })

    if (!category) {
      return NextResponse.json(
        { error: 'الفئة غير موجودة' },
        { status: 400 }
      )
    }

    // إنشاء المنتج
    const product = await prisma.product.create({
      data: {
        name,
        description,
        sku,
        price: parseFloat(price.toString()),
        costPrice: parseFloat(costPrice.toString()),
        quantity: quantity || 0,
        minQuantity: minQuantity || 0,
        barcode,
        categoryId
      },
      include: {
        category: true
      }
    })

    return NextResponse.json(product)
  } catch (error) {
    console.error('خطأ في إنشاء المنتج:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء إنشاء المنتج' },
      { status: 500 }
    )
  }
}
