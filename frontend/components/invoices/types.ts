export interface InvoiceShopDetails {
  shopName: string;
  shopAddress: string;
  contactNumber: string;
  gstNumber?: string;
  shopLogo?: string;
}

export interface InvoiceCustomerDetails {
  customerName: string;
  customerPhone: string;
  invoiceNumber: string;
  invoiceDate: string;
  paymentDetails?: string;
}

export interface InvoiceLineItem {
  id: string;
  serviceName: string;
  quantity: number;
  unitPrice: number;
}
