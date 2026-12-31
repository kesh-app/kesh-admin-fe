'use server'

import { apiServer, isRedirectError } from '@/libs/api-server.lib'
import { z } from 'zod'
import { DailyReport } from '@/types/user.type'
import { ApiResponse, PaginationMeta } from '@/types/api.type'

export interface FetchDailyReportsResult {
  success: boolean
  data: DailyReport[]
  meta: PaginationMeta | null
  message?: string
}

export interface FetchDownloadUrlResult {
  success: boolean
  url?: string
  message?: string
}

export async function fetchUserDailyReports(
  userId: string,
  startDate: string,
  endDate: string,
  page: number = 1,
  limit: number = 10
): Promise<FetchDailyReportsResult> {
  try {
    const params = new URLSearchParams({
      user_id: userId,
      limit: limit.toString(),
      page: page.toString(),
      start_date: startDate,
      end_date: endDate,
    })

    const response = await apiServer.get<ApiResponse<DailyReport[]>>(
      `/v1/report/qris?${params.toString()}`
    )

    return {
      success: true,
      data: response.data.data || [],
      meta: response.data.meta || null,
    }
  } catch (error: any) {
    console.error('Failed to fetch daily reports:', error)
    return {
      success: false,
      data: [],
      meta: null,
      message: error.message || 'Failed to fetch daily reports',
    }
  }
}

export async function fetchDownloadUrl(
  downloadJobId: string
): Promise<FetchDownloadUrlResult> {
  try {
    const response = await apiServer.get<ApiResponse<{ url: string }>>(
      `/v1/utils/downloads/${downloadJobId}/url`
    )

    const url = response.data.data?.url
    if (!url) {
      return { success: false, message: 'Download URL not available' }
    }

    return { success: true, url }
  } catch (error: any) {
    console.error('Failed to fetch download URL:', error)
    return {
      success: false,
      message: error.message || 'Failed to get download URL',
    }
  }
}

import { DisburseReport } from '@/types/user.type'

export interface FetchDisburseReportsResult {
  success: boolean
  data: DisburseReport[]
  meta: PaginationMeta | null
  message?: string
}

export async function fetchUserDisburseReports(
  userId: string,
  startDate: string,
  endDate: string,
  page: number = 1,
  limit: number = 10
): Promise<FetchDisburseReportsResult> {
  try {
    const params = new URLSearchParams({
      user_id: userId,
      limit: limit.toString(),
      page: page.toString(),
      start_date: startDate,
      end_date: endDate,
    })

    const response = await apiServer.get<ApiResponse<DisburseReport[]>>(
      `/v1/report/disburse?${params.toString()}`
    )

    return {
      success: true,
      data: response.data.data || [],
      meta: response.data.meta || null,
    }
  } catch (error: any) {
    console.error('Failed to fetch disburse reports:', error)
    return {
      success: false,
      data: [],
      meta: null,
      message: error.message || 'Failed to fetch disburse reports',
    }
  }
}

import { VaReport } from '@/types/user.type'

export interface FetchVaReportsResult {
  success: boolean
  data: VaReport[]
  meta: PaginationMeta | null
  message?: string
}

export async function fetchUserVaReports(
  userId: string,
  startDate: string,
  endDate: string,
  page: number = 1,
  limit: number = 10
): Promise<FetchVaReportsResult> {
  try {
    const params = new URLSearchParams({
      user_id: userId,
      limit: limit.toString(),
      page: page.toString(),
      start_date: startDate,
      end_date: endDate,
    })

    const response = await apiServer.get<ApiResponse<VaReport[]>>(
      `/v1/report/va?${params.toString()}`
    )

    return {
      success: true,
      data: response.data.data || [],
      meta: response.data.meta || null,
    }
  } catch (error: any) {
    console.error('Failed to fetch VA reports:', error)
    return {
      success: false,
      data: [],
      meta: null,
      message: error.message || 'Failed to fetch VA reports',
    }
  }
}

import { UpdateBalancePayload, UpdateVABalancePayload, BalanceHistory, VABalanceDetailResponse, UpdateUserFeePayload, UserVaProductFee, UserDisburseAcquirerFee } from '@/types/user.type'
import { DisburseAcquirer } from '@/types/disburse-acquirer.type'

export async function updateUserStatus(userId: string, isActive: boolean) {
  if (!z.string().uuid().safeParse(userId).success || typeof isActive !== 'boolean') {
    return { success: false, message: 'Invalid user or status.' }
  }

  try {
    await apiServer.patch(`/v1/users/${userId}/status`, { is_active: isActive })
  } catch (error) {
    if (isRedirectError(error)) throw error
    const status = (error as { response?: { status?: number } } | null)?.response?.status
    if (status === 403) return { success: false, message: 'You do not have permission to change user status.' }
    if (status === 404) return { success: false, message: 'User not found. Refresh the page.' }
    return { success: false, message: 'Could not update user status. Please try again.' }
  }

  revalidatePath('/dashboard/users')
  revalidatePath(`/dashboard/users/${userId}`)
  return { success: true, message: isActive ? 'User activated.' : 'User deactivated.' }
}

export async function updateUserFee(userId: string, payload: UpdateUserFeePayload) {
  try {
    const response = await apiServer.patch(`/v1/users/${userId}/fee`, payload)
    return { success: true, message: response.data.message || 'Fee updated successfully' }
  } catch (error: any) {
    console.error('Failed to update fee:', error)
    return {
      success: false,
      message: error.response?.data?.message || error.message || 'Failed to update fee',
    }
  }
}

export async function getUserVaProductFees(userId: string) {
  try {
    const response = await apiServer.get<ApiResponse<UserVaProductFee[]>>(`/v1/users/${userId}/va-product-fees`)
    return {
      success: true,
      data: response.data.data,
    }
  } catch (error: any) {
    console.error('Failed to load VA product fees:', error)
    return {
      success: false,
      data: [] as UserVaProductFee[],
      message: error.response?.data?.message || error.message || 'Gagal memuat fee produk VA',
    }
  }
}

export async function setUserVaProductFee(userId: string, productId: string, additionalFee: number) {
  try {
    const response = await apiServer.put<ApiResponse<UserVaProductFee>>(
      `/v1/users/${userId}/va-product-fees/${productId}`,
      { additional_fee: additionalFee }
    )
    return { success: true, data: response.data.data }
  } catch (error: any) {
    console.error('Failed to set VA product fee:', error)
    return {
      success: false,
      message: error.response?.data?.message || error.message || 'Gagal menyimpan fee produk VA',
    }
  }
}

export async function removeUserVaProductFee(userId: string, productId: string) {
  try {
    await apiServer.delete(`/v1/users/${userId}/va-product-fees/${productId}`)
    return { success: true }
  } catch (error: any) {
    console.error('Failed to remove VA product fee:', error)
    return {
      success: false,
      message: error.response?.data?.message || error.message || 'Gagal menghapus fee produk VA',
    }
  }
}

export async function getUserDisburseAcquirerFees(userId: string) {
  try {
    const response = await apiServer.get<ApiResponse<UserDisburseAcquirerFee[]>>(
      `/v1/users/${userId}/disburse-acquirer-fees`
    )
    return { success: true, data: response.data.data }
  } catch (error: any) {
    console.error('Failed to load disbursement acquirer fees:', error)
    return {
      success: false,
      data: [] as UserDisburseAcquirerFee[],
      message: error.response?.data?.message || error.message || 'Gagal memuat fee disbursement',
    }
  }
}

export async function getAvailableDisburseAcquirers(page = 1, search = '') {
  try {
    const response = await apiServer.get<ApiResponse<DisburseAcquirer[]>>('/v1/disburse-acquirers', {
      params: { page, limit: 10, search: search || undefined, status: true },
    })
    return { success: true, data: response.data.data, meta: response.data.meta ?? null }
  } catch (error: any) {
    console.error('Failed to load disbursement acquirers:', error)
    return {
      success: false,
      data: [] as DisburseAcquirer[],
      meta: null,
      message: error.response?.data?.message || error.message || 'Gagal memuat acquirer disbursement',
    }
  }
}

export async function setUserDisburseAcquirerFee(userId: string, acquirerId: string, additionalFee: number) {
  try {
    await apiServer.put(`/v1/users/${userId}/disburse-acquirer-fees/${acquirerId}`, {
      additional_fee: additionalFee,
    })
    return { success: true }
  } catch (error: any) {
    console.error('Failed to set disbursement acquirer fee:', error)
    return {
      success: false,
      message: error.response?.data?.message || error.message || 'Gagal menyimpan fee disbursement',
    }
  }
}

export async function removeUserDisburseAcquirerFee(userId: string, acquirerId: string) {
  try {
    await apiServer.delete(`/v1/users/${userId}/disburse-acquirer-fees/${acquirerId}`)
    return { success: true }
  } catch (error: any) {
    console.error('Failed to remove disbursement acquirer fee:', error)
    return {
      success: false,
      message: error.response?.data?.message || error.message || 'Gagal menghapus fee disbursement',
    }
  }
}

export async function updateUserBalance(userId: string, payload: UpdateBalancePayload) {
  try {
    const response = await apiServer.patch(`/v1/balance/users/${userId}`, payload)
    return { success: true, message: response.data.message || 'Balance updated successfully' }
  } catch (error: any) {
    console.error('Failed to update balance:', error)
    return {
      success: false,
      message: error.response?.data?.message || error.message || 'Failed to update balance',
    }
  }
}

export interface FetchBalanceHistoryResult {
  success: boolean
  data: BalanceHistory[]
  meta: PaginationMeta | null
  message?: string
}

export async function fetchUserBalanceHistories(
  userId: string,
  startDate: string,
  endDate: string,
  page: number = 1,
  limit: number = 10
): Promise<FetchBalanceHistoryResult> {
  if (!startDate || !endDate) {
    return { success: true, data: [], meta: null }
  }

  try {
    const params = new URLSearchParams({
      limit: limit.toString(),
      page: page.toString(),
      start_date: startDate,
      end_date: endDate,
      type: 'USER',
    })

    const response = await apiServer.get<ApiResponse<BalanceHistory[]>>(
      `/v1/balance/users/${userId}/histories?${params.toString()}`
    )

    return {
      success: true,
      data: response.data.data || [],
      meta: response.data.meta || null,
    }
  } catch (error: any) {
    console.error('Failed to fetch balance histories:', error)
    return {
      success: false,
      data: [],
      meta: null,
      message: error.response?.data?.message || error.message || 'Failed to fetch balance histories',
    }
  }
}

export async function fetchUserBalanceDetail(userId: string, gatewayCode: string) {
  try {
    const params = new URLSearchParams({
      id: userId,
      type: 'USER',
      gateway_code: gatewayCode,
    })
    const response = await apiServer.get<VABalanceDetailResponse>(
      `/v1/balance/users/${userId}?${params.toString()}`
    )
    return { success: true, data: response.data.data }
  } catch (error: any) {
    console.error('Failed to fetch user balance detail:', error)
    return {
      success: false,
      message: error.response?.data?.message || error.message || 'Failed to fetch user balance detail',
    }
  }
}

export async function updateUserVABalance(userId: string, payload: UpdateVABalancePayload) {
  try {
    const response = await apiServer.patch(`/v1/balance/users/${userId}`, payload)
    return { success: true, message: response.data.message || 'VA Balance updated successfully' }
  } catch (error: any) {
    console.error('Failed to update VA balance:', error)
    return {
      success: false,
      message: error.response?.data?.message || error.message || 'Failed to update VA balance',
    }
  }
}

export async function fetchUserVABalanceHistories(
  userId: string,
  startDate: string,
  endDate: string,
  page: number = 1,
  limit: number = 10
): Promise<FetchBalanceHistoryResult> {
  if (!startDate || !endDate) {
    return { success: true, data: [], meta: null }
  }

  try {
    const params = new URLSearchParams({
      limit: limit.toString(),
      page: page.toString(),
      start_date: startDate,
      end_date: endDate,
    })

    const response = await apiServer.get<ApiResponse<BalanceHistory[]>>(
      `/v1/va-balances/user/${userId}/histories?${params.toString()}`
    )

    return {
      success: true,
      data: response.data.data || [],
      meta: response.data.meta || null,
    }
  } catch (error: any) {
    console.error('Failed to fetch VA balance histories:', error)
    return {
      success: false,
      data: [],
      meta: null,
      message: error.response?.data?.message || error.message || 'Failed to fetch VA balance histories',
    }
  }
}

export async function fetchVABalanceDetail(userId: string, gatewayCode: string) {
  try {
    const params = new URLSearchParams({
      id: userId,
      type: 'VA',
      gateway_code: gatewayCode,
    })
    const response = await apiServer.get<VABalanceDetailResponse>(
      `/v1/balance/users/${userId}?${params.toString()}`
    )
    return { success: true, data: response.data.data }
  } catch (error: any) {
    console.error('Failed to fetch VA balance detail:', error)
    return {
      success: false,
      message: error.response?.data?.message || error.message || 'Failed to fetch VA balance detail',
    }
  }
}

export async function updateVAProduct(code: string, payload: { is_closed_amount: boolean; fee_amount: number }) {
  try {
    const response = await apiServer.patch(`/v1/admin/va-products/code/${code}`, payload)
    return { success: true, message: response.data.message || 'Product updated successfully' }
  } catch (error: any) {
    console.error('Failed to update VA product:', error)
    return {
      success: false,
      message: error.response?.data?.message || error.message || 'Failed to update VA product',
    }
  }
}

import {
  QrisMerchantFeeRule,
  CreateQrisMerchantFeeRulePayload,
  UpdateQrisMerchantFeeRulePayload,
  QrisTransactionFee,
  QrisTransactionFeeQueryParams,
} from '@/types/qris-fee.type'
import { Acquirer } from '@/types/acquirer.type'
import { revalidatePath } from 'next/cache'

export async function fetchQrisAcquirers(search?: string): Promise<{ success: boolean; data: Acquirer[]; message?: string }> {
  try {
    const response = await apiServer.get<ApiResponse<Acquirer[]>>('/v1/acquirers', {
      params: {
        limit: 10,
        is_status: true,
        ...(search?.trim() ? { search: search.trim() } : {}),
      },
    })
    const data = Array.isArray(response.data?.data) ? response.data.data : Array.isArray(response.data) ? response.data : []
    return { success: true, data }
  } catch (error: any) {
    console.error('Failed to fetch QRIS acquirers:', error)
    return {
      success: false,
      data: [],
      message: error.response?.data?.message || error.message || 'Failed to fetch QRIS acquirers',
    }
  }
}

export async function fetchMerchantFeeRules(
  userId: string
): Promise<{ success: boolean; data: QrisMerchantFeeRule[]; message?: string }> {
  try {
    const response = await apiServer.get<ApiResponse<QrisMerchantFeeRule[]>>(`/v1/qris/merchant-fee-rules/${userId}`)
    const data = Array.isArray(response.data?.data) ? response.data.data : Array.isArray(response.data) ? (response.data as any) : []
    return { success: true, data }
  } catch (error: any) {
    console.error('Failed to fetch merchant fee rules:', error)
    return {
      success: false,
      data: [],
      message: error.response?.data?.message || error.message || 'Failed to fetch merchant fee rules',
    }
  }
}

export async function createMerchantFeeRule(
  userId: string,
  payload: CreateQrisMerchantFeeRulePayload
): Promise<{ success: boolean; message?: string }> {
  try {
    const body = {
      provider: payload.provider,
      threshold_amount: Number(payload.threshold_amount),
      rate_lte_pct: Number(payload.rate_lte_pct),
      rate_gt_pct: Number(payload.rate_gt_pct),
      effective_from: payload.effective_from,
      effective_to: payload.effective_to,
    }
    await apiServer.post(`/v1/qris/merchant-fee-rules/${userId}`, body)
    revalidatePath(`/dashboard/users/${userId}`)
    return { success: true, message: 'Fee rule created successfully' }
  } catch (error: any) {
    console.error('Failed to create merchant fee rule:', error)
    const rawMsg = error.response?.data?.message || error.message || 'Failed to create fee rule'
    const message = Array.isArray(rawMsg) ? rawMsg.join(', ') : rawMsg
    return { success: false, message }
  }
}

export async function updateMerchantFeeRule(
  userId: string,
  payload: UpdateQrisMerchantFeeRulePayload
): Promise<{ success: boolean; message?: string }> {
  try {
    const body = {
      provider: payload.provider,
      threshold_amount: Number(payload.threshold_amount),
      rate_lte_pct: Number(payload.rate_lte_pct),
      rate_gt_pct: Number(payload.rate_gt_pct),
      effective_from: payload.effective_from,
      effective_to: payload.effective_to,
    }

    try {
      await apiServer.put(`/v1/qris/merchant-fee-rules/${userId}`, body)
    } catch (putErr: any) {
      if ((putErr?.response?.status === 404 || putErr?.response?.status === 405) && payload.id) {
        await apiServer.put(`/v1/qris/merchant-fee-rules/${userId}/${payload.id}`, body)
      } else {
        throw putErr
      }
    }

    revalidatePath(`/dashboard/users/${userId}`)
    return { success: true, message: 'Fee rule updated successfully' }
  } catch (error: any) {
    console.error('Failed to update merchant fee rule:', error)
    const rawMsg = error.response?.data?.message || error.message || 'Failed to update fee rule'
    const message = Array.isArray(rawMsg) ? rawMsg.join(', ') : rawMsg
    return { success: false, message }
  }
}

export interface FetchQrisTransactionFeesResult {
  success: boolean
  data: QrisTransactionFee[]
  meta: PaginationMeta | null
  message?: string
}

export async function fetchQrisTransactionFees(
  userId: string,
  params: QrisTransactionFeeQueryParams
): Promise<FetchQrisTransactionFeesResult> {
  try {
    const queryParams: Record<string, string> = {
      page: (params.page || 1).toString(),
      limit: (params.limit || 20).toString(),
    }

    if (params.date_from) {
      queryParams.date_from = params.date_from
    }
    if (params.date_to) {
      queryParams.date_to = params.date_to
    }
    if (params.provider) {
      queryParams.provider = params.provider
    }
    if (params.status) {
      queryParams.status = params.status
    }

    const response = await apiServer.get<ApiResponse<QrisTransactionFee[]>>(
      `/v1/qris/transaction-fees/${userId}`,
      { params: queryParams }
    )

    const data = Array.isArray(response.data?.data)
      ? response.data.data
      : Array.isArray(response.data)
      ? (response.data as any)
      : []

    return {
      success: true,
      data,
      meta: response.data?.meta || null,
    }
  } catch (error: any) {
    console.error('Failed to fetch QRIS transaction fees:', error)
    const rawMsg = error.response?.data?.message || error.message || 'Failed to fetch transaction fees'
    const message = Array.isArray(rawMsg) ? rawMsg.join(', ') : rawMsg
    return {
      success: false,
      data: [],
      meta: null,
      message,
    }
  }
}
