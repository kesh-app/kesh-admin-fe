import { ApiResponse } from "./api.type";

export interface QrisMerchantFeeRule {
  id?: string;
  user_id?: string;
  provider: string;
  threshold_amount: number | string;
  rate_lte_pct: number | string;
  rate_gt_pct: number | string;
  effective_from: string;
  effective_to: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateQrisMerchantFeeRulePayload {
  provider: string;
  threshold_amount: number;
  rate_lte_pct: number;
  rate_gt_pct: number;
  effective_from: string;
  effective_to: string;
}

export interface UpdateQrisMerchantFeeRulePayload extends CreateQrisMerchantFeeRulePayload {
  id?: string;
}

export type QrisFeeStatus = "PENDING" | "SETTLED" | "FAILED";

export interface QrisTransactionFee {
  id: string;
  user_id: string;
  qris_transaction_id: string;
  provider: string;
  partner_reference_no: string;
  transaction_date: string;
  transaction_status: string;
  transaction_amount: string | number;
  applied_rate_pct: string | number;
  fee_amount: string | number;
  status: QrisFeeStatus;
  settled_date: string | null;
  additional_info: Record<string, unknown> | null;
  created_at: string;
}

export interface QrisTransactionFeeQueryParams {
  page?: number;
  limit?: number;
  date_from?: string;
  date_to?: string;
  provider?: string;
  status?: QrisFeeStatus | string;
}

export type QrisMerchantFeeRuleListResponse = ApiResponse<QrisMerchantFeeRule[]>;
export type QrisTransactionFeeListResponse = ApiResponse<QrisTransactionFee[]>;
