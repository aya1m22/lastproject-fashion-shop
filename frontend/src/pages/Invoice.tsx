import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Download, Printer, ArrowLeft } from "lucide-react";

interface InvoiceData {
  orderId: number;
  orderDate: string;
  customerName: string;
  customerEmail: string;
  items: Array<{
    id: number;
    name: string;
    price: string;
    quantity: number;
  }>;
  subtotal: string;
  tax: string;
  shipping: string;
  total: string;
  shippingAddress: string;
}

export default function Invoice() {
  const [, navigate] = useLocation();
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);

  useEffect(() => {
    // In a real app, fetch invoice data from URL params or API
    const mockInvoice: InvoiceData = {
      orderId: 12345,
      orderDate: new Date().toLocaleDateString(),
      customerName: "John Doe",
      customerEmail: "john@example.com",
      items: [
        { id: 1, name: "Premium T-Shirt", price: "49.99", quantity: 2 },
        { id: 2, name: "Denim Jeans", price: "79.99", quantity: 1 },
      ],
      subtotal: "179.97",
      tax: "17.99",
      shipping: "10.00",
      total: "207.96",
      shippingAddress: "123 Main St, New York, NY 10001",
    };
    setInvoiceData(mockInvoice);
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = async () => {
    // In a real app, this would generate a PDF
    alert("Invoice download feature coming soon!");
  };

  if (!invoiceData) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <button
            onClick={() => navigate("/profile")}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Orders
          </button>
          <div className="flex gap-4">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
            >
              <Printer className="w-5 h-5" />
              Print
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <Download className="w-5 h-5" />
              Download PDF
            </button>
          </div>
        </div>

        {/* Invoice */}
        <div className="bg-white rounded-lg shadow-lg p-12 print:shadow-none">
          {/* Company Header */}
          <div className="mb-12 pb-12 border-b-2 border-gray-200">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">StyleAI</h1>
            <p className="text-gray-600">Premium Fashion Shopping</p>
            <div className="mt-4 text-sm text-gray-600">
              <p>Email: support@styleai.com</p>
              <p>Phone: +1 (555) 123-4567</p>
            </div>
          </div>

          {/* Invoice Details */}
          <div className="grid grid-cols-2 gap-8 mb-12">
            <div>
              <h3 className="text-sm font-semibold text-gray-600 mb-4">INVOICE</h3>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-semibold">Invoice #:</span> {invoiceData.orderId}
                </p>
                <p>
                  <span className="font-semibold">Date:</span> {invoiceData.orderDate}
                </p>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-600 mb-4">BILL TO</h3>
              <div className="space-y-1 text-sm">
                <p className="font-semibold">{invoiceData.customerName}</p>
                <p>{invoiceData.customerEmail}</p>
                <p className="mt-4">{invoiceData.shippingAddress}</p>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="mb-12">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-3 font-semibold text-gray-900">Description</th>
                  <th className="text-right py-3 font-semibold text-gray-900">Unit Price</th>
                  <th className="text-right py-3 font-semibold text-gray-900">Quantity</th>
                  <th className="text-right py-3 font-semibold text-gray-900">Total</th>
                </tr>
              </thead>
              <tbody>
                {invoiceData.items.map((item) => (
                  <tr key={item.id} className="border-b border-gray-100">
                    <td className="py-4 text-gray-800">{item.name}</td>
                    <td className="text-right py-4 text-gray-800">${item.price}</td>
                    <td className="text-right py-4 text-gray-800">{item.quantity}</td>
                    <td className="text-right py-4 font-semibold text-gray-900">
                      ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end mb-12">
            <div className="w-64">
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-semibold">${invoiceData.subtotal}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600">Tax (10%):</span>
                <span className="font-semibold">${invoiceData.tax}</span>
              </div>
              <div className="flex justify-between py-2 border-b-2 border-gray-200">
                <span className="text-gray-600">Shipping:</span>
                <span className="font-semibold">${invoiceData.shipping}</span>
              </div>
              <div className="flex justify-between py-4 bg-gray-100 px-4 rounded">
                <span className="font-bold text-gray-900">Total:</span>
                <span className="font-bold text-lg text-gray-900">${invoiceData.total}</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="pt-8 border-t border-gray-200 text-center text-sm text-gray-600">
            <p>Thank you for your purchase!</p>
            <p className="mt-2">For questions, please contact support@styleai.com</p>
            <p className="mt-4 text-xs">This invoice was generated on {new Date().toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          body {
            background: white;
          }
          .print\\:shadow-none {
            box-shadow: none;
          }
        }
      `}</style>
    </div>
  );
}
