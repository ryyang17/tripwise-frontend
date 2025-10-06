export interface Budget {
  budgetId: number;
  tripId: number;
  totalBudget: number;
  currency: string;
  createdDate: string;
}

export interface CreateBudgetDto {
  totalBudget: number;
  currency: string;
}

export interface UpdateBudgetDto {
  totalBudget?: number;
  currency?: string;
}