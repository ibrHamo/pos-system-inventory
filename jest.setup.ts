import '@testing-library/jest-dom'
import { TextEncoder, TextDecoder } from 'util'
import { PrismaClient } from '@prisma/client'
import { mockDeep, mockReset } from 'jest-mock-extended'

// Create mock Prisma client
export const prismaMock = mockDeep<PrismaClient>()

// Setup TextEncoder/TextDecoder for Next.js
global.TextEncoder = TextEncoder as any
global.TextDecoder = TextDecoder as any

// Setup fetch mock
global.fetch = jest.fn()

// Mock bcrypt
jest.mock('bcryptjs', () => ({
  hashSync: jest.fn((password: string) => `hashed_${password}`),
  compareSync: jest.fn((password: string, hash: string) => `hashed_${password}` === hash),
  hash: jest.fn().mockResolvedValue('hashedPassword123'),
  compare: jest.fn().mockResolvedValue(true)
}))

// Mock Next.js Response
Object.defineProperty(global, 'Response', {
  writable: true,
  value: Response
})

// Mock Prisma
jest.mock('@/lib/prisma', () => ({
  __esModule: true,
  prisma: prismaMock
}))

// Reset mocks before each test
beforeEach(() => {
  mockReset(prismaMock)
  jest.clearAllMocks()
})
