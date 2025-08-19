import { prismaMock } from '../../../jest.setup'
import { NextResponse } from 'next/server'
import { GET as getCustomersHandler, POST as createCustomerHandler } from '@/app/api/customers/route'
import { GET as getCustomerHandler, PUT as updateCustomerHandler, DELETE as deleteCustomerHandler } from '@/app/api/customers/[id]/route'
import { POST as redeemPointsHandler } from '@/app/api/customers/[id]/redeem-points/route'

describe('Customers API', () => {
  describe('GET /api/customers', () => {
    it('يجب أن يقوم بجلب قائمة العملاء', async () => {
      const mockCustomers = [
        {
          id: '1',
          name: 'Test Customer',
          phone: '1234567890',
          email: 'test@example.com',
          address: null,
          loyaltyPoints: 100,
          _count: {
            sales: 5
          },
          sales: [
            {
              total: 500,
              date: new Date()
            }
          ],
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ]

      prismaMock.customer.findMany.mockResolvedValue(mockCustomers)
      prismaMock.customer.count.mockResolvedValue(1)
      prismaMock.sale.aggregate.mockResolvedValue({
        _sum: { total: 500 },
        _avg: { total: 100 },
        _count: { _all: 5 },
        _min: { total: 100 },
        _max: { total: 100 }
      })

      const request = new Request('http://localhost/api/customers')
      const response = await getCustomersHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.customers).toHaveLength(1)
      expect(data.customers[0].name).toBe('Test Customer')
    })
  })

  describe('POST /api/customers', () => {
    it('يجب أن يقوم بإنشاء عميل جديد', async () => {
      const mockCustomer = {
        id: '1',
        name: 'New Customer',
        phone: '0987654321',
        email: 'new@example.com',
        address: null,
        loyaltyPoints: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      prismaMock.customer.findUnique.mockResolvedValue(null)
      prismaMock.customer.create.mockResolvedValue(mockCustomer)

      const request = new Request('http://localhost/api/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: 'New Customer',
          phone: '0987654321',
          email: 'new@example.com'
        })
      })

      const response = await createCustomerHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.name).toBe('New Customer')
    })
  })

  describe('GET /api/customers/[id]', () => {
    it('يجب أن يقوم بجلب تفاصيل العميل مع إحصائياته', async () => {
      const mockCustomer = {
        id: '1',
        name: 'Test Customer',
        phone: '1234567890',
        email: 'test@example.com',
        address: null,
        loyaltyPoints: 100,
        sales: [
          {
            id: '1',
            total: 500,
            date: new Date(),
            items: [
              {
                product: {
                  id: '1',
                  name: 'Test Product'
                },
                quantity: 2
              }
            ]
          }
        ],
        createdAt: new Date(),
        updatedAt: new Date()
      }

      prismaMock.customer.findUnique.mockResolvedValue(mockCustomer)
      prismaMock.sale.aggregate.mockResolvedValue({
        _sum: { total: 500 },
        _avg: { total: 100 },
        _count: { _all: 5 },
        _min: { total: 100 },
        _max: { total: 100 }
      })

      const request = new Request('http://localhost/api/customers/1')
      const response = await getCustomerHandler(request, { params: { id: '1' } })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.name).toBe('Test Customer')
      expect(data.stats).toBeDefined()
    })
  })

  describe('PUT /api/customers/[id]', () => {
    it('يجب أن يقوم بتحديث بيانات العميل', async () => {
      const mockCustomer = {
        id: '1',
        name: 'Updated Customer',
        phone: '1234567890',
        email: 'updated@example.com',
        address: null,
        loyaltyPoints: 100,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      prismaMock.customer.findUnique.mockResolvedValue(mockCustomer)
      prismaMock.customer.update.mockResolvedValue(mockCustomer)

      const request = new Request('http://localhost/api/customers/1', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: 'Updated Customer',
          email: 'updated@example.com'
        })
      })

      const response = await updateCustomerHandler(request, { params: { id: '1' } })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.name).toBe('Updated Customer')
    })
  })

  describe('POST /api/customers/[id]/redeem-points', () => {
    it('يجب أن يقوم باسترداد نقاط الولاء', async () => {
      const mockCustomer = {
        id: '1',
        name: 'Test Customer',
        phone: null,
        email: null,
        address: null,
        loyaltyPoints: 1000,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      prismaMock.customer.findUnique.mockResolvedValue(mockCustomer)
      prismaMock.customer.update.mockResolvedValue({
        ...mockCustomer,
        loyaltyPoints: 900
      })

      const request = new Request('http://localhost/api/customers/1/redeem-points', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          points: 100
        })
      })

      const response = await redeemPointsHandler(request, { params: { id: '1' } })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.customer.loyaltyPoints).toBe(900)
    })

    it('يجب أن يرفض استرداد نقاط أكثر من الرصيد', async () => {
      const mockCustomer = {
        id: '1',
        name: 'Test Customer',
        phone: null,
        email: null,
        address: null,
        loyaltyPoints: 50,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      prismaMock.customer.findUnique.mockResolvedValue(mockCustomer)

      const request = new Request('http://localhost/api/customers/1/redeem-points', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          points: 100
        })
      })

      const response = await redeemPointsHandler(request, { params: { id: '1' } })
      expect(response.status).toBe(400)
    })
  })
})
