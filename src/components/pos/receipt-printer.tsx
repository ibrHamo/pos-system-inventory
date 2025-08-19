import React from 'react'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/lib/utils'

interface ReceiptProps {
  sale: {
    number: string
    date: Date
    total: number
    tax: number
    discount: number
    items: {
      product: {
        name: string
        price: number
      }
      quantity: number
    }[]
    customer?: {
      name: string
      loyaltyPoints: number
    }
  }
  storeLogo?: string
  storeInfo: {
    name: string
    address: string
    phone: string
    vatNumber?: string
  }
}

export function ReceiptPrinter({ sale, storeLogo, storeInfo }: ReceiptProps) {
  const printReceipt = () => {
    const receiptWindow = window.open('', '_blank', 'width=400,height=600')
    if (!receiptWindow) return

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt</title>
          <style>
            @page {
              size: 80mm 297mm;
              margin: 0;
            }
            body {
              font-family: 'Courier New', monospace;
              width: 80mm;
              padding: 5mm;
              margin: 0;
            }
            .header {
              text-align: center;
              margin-bottom: 10px;
            }
            .logo {
              max-width: 150px;
              margin-bottom: 10px;
            }
            .divider {
              border-top: 1px dashed #000;
              margin: 10px 0;
            }
            .item {
              display: flex;
              justify-content: space-between;
              margin: 5px 0;
            }
            .total {
              font-weight: bold;
              margin-top: 10px;
            }
            .footer {
              text-align: center;
              margin-top: 20px;
              font-size: 12px;
            }
            @media print {
              body {
                width: 80mm;
              }
            }
          </style>
        </head>
        <body>
          <div class="header">
            ${storeLogo ? `<img src="${storeLogo}" class="logo" />` : ''}
            <h2>${storeInfo.name}</h2>
            <p>${storeInfo.address}<br/>${storeInfo.phone}</p>
            ${storeInfo.vatNumber ? `<p>VAT: ${storeInfo.vatNumber}</p>` : ''}
          </div>
          
          <div class="divider"></div>
          
          <div>
            <p>Receipt #: ${sale.number}</p>
            <p>Date: ${new Date(sale.date).toLocaleString()}</p>
            ${sale.customer ? `<p>Customer: ${sale.customer.name}</p>` : ''}
          </div>
          
          <div class="divider"></div>
          
          ${sale.items.map(item => `
            <div class="item">
              <span>${item.product.name} x${item.quantity}</span>
              <span>${formatCurrency(item.product.price * item.quantity)}</span>
            </div>
          `).join('')}
          
          <div class="divider"></div>
          
          <div class="total">
            ${sale.discount > 0 ? `
              <div class="item">
                <span>Subtotal:</span>
                <span>${formatCurrency(sale.total + sale.discount)}</span>
              </div>
              <div class="item">
                <span>Discount:</span>
                <span>-${formatCurrency(sale.discount)}</span>
              </div>
            ` : ''}
            <div class="item">
              <span>Tax:</span>
              <span>${formatCurrency(sale.tax)}</span>
            </div>
            <div class="item">
              <span>Total:</span>
              <span>${formatCurrency(sale.total)}</span>
            </div>
          </div>
          
          ${sale.customer ? `
            <div class="divider"></div>
            <div class="loyalty">
              <p>Loyalty Points: ${sale.customer.loyaltyPoints}</p>
            </div>
          ` : ''}
          
          <div class="footer">
            <p>Thank you for your business!</p>
          </div>
          
          <script>
            window.onload = () => {
              window.print();
              setTimeout(() => window.close(), 500);
            };
          </script>
        </body>
      </html>
    `

    receiptWindow.document.write(html)
    receiptWindow.document.close()
  }

  return (
    <Button 
      onClick={printReceipt}
      variant="outline"
      className="w-full"
    >
      Print Receipt
    </Button>
  )
}
