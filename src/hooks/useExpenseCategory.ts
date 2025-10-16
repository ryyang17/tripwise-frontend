import { useState, useCallback } from 'react';
import { ExpenseCategory } from '../types/ExpenseCategory';
import * as api from '../services/apiExpenseCategory';

export const useExpenseCategory = () => {
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getAllCategories();
      setCategories(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch categories');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchActiveCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getActiveCategories();
      setCategories(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch active categories');
    } finally {
      setLoading(false);
    }
  }, []);

  const createCategory = useCallback(async (category: Omit<ExpenseCategory, 'categoryId' | 'createdDate'>) => {
    setLoading(true);
    setError(null);
    try {
      const newCategory = await api.createCategory(category);
      setCategories(prev => [...prev, newCategory]);
      return newCategory;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create category');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateCategory = useCallback(async (id: number, categoryDetails: Partial<ExpenseCategory>) => {
    setLoading(true);
    setError(null);
    try {
      const updatedCategory = await api.updateCategory(id, categoryDetails);
      setCategories(prev => prev.map(cat => cat.categoryId === id ? updatedCategory : cat));
      return updatedCategory;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update category');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deactivateCategory = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      await api.deactivateCategory(id);
      setCategories(prev => prev.map(cat => cat.categoryId === id ? { ...cat, isActive: false } : cat));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to deactivate category');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    categories,
    loading,
    error,
    fetchCategories,
    fetchActiveCategories,
    createCategory,
    updateCategory,
    deactivateCategory
  };
};
