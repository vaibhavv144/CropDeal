import { clearToken, getToken } from "@/lib/auth";
import type {
  ApiResponse,
  AuthData,
  BankAccount,
  BankAccountRequest,
  CartItem,
  Crop,
  CropRequest,
  Invoice,
  LoginRequest,
  ProfileUpdateRequest,
  Rating,
  RatingRequest,
  RazorpayOrder,
  SignupRequest,
  Subscription,
  UserProfile,
  UserSummary,
  VerifyPaymentRequest,
} from "@/types/api";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";

export class ApiError extends Error {}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<ApiResponse<T>> {
  const token = getToken();
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new ApiError("Cannot reach the server. Is the backend running?");
  }

  if (res.status === 401) {
    clearToken();
    window.location.href = "/login";
    throw new ApiError("Session expired. Please log in again.");
  }

  let body: ApiResponse<T>;
  try {
    body = (await res.json()) as ApiResponse<T>;
  } catch {
    throw new ApiError(`Unexpected response from server (${res.status})`);
  }
  if (!res.ok || !body.success) {
    throw new ApiError(body.message || `Request failed (${res.status})`);
  }
  return body;
}

async function apiFetchBlob(path: string): Promise<Blob> {
  const token = getToken();
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  } catch {
    throw new ApiError("Cannot reach the server. Is the backend running?");
  }
  if (res.status === 401) {
    clearToken();
    window.location.href = "/login";
    throw new ApiError("Session expired. Please log in again.");
  }
  if (!res.ok) throw new ApiError(`Download failed (${res.status})`);
  return res.blob();
}

const post = (body: unknown): RequestInit => ({ method: "POST", body: JSON.stringify(body) });
const patch = (body: unknown): RequestInit => ({ method: "PATCH", body: JSON.stringify(body) });
const put = (body: unknown): RequestInit => ({ method: "PUT", body: JSON.stringify(body) });

export const api = {
  // auth
  login: (body: LoginRequest) => apiFetch<AuthData>("/auth/login", post(body)),
  signup: (body: SignupRequest) => apiFetch<null>("/auth/register", post(body)),

  // profile + bank
  getProfile: () => apiFetch<UserProfile>("/users/me"),
  updateProfile: (body: ProfileUpdateRequest) => apiFetch<UserProfile>("/users/me", patch(body)),
  getBankAccount: () => apiFetch<BankAccount>("/users/bank-account"),
  addBankAccount: (body: BankAccountRequest) => apiFetch<BankAccount>("/users/bank-account", post(body)),
  deleteBankAccount: (bankId: string) =>
    apiFetch<null>(`/users/bank-account/${bankId}`, { method: "DELETE" }),
  getUserById: (userId: string) => apiFetch<UserSummary>(`/users/${userId}`),

  // farmer
  getMyCrops: () => apiFetch<Crop[]>("/farmer/crops"),
  getCrop: (cropId: string) => apiFetch<Crop>(`/farmer/crops/${cropId}`),
  addCrop: (body: CropRequest) => apiFetch<Crop>("/farmer/crops", post(body)),
  editCrop: (cropId: string, body: Partial<CropRequest>) =>
    apiFetch<Crop>(`/farmer/crops/${cropId}`, patch(body)),
  deleteCrop: (cropId: string) => apiFetch<null>(`/farmer/crops/${cropId}`, { method: "DELETE" }),
  getFarmerReviews: () => apiFetch<Rating[]>("/farmer/reviews"),
  getFarmerInvoices: () => apiFetch<Invoice[]>("/farmer/invoices"),
  downloadFarmerInvoicesPdf: () => apiFetchBlob("/farmer/invoices/pdf"),

  // dealer
  getAllCrops: () => apiFetch<Crop[]>("/dealer/crops"),
  subscribe: (cropId: string) => apiFetch<Subscription>("/dealer/subscriptions", post({ cropId })),
  getSubscriptions: () => apiFetch<Subscription[]>("/dealer/subscriptions"),
  getCart: () => apiFetch<CartItem[]>("/dealer/cart"),
  addToCart: (cropId: string, quantityInKg: number) =>
    apiFetch<CartItem[]>("/dealer/cart", post({ cropId, quantityInKg })),
  editCartItem: (cropId: string, quantityInKg: number) =>
    apiFetch<CartItem[]>(`/dealer/cart/${cropId}`, patch({ quantityInKg })),
  clearCart: () => apiFetch<null>("/dealer/cart", { method: "DELETE" }),
  purchase: (paymentMethod: string) => apiFetch<Invoice[]>("/dealer/purchase", post({ paymentMethod })),
  createRazorpayOrder: () => apiFetch<RazorpayOrder>("/dealer/payments/order", post({})),
  verifyPayment: (body: VerifyPaymentRequest) => apiFetch<Invoice[]>("/dealer/payments/verify", post(body)),
  addRating: (body: RatingRequest) => apiFetch<Rating>("/dealer/ratings", post(body)),
  getMyRatings: () => apiFetch<Rating[]>("/dealer/ratings"),
  editRating: (ratingId: string, body: { ratingStar: number; review: string }) =>
    apiFetch<Rating>(`/dealer/ratings/${ratingId}`, put(body)),
  deleteRating: (ratingId: string) => apiFetch<Rating>(`/dealer/ratings/${ratingId}`, { method: "DELETE" }),
  getDealerInvoices: () => apiFetch<Invoice[]>("/dealer/invoices"),
  downloadDealerInvoicesPdf: () => apiFetchBlob("/dealer/invoices/pdf"),

  // admin
  getAllUsers: () => apiFetch<UserSummary[]>("/admin/users"),
  enableUser: (userId: string) => apiFetch<null>(`/admin/users/${userId}/enable`, { method: "PATCH" }),
  disableUser: (userId: string) => apiFetch<null>(`/admin/users/${userId}/disable`, { method: "PATCH" }),
  deleteUser: (userId: string) => apiFetch<null>(`/admin/users/${userId}`, { method: "DELETE" }),
  downloadUserInvoicesPdf: (userId: string) => apiFetchBlob(`/admin/users/${userId}/invoices/pdf`),
};
