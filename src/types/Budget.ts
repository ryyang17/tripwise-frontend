export interface Budget {
  budgetId?: number;
  tripId?: number;
  trip?: {
    tripId: number;
    userId: number;
    tripName: string;
    startDate: string;
    endDate: string;
    destination: string;
    description: string;
    transportation: string | null;
    createdDate: string;
    active: boolean;
  };
  totalBudget: number;
  currency: string;
  createdDate?: string;
  categories?: Array<{ spent: number }>;
}

export interface CreateBudgetDto {
  totalBudget: number;
  currency: string;
}

export interface UpdateBudgetDto {
  totalBudget: number;
  currency: string;
}
