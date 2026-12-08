import type { Product, ProductSection } from '../data/storefront'

export type ProductInput = Omit<Product, 'id'>
export type VendorProductInput = Omit<ProductInput, 'rating' | 'active'>

export type AdminSummary = {
  totalProducts: number
  activeProducts: number
  lowStockProducts: number
  customers: number
}

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  })

  let payload: unknown = null
  try {
    payload = await response.json()
  } catch {
    if (response.ok) {
      throw new Error('The catalog API returned an invalid response.')
    }
  }

  if (!response.ok) {
    const body = typeof payload === 'object' && payload !== null
      ? payload as { message?: unknown }
      : null
    throw new Error(typeof body?.message === 'string' ? body.message : `Request failed with status ${response.status}.`)
  }

  return payload as T
}

export async function getProducts(): Promise<Product[]> {
  const payload = await request<{ products: Product[] }>('/products')
  if (!Array.isArray(payload.products)) {
    throw new Error('The catalog API returned an invalid product list.')
  }
  return payload.products
}

export async function getAdminProducts(): Promise<Product[]> {
  const payload = await request<{ products: Product[] }>('/admin/products')
  if (!Array.isArray(payload.products)) {
    throw new Error('The admin API returned an invalid product list.')
  }
  return payload.products
}

export async function getAdminSummary(): Promise<AdminSummary> {
  const payload = await request<{ stats: AdminSummary }>('/admin/summary')
  if (typeof payload.stats?.totalProducts !== 'number') {
    throw new Error('The admin API returned invalid dashboard statistics.')
  }
  return payload.stats
}

export async function createProduct(product: ProductInput): Promise<Product> {
  const payload = await request<{ product: Product }>('/admin/products', {
    method: 'POST',
    body: JSON.stringify(product),
  })
  return payload.product
}

export async function updateProduct(id: string, product: ProductInput): Promise<Product> {
  const payload = await request<{ product: Product }>(`/admin/products/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(product),
  })
  return payload.product
}

export async function deleteProduct(id: string): Promise<void> {
  await request<{ message: string }>(`/admin/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export async function getVendorProducts(): Promise<Product[]> {
  const payload = await request<{ products: Product[] }>('/vendor/products')
  if (!Array.isArray(payload.products)) {
    throw new Error('The vendor API returned an invalid product list.')
  }
  return payload.products
}

export async function createVendorProduct(product: VendorProductInput): Promise<Product> {
  const payload = await request<{ product: Product }>('/vendor/products', {
    method: 'POST',
    body: JSON.stringify({ ...product, rating: 4.8, active: true }),
  })
  return payload.product
}

export const productSections: { value: ProductSection; label: string }[] = [
  { value: 'featured', label: 'Featured products' },
  { value: 'fashion', label: 'Clothing collection' },
  { value: 'mens', label: "Men's fashion" },
]
