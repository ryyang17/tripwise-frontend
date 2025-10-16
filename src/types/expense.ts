
import { ExpenseCategory } from './ExpenseCategory';

export interface Expense {
	expenseId: number;
	tripId: number;
	description: string;
	amount: number; // BigDecimal mapped to number
	category: ExpenseCategory;
	expenseDate: string; // LocalDate as ISO string
	createdDate: string; // LocalDateTime as ISO string
	receiptUrl: string;
	isValidated: boolean;
}
