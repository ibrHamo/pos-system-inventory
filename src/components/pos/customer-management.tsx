"use client"

import React, { useState, useEffect } from 'react'
import * as Icons from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { CustomerDialog } from './customer-dialog'
import { cn } from '@/lib/utils'

interface Customer {
  id: string
  name: string
  phone: string
  email?: string
  points: number
  totalSpent: number
  totalOrders: number
  lastVisit: Date
  createdAt: Date
  updatedAt: Date
}

export function CustomerManagement() {
  const [searchTerm, setSearchTerm] = useState('')
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  useEffect(() => {
    fetchCustomers()
  }, [])

  const fetchCustomers = async (search?: string) => {
    try {
      setLoading(true)
      setError(null)
      const url = `/api/customers${search ? `?search=${search}` : ''}`
      const response = await fetch(url)
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setCustomers(data.customers)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error fetching customers')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm) fetchCustomers(searchTerm)
      else fetchCustomers()
    }, 300)
    return () => clearTimeout(timer)
  }, [searchTerm])

  const handleAddCustomer = async (formData: FormData) => {    
    try {
      setLoading(true)
      setError(null)
      
      const customerData = {
        name: formData.get('name'),
        phone: formData.get('phone'),
        email: formData.get('email'),
      }

      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customerData),
      })
      
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      
      setCustomers(prev => [...prev, data])
      setIsDialogOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error adding customer')
    } finally {
      setLoading(false)
    }
  }

  const topCustomers = [...customers]
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 5)

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">إدارة العملاء</h1>
        <CustomerDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          onSubmit={handleAddCustomer}
          isLoading={loading}
        />
      </div>

      <div className="mb-6">
        <div className="relative">
          <Icons.Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-500" />
          <Input
            placeholder="البحث عن العملاء..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-md bg-red-50 p-4 text-red-600">
          {error}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Icons.Users className="mr-2 h-5 w-5" />
              إجمالي العملاء
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{customers.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Icons.Star className="mr-2 h-5 w-5 text-yellow-500" />
              نقاط الولاء المستحقة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {customers.reduce((sum, customer) => sum + customer.points, 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>قائمة العملاء</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="py-3 text-right">الاسم</th>
                    <th className="py-3 text-right">رقم الهاتف</th>
                    <th className="py-3 text-right">نقاط الولاء</th>
                    <th className="py-3 text-right">آخر زيارة</th>
                    <th className="py-3 text-right">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer.id} className="border-b">
                      <td className="py-3">{customer.name}</td>
                      <td className="py-3">{customer.phone}</td>
                      <td className="py-3">{customer.points}</td>
                      <td className="py-3">
                        {new Date(customer.lastVisit).toLocaleDateString('ar-SA')}
                      </td>
                      <td className="py-3">
                        <Button variant="ghost" size="sm">
                          عرض التفاصيل
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>أفضل العملاء</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topCustomers.map((customer) => (
                <div
                  key={customer.id}
                  className="flex items-center justify-between border-b pb-4 last:border-0"
                >
                  <div className="flex items-center">
                    <div className="mr-4 h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <Icons.Users className="h-5 w-5 text-gray-600" />
                    </div>
                    <div>
                      <h4 className="font-medium">{customer.name}</h4>
                      <p className="text-sm text-gray-500">
                        <Icons.Phone className="mr-1 inline-block h-3 w-3" />
                        {customer.phone}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">
                      {customer.totalSpent.toFixed(2)} ريال
                    </div>
                    <div className="text-sm text-gray-500">
                      {customer.points} نقطة
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}