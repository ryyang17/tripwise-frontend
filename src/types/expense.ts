
import { ExpenseCategory } from './ExpenseCategory';

export interface Expense {
	expenseId: number;
	tripId: number;
	description: string;
	amount: number; // Amount in user's preferred currency (converted)
	originalAmount: number; // Original amount in expense's original currency
	currency: string; // Original currency code (e.g., 'USD', 'EUR', 'GBP')
	category: ExpenseCategory;
	expenseDate: string; // LocalDate as ISO string
	createdDate: string; // LocalDateTime as ISO string
	receiptUrl: string;
	isValidated: boolean;
	// Shared expense fields
	paidById?: number; // participant ID who paid
	splitWith?: number[]; // array of participant IDs who share the expense
	splitEvenly?: boolean; // whether to split evenly or use custom splits
	isSharedExpense?: boolean; // flag to indicate if this is a shared expense
	customSplits?: Record<string, number>; // participant ID as key, amount as value
}

// Interface for currency exchange rates
export interface ExchangeRate {
	from: string;
	to: string;
	rate: number;
	lastUpdated: string;
}

// Interface for currency info
export interface Currency {
	code: string;
	name: string;
	symbol: string;
}
