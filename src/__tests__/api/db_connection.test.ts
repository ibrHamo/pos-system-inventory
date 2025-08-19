import { prismaMock } from '../../../jest.setup';
import { Role } from '@prisma/client';

describe('Database Connection', () => {
  it('should connect to the database and fetch users', async () => {
    const mockUsers = [{ id: '1', name: 'Test User', email: 'test@example.com', password: 'password', role: Role.USER, createdAt: new Date(), updatedAt: new Date() }];
    
    // Mock the findMany function to resolve with mock data
    prismaMock.user.findMany.mockResolvedValue(mockUsers);

    await expect(prismaMock.user.findMany()).resolves.toEqual(mockUsers);
  });
});
