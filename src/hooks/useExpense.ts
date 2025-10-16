import { useState, useCallback } from 'react';
import { Expense } from '../types/expense';
import * as api from '../services/apiExpense';

export const useExpense = (tripId: number) => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getExpenses(tripId);
      setExpenses(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch expenses');
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  const addExpense = useCallback(async (expenseData: Omit<Expense, 'expenseId' | 'createdDate'>) => {
    setLoading(true);
    setError(null);
    try {
      const newExpense = await api.addExpense(tripId, expenseData);
      setExpenses(prev => [...prev, newExpense]);
      return newExpense;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add expense');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  const updateExpense = useCallback(async (expenseId: number, expenseData: Partial<Expense>) => {
    setLoading(true);
    setError(null);
    try {
      const updatedExpense = await api.updateExpense(expenseId, expenseData);
      setExpenses(prev => prev.map(exp => exp.expenseId === expenseId ? updatedExpense : exp));
      return updatedExpense;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update expense');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteExpense = useCallback(async (expenseId: number) => {
    setLoading(true);
    setError(null);
    try {
      await api.deleteExpense(expenseId);
      setExpenses(prev => prev.filter(exp => exp.expenseId !== expenseId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete expense');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    expenses,
    loading,
    error,
    fetchExpenses,
    addExpense,
    updateExpense,
    deleteExpense
  };
};
