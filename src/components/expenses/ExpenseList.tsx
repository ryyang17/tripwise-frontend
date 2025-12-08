import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Receipt, Plus, Edit2, Trash2, DollarSign, Calendar, Tag, ExternalLink, PieChart, AlertTriangle, TrendingUp, BarChart3, ArrowRightLeft, Download, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useExpense } from '../../hooks/useExpense';
import { useBudget } from '../../hooks/useBudget';
import { useCurrency } from '../../hooks/useCurrency';
import { PDFExportService } from '../../services/pdfExportService';
import DeleteConfirmationModal from '../common/DeleteConfirmationModal';

interface ExpenseListProps {
  theme: 'dark' | 'light';
}

const ExpenseList: React.FC<ExpenseListProps> = ({ theme }) => {
  const { id } = useParams();
  const tripId = Number(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = user?.userId;
  const { expenses, fetchExpenses, deleteExpense, loading } = useExpense(tripId);
  const { budget, fetchBudget } = useBudget();
  const { preferredCurrency, formatCurrency: formatCurrencyAmount } = useCurrency();
  const [categoryTotals, setCategoryTotals] = useState<{ [key: string]: number }>({});
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [viewMode, setViewMode] = useState<'list' | 'charts'>('list');
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; expenseId?: number; description?: string }>({ isOpen: false });

  useEffect(() => {
    fetchExpenses();
    fetchBudget(tripId);
  }, [fetchExpenses, fetchBudget, tripId]);

  useEffect(() => {
    // Calculate totals by category
    const totals: { [key: string]: number } = {};
    let total = 0;
    expenses.forEach(expense => {
      const categoryName = expense.category.categoryName;
      totals[categoryName] = (totals[categoryName] || 0) + expense.amount;
      total += expense.amount;
    });
    setCategoryTotals(totals);
    setTotalExpenses(total);
  }, [expenses]);

  const handleDelete = async (expenseId: number) => {
    const expense = expenses.find(e => e.expenseId === expenseId);
    setDeleteModal({
      isOpen: true,
      expenseId,
      description: expense?.description || 'this expense'
    });
  };

  const confirmDelete = async () => {
    if (deleteModal.expenseId) {
      try {
        await deleteExpense(deleteModal.expenseId);
        setDeleteModal({ isOpen: false });
      } catch (error) {
        console.error('Failed to delete expense:', error);
      }
    }
  };

  const handleExportBudgetToPDF = async () => {
    try {
      if (!budget) {
        alert('No budget found for this trip');
        return;
      }
      await PDFExportService.exportBudgetToPDF(budget, expenses, preferredCurrency);
    } catch (error) {
      console.error('Error exporting budget to PDF:', error);
      alert('Failed to export budget to PDF. Please try again.');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number, currencyCode?: string) => {
    const currency = currencyCode || preferredCurrency;
    return formatCurrencyAmount(amount, currency);
  };

  // Get category colors
  const getCategoryColor = (index: number) => {
    const colors = [
      { bg: 'bg-blue-500', border: 'border-blue-500' },
      { bg: 'bg-green-500', border: 'border-green-500' },
      { bg: 'bg-yellow-500', border: 'border-yellow-500' },
      { bg: 'bg-red-500', border: 'border-red-500' },
      { bg: 'bg-purple-500', border: 'border-purple-500' },
      { bg: 'bg-pink-500', border: 'border-pink-500' },
      { bg: 'bg-indigo-500', border: 'border-indigo-500' },
      { bg: 'bg-orange-500', border: 'border-orange-500' },
    ];
    return colors[index % colors.length];
  };

  // Calculate category percentages
  const categoryPercentages = Object.entries(categoryTotals).map(([category, amount], index) => ({
    category,
    amount,
    percentage: (amount / totalExpenses) * 100,
    color: getCategoryColor(index)
  }));

  return (
    <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'} min-h-screen`}>
      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        title="Delete Expense"
        message={`Are you sure you want to delete "${deleteModal.description}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        isDangerous={true}
        theme={theme}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteModal({ isOpen: false })}
      />
      <div className={`max-w-6xl mx-auto`}>
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h2 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              <Receipt className="inline-block mr-2 mb-1" size={32} />
              Expenses Overview
            </h2>
            <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Track and analyze your trip expenses
            </p>
          </div>
          <div className="flex gap-3">
            <div className={`flex rounded-lg overflow-hidden border ${theme === 'dark' ? 'border-slate-600' : 'border-gray-300'}`}>
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  viewMode === 'list'
                    ? theme === 'dark'
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-500 text-white'
                    : theme === 'dark'
                    ? 'bg-slate-800 text-gray-300 hover:bg-slate-700'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                List View
              </button>
              <button
                onClick={() => setViewMode('charts')}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  viewMode === 'charts'
                    ? theme === 'dark'
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-500 text-white'
                    : theme === 'dark'
                    ? 'bg-slate-800 text-gray-300 hover:bg-slate-700'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                <PieChart className="inline-block mr-1 mb-0.5" size={16} />
                Charts
              </button>
            </div>
            <button
              onClick={() => navigate(`/trips/${tripId}/participants`)}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                theme === 'dark'
                  ? 'bg-gray-600 hover:bg-gray-700 text-white'
                  : 'bg-gray-500 hover:bg-gray-600 text-white'
              }`}
            >
              <Users size={20} />
              Manage Participants
            </button>
            <button
              onClick={handleExportBudgetToPDF}
              className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors ${
                theme === 'dark'
                  ? 'bg-purple-600 hover:bg-purple-700 text-white'
                  : 'bg-purple-500 hover:bg-purple-600 text-white'
              }`}
            >
              <Download size={16} />
              Export PDF
            </button>
            <button
              onClick={() => navigate(`/expenses/${tripId}/create`)}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                theme === 'dark'
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-blue-500 hover:bg-blue-600 text-white'
              }`}
            >
              <Plus size={20} />
              Personal Expense
            </button>
            <button
              onClick={() => navigate(`/expenses/${tripId}/create-shared`)}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                theme === 'dark'
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              <Users size={20} />
              Shared Expense
            </button>
          </div>
        </div>

        {/* Overspending Alert */}
        {budget && totalExpenses > budget.totalBudget && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 dark:bg-red-900 dark:bg-opacity-20 border-l-4 border-red-500">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-red-500" size={24} />
              <div>
                <h4 className={`font-semibold ${theme === 'dark' ? 'text-red-300' : 'text-red-800'}`}>
                  Budget Exceeded!
                </h4>
                <p className={`text-sm ${theme === 'dark' ? 'text-red-200' : 'text-red-700'}`}>
                  You've spent {formatCurrency(totalExpenses - budget.totalBudget)} more than your budget of {formatCurrency(budget.totalBudget)}.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Near Budget Warning */}
        {budget && totalExpenses > budget.totalBudget * 0.8 && totalExpenses <= budget.totalBudget && (
          <div className="mb-6 p-4 rounded-lg bg-yellow-50 dark:bg-yellow-900 dark:bg-opacity-20 border-l-4 border-yellow-500">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-yellow-500" size={24} />
              <div>
                <h4 className={`font-semibold ${theme === 'dark' ? 'text-yellow-300' : 'text-yellow-800'}`}>
                  Approaching Budget Limit
                </h4>
                <p className={`text-sm ${theme === 'dark' ? 'text-yellow-200' : 'text-yellow-700'}`}>
                  You've used {((totalExpenses / budget.totalBudget) * 100).toFixed(1)}% of your budget. Only {formatCurrency(budget.totalBudget - totalExpenses)} remaining.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* No Budget Warning */}
        {!budget && expenses.length > 0 && (
          <div className="mb-6 p-4 rounded-lg bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20 border-l-4 border-blue-500">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-blue-500" size={24} />
              <div>
                <h4 className={`font-semibold ${theme === 'dark' ? 'text-blue-300' : 'text-blue-800'}`}>
                  No Budget Set
                </h4>
                <p className={`text-sm ${theme === 'dark' ? 'text-blue-200' : 'text-blue-700'}`}>
                  Set a budget for this trip to track your spending.{' '}
                  <button
                    onClick={() => navigate(`/budget/create/${tripId}`)}
                    className="underline font-semibold hover:no-underline"
                  >
                    Create Budget
                  </button>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Total Expenses Card */}
          <div className={`p-6 rounded-xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Total Expenses
              </h3>
              <DollarSign className={theme === 'dark' ? 'text-green-400' : 'text-green-600'} size={24} />
            </div>
            <p className={`text-3xl font-bold ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
              {formatCurrency(totalExpenses)}
            </p>
            <p className={`text-sm mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'}
            </p>
          </div>

          {/* Budget Comparison Card */}
          {budget && (
            <div className={`p-6 rounded-xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Budget Status
                </h3>
                {totalExpenses > budget.totalBudget ? (
                  <AlertTriangle className="text-red-500" size={24} />
                ) : (
                  <TrendingUp className="text-green-500" size={24} />
                )}
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Budget:
                  </span>
                  <span className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {formatCurrency(budget.totalBudget)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Spent:
                  </span>
                  <span className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {formatCurrency(totalExpenses)}
                  </span>
                </div>
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between items-center">
                    <span className={`text-sm font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      {totalExpenses > budget.totalBudget ? 'Over Budget:' : 'Remaining:'}
                    </span>
                    <span className={`text-lg font-bold ${
                      totalExpenses > budget.totalBudget
                        ? 'text-red-500'
                        : theme === 'dark' ? 'text-green-400' : 'text-green-600'
                    }`}>
                      {formatCurrency(Math.abs(budget.totalBudget - totalExpenses))}
                    </span>
                  </div>
                </div>
                {/* Progress Bar */}
                <div className="mt-4">
                  <div className={`h-2 rounded-full ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`}>
                    <div
                      className={`h-2 rounded-full transition-all ${
                        totalExpenses > budget.totalBudget
                          ? 'bg-red-500'
                          : totalExpenses > budget.totalBudget * 0.8
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min((totalExpenses / budget.totalBudget) * 100, 100)}%` }}
                    />
                  </div>
                  <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                    {((totalExpenses / budget.totalBudget) * 100).toFixed(1)}% of budget used
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Category Breakdown Card */}
          <div className={`p-6 rounded-xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                By Category
              </h3>
              <PieChart className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} size={24} />
            </div>
            <div className="space-y-2">
              {Object.entries(categoryTotals).map(([category, amount]) => (
                <div key={category} className="flex justify-between items-center">
                  <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    {category}
                  </span>
                  <span className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {formatCurrency(amount)}
                  </span>
                </div>
              ))}
              {Object.keys(categoryTotals).length === 0 && (
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  No expenses yet
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Enhanced Category Visualization with Bar Charts */}
        {viewMode === 'charts' && categoryPercentages.length > 0 && (
          <div className={`p-6 rounded-xl shadow-lg mb-8 ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
            <h3 className={`text-xl font-semibold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              <BarChart3 className="inline-block mr-2 mb-1" size={24} />
              Spending Breakdown by Category
            </h3>
            <div className="space-y-6">
              {categoryPercentages.sort((a, b) => b.amount - a.amount).map(({ category, amount, percentage, color }) => (
                <div key={category} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded ${color.bg}`}></div>
                      <span className={`font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        {category}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        {percentage.toFixed(1)}%
                      </span>
                      <span className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {formatCurrency(amount)}
                      </span>
                    </div>
                  </div>
                  {/* Bar Chart */}
                  <div className={`h-8 rounded-lg ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'} overflow-hidden`}>
                    <div
                      className={`h-full ${color.bg} transition-all duration-700 ease-out flex items-center justify-end pr-3`}
                      style={{ width: `${percentage}%` }}
                    >
                      {percentage > 15 && (
                        <span className="text-white text-xs font-semibold">{percentage.toFixed(0)}%</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Visual Summary */}
            <div className="mt-8 pt-6 border-t">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                    {Object.keys(categoryTotals).length}
                  </p>
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Categories</p>
                </div>
                <div>
                  <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                    {formatCurrency(totalExpenses)}
                  </p>
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Total Spent</p>
                </div>
                <div>
                  <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
                    {formatCurrency(totalExpenses / expenses.length || 0)}
                  </p>
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Avg / Expense</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Expenses List */}
        {loading ? (
          <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Loading expenses...
          </div>
        ) : expenses.length === 0 ? (
          <div className={`text-center py-12 rounded-xl ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} shadow-lg`}>
            <Receipt className={`mx-auto mb-4 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`} size={48} />
            <p className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              No expenses recorded yet
            </p>
            <p className={`text-sm mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Start tracking your trip expenses by adding your first expense
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {expenses.map((expense) => (
              <div
                key={expense.expenseId}
                className={`p-6 rounded-xl shadow-lg ${
                  theme === 'dark' ? 'bg-slate-800' : 'bg-white'
                } hover:shadow-xl transition-shadow`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {expense.description}
                      </h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          theme === 'dark'
                            ? 'bg-blue-900 text-blue-200'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        <Tag className="inline-block mr-1 mb-0.5" size={12} />
                        {expense.category.categoryName}
                      </span>
                      {(expense.isSharedExpense === true || 
                        (expense.paidById !== null && expense.paidById !== undefined && expense.paidById > 0) || 
                        (expense.splitWith !== null && expense.splitWith !== undefined && 
                         Array.isArray(expense.splitWith) && expense.splitWith.length > 0)) && (
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            theme === 'dark'
                              ? 'bg-green-900 text-green-200'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          <Users className="inline-block mr-1 mb-0.5" size={12} />
                          Shared
                        </span>
                      )}
                    </div>

                    <div className={`flex flex-wrap gap-4 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      <div className="flex items-center gap-1">
                        <Calendar size={16} />
                        {formatDate(expense.expenseDate)}
                      </div>
                      {expense.receiptUrl && (
                        <a
                          href={expense.receiptUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`flex items-center gap-1 hover:underline ${
                            theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                          }`}
                        >
                          <ExternalLink size={16} />
                          View Receipt
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                        {formatCurrency(expense.amount, preferredCurrency)}
                      </p>
                      {expense.currency && expense.currency !== preferredCurrency && expense.originalAmount && (
                        <div className={`text-sm mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          <div className="flex items-center gap-1">
                            <ArrowRightLeft size={12} />
                            <span>
                              {formatCurrency(expense.originalAmount, expense.currency)}
                            </span>
                          </div>
                          <p className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                            Original in {expense.currency}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          // Check multiple indicators for shared expense
                          const isShared = expense.isSharedExpense || 
                                         expense.paidById !== undefined || 
                                         expense.splitWith !== undefined;
                          const editRoute = isShared 
                            ? `/expenses/${tripId}/edit-shared/${expense.expenseId}`
                            : `/expenses/${tripId}/edit/${expense.expenseId}`;
                          
                          navigate(editRoute);
                        }}
                        className={`p-2 rounded-lg transition-colors ${
                          theme === 'dark'
                            ? 'hover:bg-slate-700 text-blue-400'
                            : 'hover:bg-gray-100 text-blue-600'
                        }`}
                        title={
                          expense.isSharedExpense || expense.paidById !== undefined || expense.splitWith !== undefined
                            ? "Edit shared expense" 
                            : "Edit expense"
                        }
                      >
                        <Edit2 size={20} />
                      </button>
                      <button
                        onClick={() => handleDelete(expense.expenseId)}
                        className={`p-2 rounded-lg transition-colors ${
                          theme === 'dark'
                            ? 'hover:bg-slate-700 text-red-400'
                            : 'hover:bg-gray-100 text-red-600'
                        }`}
                        title="Delete expense"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Back Button */}
        <div className="mt-8">
          <button
            onClick={() => navigate(`/dashboard`)}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              theme === 'dark'
                ? 'border border-slate-600 text-gray-300 hover:bg-slate-700'
                : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExpenseList;
