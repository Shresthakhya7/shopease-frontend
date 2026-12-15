import { ApiError } from "./api";

export type StockIssue = {
  productId: string;
  name: string;
  requested: number;
  available: number;
};

export function isStockError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  return (
    (err instanceof ApiError && err.code === "INSUFFICIENT_STOCK") ||
    /insufficient.*stock|out of stock|no longer available/i.test(err.message)
  );
}

// Per-item details, available once the backend sends them (step 5)
export function getStockIssues(err: unknown): StockIssue[] {
  if (err instanceof ApiError && Array.isArray(err.details)) {
    return err.details as StockIssue[];
  }
  return [];
}