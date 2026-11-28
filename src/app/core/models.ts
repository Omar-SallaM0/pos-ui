export interface Category { id: number; name: string; isActive: boolean; productsCount: number; }
export interface CategorySummary { total: number; active: number; empty: number; topName: string | null; topCount: number; }

export interface Product {
  id: number; name: string; barcode: string | null;
  categoryId: number | null; categoryName: string | null;
  costPrice: number; salePrice: number;
  stockQuantity: number; reorderLevel: number;
  trackSerial: boolean; isActive: boolean;
}
export interface ProductSummary {
  total: number; active: number; lowStock: number; outOfStock: number;
  stockCostValue: number; stockSaleValue: number;
}

// ===== مشترك: الإعدادات والعملاء =====
export interface PublicSettings {
  shopName: string; currency: string; decimals: number; paperSize: string;
  allowNegativeStock: boolean; autoLockMinutes: number; hasLogo: boolean;
}
export interface Customer {
  id: number; name: string; phone: string | null; address: string | null;
  balance: number; isActive: boolean; createdAt: string;
}

// ===== نقطة البيع =====
// القيم نفس أرقام الـ enum في C# (بتتبعت وبتتستقبل كأرقام)
export enum PaymentMethod { Cash = 0, Card = 1, Credit = 2 }

export interface CartLine { productId: number; name: string | null; quantity: number; unitPrice: number; serial: string | null; }
export interface CheckoutRequest {
  customerId: number | null; items: CartLine[]; discount: number; paid: number;
  paymentMethod: PaymentMethod; notes: string | null; heldCartId: number | null;
}
export interface CheckoutResult {
  saleId: number; invoiceNumber: string; total: number; paid: number; change: number; remaining: number;
}
export interface HeldCart { id: number; name: string; createdAt: string; lines: number; total: number; }
export interface HeldCartPayload { name: string | null; customerId: number | null; items: CartLine[]; }
export interface TodaySummary {
  sales: number; invoices: number; averageInvoice: number;
  lastNumber: string | null; lastDate: string | null; lastTotal: number;
}

// ===== الطباعة (invoices.getPrintModel) =====
export interface PrintItem { name: string; quantity: number; unitPrice: number; lineTotal: number; serialNumber: string | null; }
export interface PrintModel {
  shopName: string; shopAddress: string | null; shopPhone: string | null; taxId: string | null;
  logoBase64: string | null; footer: string | null; paperSize: string; currency: string;
  number: string; date: string; customerName: string | null; customerPhone: string | null;
  items: PrintItem[]; subtotal: number; discount: number; total: number; paid: number; notes: string | null;
}
