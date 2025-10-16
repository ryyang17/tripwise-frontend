import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Receipt, Plus, Edit2, Trash2, DollarSign, Calendar, Tag, ExternalLink, PieChart } from 'lucide-react';
import { useExpense } from '../../hooks/useExpense';

interface ExpenseListProps {
  theme: 'dark' | 'light';
}

const ExpenseList: React.FC<ExpenseListProps> = ({ theme }) => {
  const { id } = useParams();
  const tripId = Number(id);
  const navigate = useNavigate();
  const { expenses, fetchExpenses, deleteExpense, loading } = useExpense(tripId);
  const [categoryTotals, setCategoryTotals] = useState<{ [key: string]: number }>({});
  const [totalExpenses, setTotalExpenses] = useState(0);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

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
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await deleteExpense(expenseId);
      } catch (error) {
        console.error('Failed to delete expense:', error);
      }
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'} min-h-screen`}>
      <div className={`max-w-6xl mx-auto`}>
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              <Receipt className="inline-block mr-2 mb-1" size={32} />
              Expenses
            </h2>
            <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Track and manage your trip expenses
            </p>
          </div>
          <button
            onClick={() => navigate(`/expenses/${tripId}/create`)}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
              theme === 'dark'
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-blue-500 hover:bg-blue-600 text-white'
            }`}
          >
            <Plus size={20} />
            Add Expense
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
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
                        {formatCurrency(expense.amount)}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => navigate(`/expenses/${tripId}/edit/${expense.expenseId}`)}
                        className={`p-2 rounded-lg transition-colors ${
                          theme === 'dark'
                            ? 'hover:bg-slate-700 text-blue-400'
                            : 'hover:bg-gray-100 text-blue-600'
                        }`}
                        title="Edit expense"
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
            onClick={() => navigate('/')}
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
