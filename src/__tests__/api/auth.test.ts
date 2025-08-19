import { prismaMock } from '../../../jest.setup'
import { NextResponse } from 'next/server'
import { Role } from '@prisma/client'
import * as authModule from '@/lib/auth'
import * as bcrypt from 'bcryptjs'
import { POST as registerHandler } from '@/app/api/auth/register/route'
import { POST as loginHandler } from '@/app/api/auth/login/route'

jest.mock('@/lib/auth', () => ({
  encrypt: jest.fn(),
  getSession: jest.fn()
}))


describe('Auth API', () => {
  describe('POST /api/auth/register', () => {
    it('يجب أن يقوم بإنشاء مستخدم جديد', async () => {
      const mockUser = {
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        password: 'password123',
        role: Role.USER,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      prismaMock.user.findUnique.mockResolvedValue(null)
      prismaMock.user.create.mockResolvedValue(mockUser)
      ;(authModule.encrypt as jest.Mock).mockResolvedValue('mock-token')

      const request = new Request('http://localhost/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: 'test@example.com',
          name: 'Test User',
          password: 'password123'
        })
      })

      const response = await registerHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.user).toHaveProperty('id')
      expect(data.user.email).toBe('test@example.com')
      expect(data.user).not.toHaveProperty('password')
    })

    it('يجب أن يرفض إنشاء مستخدم موجود بالفعل', async () => {
      prismaMock.user.findUnique.mockResolvedValue({
        id: '1',
        email: 'existing@example.com',
        name: 'Existing User',
        password: 'hashedPassword123',
        role: 'USER',
        createdAt: new Date(),
        updatedAt: new Date()
      })

      const request = new Request('http://localhost/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: 'existing@example.com',
          name: 'Test User',
          password: 'password123'
        })
      })

      const response = await registerHandler(request)
      expect(response.status).toBe(400)
    })
  })

  describe('POST /api/auth/login', () => {
    const hashedPassword = bcrypt.hashSync('password123', 10)

    it('يجب أن يقوم بتسجيل دخول المستخدم بنجاح', async () => {
      const mockUser = {
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        password: hashedPassword,
        role: Role.USER,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      prismaMock.user.findUnique.mockResolvedValue(mockUser)
      ;(authModule.encrypt as jest.Mock).mockResolvedValue('mock-token')

      const request = new Request('http://localhost/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'password123'
        })
      })

      const response = await loginHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.user).toHaveProperty('id')
      expect(data.user.email).toBe('test@example.com')
    })

    it('يجب أن يرفض تسجيل الدخول ببيانات غير صحيحة', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null)

      const request = new Request('http://localhost/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: 'nonexistent@example.com',
          password: 'wrongpassword'
        })
      })

      const response = await loginHandler(request)
      expect(response.status).toBe(401)
    })
  })
})
