import React from 'react'
import {
  Store,
  Receipt,
  Printer,
  Database,
  Users,
  Bell,
  Shield,
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function Settings() {
  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">إعدادات النظام</h1>

      <div className="grid gap-6 md:grid-cols-2">
        {/* إعدادات المتجر */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Store className="mr-2 h-5 w-5" />
              معلومات المتجر
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">اسم المتجر</label>
              <Input placeholder="أدخل اسم المتجر" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">عنوان المتجر</label>
              <Input placeholder="أدخل عنوان المتجر" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">رقم الهاتف</label>
              <Input placeholder="أدخل رقم الهاتف" type="tel" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">البريد الإلكتروني</label>
              <Input placeholder="أدخل البريد الإلكتروني" type="email" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">الرقم الضريبي</label>
              <Input placeholder="أدخل الرقم الضريبي" />
            </div>
          </CardContent>
        </Card>

        {/* إعدادات الفواتير */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Receipt className="mr-2 h-5 w-5" />
              إعدادات الفواتير
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">تنسيق رقم الفاتورة</label>
              <Input placeholder="مثال: INV-{YYYY}-{0000}" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">نسبة الضريبة</label>
              <Input placeholder="أدخل نسبة الضريبة" type="number" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">العملة</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="اختر العملة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SAR">ريال سعودي (SAR)</SelectItem>
                  <SelectItem value="USD">دولار أمريكي (USD)</SelectItem>
                  <SelectItem value="EUR">يورو (EUR)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">رسالة أسفل الفاتورة</label>
              <Input placeholder="أدخل رسالة أسفل الفاتورة" />
            </div>
          </CardContent>
        </Card>

        {/* إعدادات الطباعة */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Printer className="mr-2 h-5 w-5" />
              إعدادات الطباعة
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">الطابعة الافتراضية</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="اختر الطابعة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="printer1">طابعة الفواتير الرئيسية</SelectItem>
                  <SelectItem value="printer2">طابعة المطبخ</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">حجم الورق</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="اختر حجم الورق" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="80mm">80mm</SelectItem>
                  <SelectItem value="58mm">58mm</SelectItem>
                  <SelectItem value="a4">A4</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* إعدادات النظام */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Database className="mr-2 h-5 w-5" />
              إعدادات النظام
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">النسخ الاحتياطي التلقائي</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="اختر توقيت النسخ الاحتياطي" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">يومياً</SelectItem>
                  <SelectItem value="weekly">أسبوعياً</SelectItem>
                  <SelectItem value="monthly">شهرياً</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">اللغة</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="اختر اللغة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ar">العربية</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* إعدادات المستخدمين */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="mr-2 h-5 w-5" />
              إعدادات المستخدمين والصلاحيات
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">المدير المسؤول</label>
                <Input placeholder="أدخل اسم المدير المسؤول" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">البريد الإلكتروني للمدير</label>
                <Input placeholder="أدخل البريد الإلكتروني" type="email" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">إعدادات الأمان</label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="2fa" className="rounded border-gray-300" />
                  <label htmlFor="2fa" className="text-sm">تفعيل المصادقة الثنائية</label>
                </div>
                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="auto-logout" className="rounded border-gray-300" />
                  <label htmlFor="auto-logout" className="text-sm">تسجيل الخروج التلقائي بعد 30 دقيقة</label>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 flex justify-end space-x-4">
        <Button variant="outline">إلغاء</Button>
        <Button>حفظ الإعدادات</Button>
      </div>
    </div>
  )
}

export default Settings
