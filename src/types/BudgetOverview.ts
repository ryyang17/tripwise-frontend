export interface Budget {
  budgetId: number;
  tripId: number;
  totalBudget: number;
  currency: string;
  createdDate: string;
  categories?: { name: string; spent: number }[];
}

export interface CreateBudgetDto {
  totalBudget: number;
  currency: string;
}

export interface UpdateBudgetDto {
  totalBudget?: number;
  currency?: string;
}