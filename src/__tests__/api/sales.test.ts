import { prismaMock } from '../../../jest.setup'
import { NextResponse } from 'next/server'
import { POST as createSaleHandler } from '@/app/api/sales/route'
import { GET as getSaleHandler, DELETE as deleteSaleHandler } from '@/app/api/sales/[id]/route'
import * as authModule from '@/lib/auth'

jest.mock('@/lib/auth', () => ({
  getSession: jest.fn()
}))

describe('Sales API', () => {
  describe('POST /api/sales', () => {
    it('يجب أن يقوم بإنشاء مبيعة جديدة', async () => {
      const mockUser = {
        id: '1',
        name: 'Test User',
        email: 'test@example.com'
      }

      const mockProduct = {
        id: '1',
        name: 'Test Product',
        price: 100,
        quantity: 10,
        sku: 'SKU001',
        description: 'Test Description',
        costPrice: 80,
        minQuantity: 5,
        barcode: null,
        categoryId: '1',
        createdAt: new Date(),
        updatedAt: new Date()
      }

      const mockSale = {
        id: '1',
        number: 'INV-20250817-0001',
        date: new Date(),
        total: 115,
        tax: 15,
        discount: 0,
        customerId: '1',
        userId: '1',
        items: [
          {
            id: '1',
            productId: '1',
            quantity: 1,
            price: 100
          }
        ],
        createdAt: new Date(),
        updatedAt: new Date()
      }

      ;(authModule.getSession as jest.Mock).mockResolvedValue(mockUser)
      prismaMock.product.findUnique.mockResolvedValue(mockProduct)
      prismaMock.$transaction.mockResolvedValue([mockSale])
      prismaMock.sale.create.mockResolvedValue(mockSale)

      const request = new Request('http://localhost/api/sales', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          items: [
            {
              productId: '1',
              quantity: 1,
              price: 100
            }
          ],
          customerId: '1'
        })
      })

      const response = await createSaleHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.number).toBe('INV-20250817-0001')
      expect(data.total).toBe(115)
    })

    it('يجب أن يرفض المبيعة عند عدم توفر الكمية', async () => {
      ;(authModule.getSession as jest.Mock).mockResolvedValue({ id: '1' })
      prismaMock.product.findUnique.mockResolvedValue({
        id: '1',
        name: 'Test Product',
        price: 100,
        quantity: 0,
        sku: 'SKU001',
        description: 'Test Description',
        costPrice: 80,
        minQuantity: 5,
        barcode: null,
        categoryId: '1',
        createdAt: new Date(),
        updatedAt: new Date()
      })

      const request = new Request('http://localhost/api/sales', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          items: [
            {
              productId: '1',
              quantity: 1,
              price: 100
            }
          ]
        })
      })

      const response = await createSaleHandler(request)
      expect(response.status).toBe(400)
    })
  })

  describe('GET /api/sales/[id]', () => {
    it('يجب أن يقوم بجلب تفاصيل المبيعة', async () => {
      const mockSale = {
        id: '1',
        number: 'INV-20250817-0001',
        date: new Date(),
        total: 115,
        tax: 15,
        discount: 0,
        customerId: '1',
        userId: '1',
        items: [
          {
            id: '1',
            productId: '1',
            quantity: 1,
            price: 100,
            product: {
              id: '1',
              name: 'Test Product'
            }
          }
        ],
        customer: {
          id: '1',
          name: 'Test Customer'
        },
        user: {
          id: '1',
          name: 'Test User'
        },
        createdAt: new Date(),
        updatedAt: new Date()
      }

      prismaMock.sale.findUnique.mockResolvedValue(mockSale)

      const request = new Request('http://localhost/api/sales/1')
      const response = await getSaleHandler(request, { params: { id: '1' } })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.number).toBe('INV-20250817-0001')
      expect(data.items).toHaveLength(1)
    })
  })

  describe('DELETE /api/sales/[id]', () => {
    it('يجب أن يقوم بإلغاء المبيعة وإعادة المخزون', async () => {
      const mockSale = {
        id: '1',
        number: 'SALE-001',
        date: new Date(),
        total: 100,
        tax: 0,
        discount: 0,
        customerId: '1',
        userId: '1',
        items: [
          {
            id: '1',
            productId: '1',
            quantity: 1,
            price: 100
          }
        ],
        createdAt: new Date(),
        updatedAt: new Date()
      }

      prismaMock.sale.findUnique.mockResolvedValue(mockSale)
      prismaMock.$transaction.mockResolvedValue([mockSale])

      const request = new Request('http://localhost/api/sales/1', {
        method: 'DELETE'
      })

      const response = await deleteSaleHandler(request, { params: { id: '1' } })
      expect(response.status).toBe(200)

      // التحقق من استدعاء تحديث المخزون
      expect(prismaMock.product.update).toHaveBeenCalled()
    })
  })
})
