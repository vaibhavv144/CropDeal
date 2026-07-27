export type Role = "Farmer" | "Dealer" | "Admin";

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
}

export interface JwtPayload {
  sub: string;
  email: string;
  roles: Role[];
  exp: number;
  iat: number;
  [k: string]: unknown;
}

// ---- Models ----

export interface Crop {
  cropId: string;
  cropName: string;
  cropType: string;
  quantityInKg: number;
  location: string;
  price: number;
  isSold: boolean;
  createdOn: string;
  farmerId: string;
}

export interface CartItem {
  cropId: string;
  cropName: string;
  quantityInKg: number;
  unitPrice: number;
  lineTotal: number;
  farmerId: string;
}

export interface Invoice {
  invoiceId: string;
  cropId: string;
  cropName: string;
  dealerId: string;
  farmerId: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  invoiceDate: string;
  paymentMethod: string;
  paymentStatus: string;
  transactionId: string;
}

export interface Rating {
  ratingId: string;
  ratingStar: number;
  review: string;
  createdOn: string;
  dealerId: string | null;
  dealerName: string | null;
  farmerId: string | null;
  farmerName: string | null;
}

export interface Subscription {
  subscriptionId: string;
  cropId: string;
  cropName: string;
  farmerName: string;
  createdOn: string;
}

export interface BankAccount {
  bankId: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  createdOn: string;
}

export interface UserProfile {
  userName: string;
  email: string;
  phoneNumber: string;
  bankName: string;
  accountNumber: string;
}

export interface UserSummary {
  id: string;
  userName: string;
  email: string;
  phoneNumber: string;
  isActive: boolean;
  createdOn: string;
  roles: Role[];
}

// ---- Requests ----

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthData {
  token: string;
}

export interface SignupRequest {
  email: string;
  username: string;
  password: string;
  phoneNumber: string;
  roles: Role[];
}

export interface CropRequest {
  cropName: string;
  cropType: string;
  quantityInKg: number;
  location: string;
  price: number;
}

export interface BankAccountRequest {
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
}

export interface ProfileUpdateRequest {
  phoneNumber: string;
  bankName: string;
  accountNumber: string;
}

export interface RatingRequest {
  farmerId: string;
  ratingStar: number;
  review: string;
}

export interface RazorpayOrder {
  orderId: string;
  amount: number; // paise
  currency: string;
  key: string;
}

export interface VerifyPaymentRequest {
  paymentId: string;
  orderId: string;
  signature: string;
}

export type PaymentMethod = "UPI" | "CreditCard" | "Razorpay";
