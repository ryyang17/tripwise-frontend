import React, { useState } from "react";
import { getBudget, addBudget, updateBudget, removeBudget } from "../services/apiBudget";
import type { Budget, CreateBudgetDto, UpdateBudgetDto } from "../types/Budget";

export function useBudget() {
	const [budget, setBudget] = useState<Budget | null>(null);
	const [loading, setLoading] = useState<boolean>(false);
	const [error, setError] = useState<string | null>(null);

	// Fetch budget for a trip
	const fetchBudget = React.useCallback(async (tripId: number) => {
		setLoading(true);
		try {
			const data = await getBudget(tripId);
			setBudget(data);
		} catch (err: any) {
			console.error('fetchBudget error:', err);
			setError(err.message);
		} finally {
			setLoading(false);
		}
	}, []);

	// Add budget to a trip
	const addBudgetHandler = async (tripId: number, budgetData: CreateBudgetDto) => {
		setLoading(true);
		try {
			const newBudget = await addBudget(tripId, budgetData);
			setBudget(newBudget);
			return newBudget;
		} catch (err: any) {
			setError(err.message);
			throw err;
		} finally {
			setLoading(false);
		}
	};

	// Update budget for a trip
	const updateBudgetHandler = async (tripId: number, budgetData: UpdateBudgetDto) => {
		setLoading(true);
		try {
			const updatedBudget = await updateBudget(tripId, budgetData);
			setBudget(updatedBudget);
			return updatedBudget;
		} catch (err: any) {
			setError(err.message);
			throw err;
		} finally {
			setLoading(false);
		}
	};

	// Remove budget from a trip
	const removeBudgetHandler = async (tripId: number) => {
		setLoading(true);
		try {
			await removeBudget(tripId);
			setBudget(null);
		} catch (err: any) {
			setError(err.message);
			throw err;
		} finally {
			setLoading(false);
		}
	};

	return {
		budget,
		loading,
		error,
		fetchBudget,
		addBudget: addBudgetHandler,
		updateBudget: updateBudgetHandler,
		removeBudget: removeBudgetHandler,
	};
}
