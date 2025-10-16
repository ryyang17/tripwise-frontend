
export interface ExpenseCategory {
  categoryId: number;
  categoryName: string;
  categoryDescription?: string;
  isActive: boolean;
  createdDate: string; // LocalDateTime as ISO string
}
