import { useState } from 'react';
import { Budget, CreateBudgetDto, UpdateBudgetDto } from '../types/BudgetOverview';
import { getBudget, createBudget, updateBudget, deleteBudget } from '../services/apiBudget';

export function useBudget() {
		const [budget, setBudget] = useState<Budget | null>(null);

		const fetchBudget = async (tripId: number) => {
			try {
				const data = await getBudget(tripId);
				if (!data || Object.keys(data).length === 0) {
					setBudget(null);
					return null;
				}
				setBudget(data);
				return data;
			} catch (e) {
				setBudget(null);
				throw e;
			}
		};

		const addBudget = async (tripId: number, budgetData: CreateBudgetDto) => {
			const newBudget = await createBudget(tripId, budgetData);
			setBudget(newBudget);
			return newBudget;
		};

		const updateBudgetItem = async (tripId: number, budgetData: UpdateBudgetDto) => {
			const updated = await updateBudget(tripId, budgetData);
			setBudget(updated);
			return updated;
		};

		const removeBudget = async (tripId: number) => {
			await deleteBudget(tripId);
			setBudget(null);
		};

		return {
			budget,
			fetchBudget,
			addBudget,
			updateBudget: updateBudgetItem,
			removeBudget,
		};
}
