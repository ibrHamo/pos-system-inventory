import { prismaMock } from '../../../jest.setup'
import { NextResponse } from 'next/server'
import { GET as getProductsHandler, POST as createProductHandler } from '@/app/api/products/route'
import { GET as getProductHandler, PUT as updateProductHandler, DELETE as deleteProductHandler } from '@/app/api/products/[id]/route'

describe('Products API', () => {
  describe('GET /api/products', () => {
    it('يجب أن يقوم بجلب قائمة المنتجات', async () => {
      const mockProducts = [
        {
          id: '1',
          name: 'Test Product 1',
          description: 'Description 1',
          sku: 'SKU001',
          price: 100,
          costPrice: 80,
          quantity: 10,
          minQuantity: 5,
          barcode: null,
          categoryId: '1',
          category: {
            id: '1',
            name: 'Test Category'
          },
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ]

      prismaMock.product.findMany.mockResolvedValue(mockProducts)
      prismaMock.product.count.mockResolvedValue(1)

      const request = new Request('http://localhost/api/products')
      const response = await getProductsHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.products).toHaveLength(1)
      expect(data.products[0].name).toBe('Test Product 1')
    })
  })

  describe('POST /api/products', () => {
    it('يجب أن يقوم بإنشاء منتج جديد', async () => {
      const mockProduct = {
        id: '1',
        name: 'New Product',
        description: 'New Description',
        sku: 'SKU002',
        price: 150,
        costPrice: 120,
        quantity: 20,
        minQuantity: 10,
        barcode: null,
        categoryId: '1',
        category: {
          id: '1',
          name: 'Test Category'
        },
        createdAt: new Date(),
        updatedAt: new Date()
      }

      prismaMock.product.findUnique.mockResolvedValue(null)
      prismaMock.category.findUnique.mockResolvedValue({ id: '1', name: 'Test Category', description: null, createdAt: new Date(), updatedAt: new Date() })
      prismaMock.product.create.mockResolvedValue(mockProduct)

      const request = new Request('http://localhost/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: 'New Product',
          sku: 'SKU002',
          price: 150,
          costPrice: 120,
          quantity: 20,
          minQuantity: 10,
          categoryId: '1'
        })
      })

      const response = await createProductHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.name).toBe('New Product')
    })
  })

  describe('GET /api/products/[id]', () => {
    it('يجب أن يقوم بجلب منتج محدد', async () => {
      const mockProduct = {
        id: '1',
        name: 'Test Product',
        description: 'Description',
        sku: 'SKU001',
        price: 100,
        costPrice: 80,
        quantity: 10,
        minQuantity: 5,
        barcode: null,
        categoryId: '1',
        category: {
          id: '1',
          name: 'Test Category'
        },
        createdAt: new Date(),
        updatedAt: new Date()
      }

      prismaMock.product.findUnique.mockResolvedValue(mockProduct)

      const request = new Request('http://localhost/api/products/1')
      const response = await getProductHandler(request, { params: { id: '1' } })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.name).toBe('Test Product')
    })
  })

  describe('PUT /api/products/[id]', () => {
    it('يجب أن يقوم بتحديث منتج', async () => {
      const mockProduct = {
        id: '1',
        name: 'Updated Product',
        description: 'Updated Description',
        sku: 'SKU001',
        price: 120,
        costPrice: 90,
        quantity: 15,
        minQuantity: 5,
        barcode: null,
        categoryId: '1',
        category: {
          id: '1',
          name: 'Test Category'
        },
        createdAt: new Date(),
        updatedAt: new Date()
      }

      prismaMock.product.findUnique.mockResolvedValue({ ...mockProduct, name: 'Original Product', price: 100 })
      prismaMock.product.update.mockResolvedValue(mockProduct)

      const request = new Request('http://localhost/api/products/1', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: 'Updated Product',
          price: 120
        })
      })

      const response = await updateProductHandler(request, { params: { id: '1' } })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.name).toBe('Updated Product')
      expect(data.price).toBe(120)
    })
  })

  describe('DELETE /api/products/[id]', () => {
    it('يجب أن يقوم بحذف منتج', async () => {
      prismaMock.product.findUnique.mockResolvedValue({
        id: '1',
        name: 'Product to Delete',
        description: null,
        sku: 'SKU001',
        price: 100,
        costPrice: 80,
        quantity: 0,
        minQuantity: 5,
        barcode: null,
        categoryId: '1',
        createdAt: new Date(),
        updatedAt: new Date()
      })
      prismaMock.saleItem.count.mockResolvedValue(0)
      prismaMock.product.delete.mockResolvedValue({} as any)

      const request = new Request('http://localhost/api/products/1', {
        method: 'DELETE'
      })

      const response = await deleteProductHandler(request, { params: { id: '1' } })
      expect(response.status).toBe(200)
    })

    it('يجب أن يرفض حذف منتج مرتبط بمبيعات', async () => {
      prismaMock.product.findUnique.mockResolvedValue({
        id: '1',
        name: 'Product with Sales',
        description: null,
        sku: 'SKU001',
        price: 100,
        costPrice: 80,
        quantity: 0,
        minQuantity: 5,
        barcode: null,
        categoryId: '1',
        createdAt: new Date(),
        updatedAt: new Date()
      })
      prismaMock.saleItem.count.mockResolvedValue(1)

      const request = new Request('http://localhost/api/products/1', {
        method: 'DELETE'
      })

      const response = await deleteProductHandler(request, { params: { id: '1' } })
      expect(response.status).toBe(400)
    })
  })
})
