import React, { useState } from 'react';
import { DollarSign, PieChart, TrendingUp, Edit3, Trash2, Plus } from 'lucide-react';

const BudgetManager = ({ trip, theme, budgets, setBudgets }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [newCategory, setNewCategory] = useState({ name: '', allocated: 0, spent: 0 });
  const [newExpense, setNewExpense] = useState({ 
    categoryName: '',
    amount: 0,
    description: ''
  });

  const currentBudget = budgets.find(b => b.tripId === trip.id) || {
    id: Date.now(),
    tripId: trip.id,
    totalBudget: 0,
    currency: 'EUR',
    categories: [],
    notes: '',
    lastUpdated: new Date().toISOString().split('T')[0]
  };

  const handleUpdateBudget = () => {
    const updatedBudgets = budgets.map(b => 
      b.tripId === editingBudget.tripId ? editingBudget : b
    );
    setBudgets(updatedBudgets);
    setIsEditing(false);
    setEditingBudget(null);
  };

  const handleAddCategory = () => {
    if (newCategory.name && newCategory.allocated >= 0) {
      setEditingBudget({
        ...editingBudget,
        categories: [...editingBudget.categories, { ...newCategory, spent: 0 }]
      });
      setNewCategory({ name: '', allocated: 0, spent: 0 });
    }
  };

  const handleDeleteBudget = () => {
    const updatedBudgets = budgets.filter(b => b.tripId !== trip.id);
    setBudgets(updatedBudgets);
    setShowDeleteModal(false);
  };

  const handleAddExpense = () => {
    const { categoryName, amount } = newExpense;
    if (!categoryName || amount <= 0) return;

    const updatedBudgets = budgets.map(budget => {
      if (budget.tripId === trip.id) {
        const updatedCategories = budget.categories.map(cat => {
          if (cat.name === categoryName) {
            return {
              ...cat,
              spent: cat.spent + parseFloat(amount)
            };
          }
          return cat;
        });

        return {
          ...budget,
          categories: updatedCategories,
          lastUpdated: new Date().toISOString().split('T')[0]
        };
      }
      return budget;
    });

    setBudgets(updatedBudgets);
    setNewExpense({ categoryName: '', amount: 0, description: '' });
    setShowExpenseModal(false);
  };

  const getTotalSpent = () => {
    return currentBudget.categories.reduce((sum, cat) => sum + (cat.spent || 0), 0);
  };

  const getProgress = () => {
    const total = currentBudget.totalBudget;
    const spent = getTotalSpent();
    return total > 0 ? (spent / total) * 100 : 0;
  };

  const progressColor = () => {
    const progress = getProgress();
    if (progress > 90) return theme === 'dark' ? 'bg-red-600' : 'bg-red-500';
    if (progress > 75) return theme === 'dark' ? 'bg-yellow-600' : 'bg-yellow-500';
    return theme === 'dark' ? 'bg-green-600' : 'bg-green-500';
  };

  if (isEditing) {
    return (
      <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} shadow-lg`}>
        <h3 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
          Edit Budget
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className={`block text-sm font-medium mb-2 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Total Budget
            </label>
            <div className="relative">
              <DollarSign className={`absolute left-3 top-3 w-5 h-5 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`} />
              <input
                type="number"
                value={editingBudget.totalBudget}
                onChange={(e) => setEditingBudget({
                  ...editingBudget,
                  totalBudget: parseFloat(e.target.value) || 0
                })}
                className={`w-full pl-10 pr-4 py-2 rounded-lg ${
                  theme === 'dark'
                    ? 'bg-slate-700 text-white border-slate-600'
                    : 'bg-white text-gray-900 border-gray-300'
                } focus:ring-2 focus:ring-blue-500`}
              />
            </div>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Notes
            </label>
            <textarea
              value={editingBudget.notes}
              onChange={(e) => setEditingBudget({
                ...editingBudget,
                notes: e.target.value
              })}
              className={`w-full px-4 py-2 rounded-lg ${
                theme === 'dark'
                  ? 'bg-slate-700 text-white border-slate-600'
                  : 'bg-white text-gray-900 border-gray-300'
              } focus:ring-2 focus:ring-blue-500`}
              rows="3"
            />
          </div>

          <div className="space-y-4">
            <h4 className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Categories
            </h4>
            {editingBudget.categories.map((category, index) => (
              <div key={index} className="flex gap-4">
                <input
                  type="text"
                  value={category.name}
                  onChange={(e) => {
                    const updatedCategories = [...editingBudget.categories];
                    updatedCategories[index] = {
                      ...category,
                      name: e.target.value
                    };
                    setEditingBudget({
                      ...editingBudget,
                      categories: updatedCategories
                    });
                  }}
                  className={`flex-1 px-4 py-2 rounded-lg ${
                    theme === 'dark'
                      ? 'bg-slate-700 text-white border-slate-600'
                      : 'bg-white text-gray-900 border-gray-300'
                  } focus:ring-2 focus:ring-blue-500`}
                  placeholder="Category name"
                />
                <input
                  type="number"
                  value={category.allocated}
                  onChange={(e) => {
                    const updatedCategories = [...editingBudget.categories];
                    updatedCategories[index] = {
                      ...category,
                      allocated: parseFloat(e.target.value) || 0
                    };
                    setEditingBudget({
                      ...editingBudget,
                      categories: updatedCategories
                    });
                  }}
                  className={`w-32 px-4 py-2 rounded-lg ${
                    theme === 'dark'
                      ? 'bg-slate-700 text-white border-slate-600'
                      : 'bg-white text-gray-900 border-gray-300'
                  } focus:ring-2 focus:ring-blue-500`}
                  placeholder="Budget"
                />
                <button
                  onClick={() => {
                    const updatedCategories = editingBudget.categories.filter((_, i) => i !== index);
                    setEditingBudget({
                      ...editingBudget,
                      categories: updatedCategories
                    });
                  }}
                  className="p-2 text-red-500 hover:text-red-600"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}

            {/* Add new category */}
            <div className="flex gap-4">
              <input
                type="text"
                value={newCategory.name}
                onChange={(e) => setNewCategory({
                  ...newCategory,
                  name: e.target.value
                })}
                className={`flex-1 px-4 py-2 rounded-lg ${
                  theme === 'dark'
                    ? 'bg-slate-700 text-white border-slate-600'
                    : 'bg-white text-gray-900 border-gray-300'
                } focus:ring-2 focus:ring-blue-500`}
                placeholder="New category name"
              />
              <input
                type="number"
                value={newCategory.allocated}
                onChange={(e) => setNewCategory({
                  ...newCategory,
                  allocated: parseFloat(e.target.value) || 0
                })}
                className={`w-32 px-4 py-2 rounded-lg ${
                  theme === 'dark'
                    ? 'bg-slate-700 text-white border-slate-600'
                    : 'bg-white text-gray-900 border-gray-300'
                } focus:ring-2 focus:ring-blue-500`}
                placeholder="Budget"
              />
              <button
                onClick={handleAddCategory}
                className={`p-2 ${
                  theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                } hover:text-blue-500`}
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-4 mt-6">
            <button
              onClick={() => {
                setIsEditing(false);
                setEditingBudget(null);
              }}
              className={`px-4 py-2 rounded-lg ${
                theme === 'dark'
                  ? 'bg-slate-700 text-white hover:bg-slate-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Cancel
            </button>
            <button
              onClick={handleUpdateBudget}
              className={`px-4 py-2 rounded-lg ${
                theme === 'dark'
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              }`}
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} shadow-lg`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
          Budget Overview
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setEditingBudget(currentBudget);
              setIsEditing(true);
            }}
            className={`p-2 rounded-lg ${
              theme === 'dark'
                ? 'bg-slate-700 text-blue-400 hover:bg-slate-600'
                : 'bg-gray-100 text-blue-600 hover:bg-gray-200'
            }`}
          >
            <Edit3 className="w-5 h-5" />
          </button>
          <button
            onClick={() => setShowDeleteModal(true)}
            className={`p-2 rounded-lg ${
              theme === 'dark'
                ? 'bg-slate-700 text-red-400 hover:bg-slate-600'
                : 'bg-gray-100 text-red-600 hover:bg-gray-200'
            }`}
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className={`p-4 rounded-lg ${
          theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'
        }`}>
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className={theme === 'dark' ? 'text-green-400' : 'text-green-500'} />
            <span className={`font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Total Budget
            </span>
          </div>
          <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            {currentBudget.currency} {currentBudget.totalBudget.toLocaleString()}
          </p>
        </div>

        <div className={`p-4 rounded-lg ${
          theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'
        }`}>
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className={theme === 'dark' ? 'text-blue-400' : 'text-blue-500'} />
            <span className={`font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Total Spent
            </span>
          </div>
          <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            {currentBudget.currency} {getTotalSpent().toLocaleString()}
          </p>
        </div>

        <div className={`p-4 rounded-lg ${
          theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'
        }`}>
          <div className="flex items-center gap-3 mb-2">
            <PieChart className={theme === 'dark' ? 'text-purple-400' : 'text-purple-500'} />
            <span className={`font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Progress
            </span>
          </div>
          <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full ${progressColor()} transition-all duration-300`}
              style={{ width: `${Math.min(getProgress(), 100)}%` }}
            ></div>
          </div>
          <p className={`mt-2 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            {getProgress().toFixed(1)}% of budget used
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <h4 className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
          Categories
        </h4>
        {currentBudget.categories.map((category, index) => (
          <div
            key={index}
            className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'}`}
          >
            <div className="flex justify-between items-center mb-2">
              <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {category.name}
              </span>
              <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                {currentBudget.currency} {category.spent.toLocaleString()} / {category.allocated.toLocaleString()}
              </span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full ${
                  (category.spent / category.allocated) > 0.9
                    ? theme === 'dark' ? 'bg-red-600' : 'bg-red-500'
                    : (category.spent / category.allocated) > 0.75
                    ? theme === 'dark' ? 'bg-yellow-600' : 'bg-yellow-500'
                    : theme === 'dark' ? 'bg-green-600' : 'bg-green-500'
                } transition-all duration-300`}
                style={{ width: `${Math.min((category.spent / category.allocated) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      {currentBudget.notes && (
        <div className={`mt-6 p-4 rounded-lg ${
          theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'
        }`}>
          <h4 className={`font-medium mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Notes
          </h4>
          <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
            {currentBudget.notes}
          </p>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-lg p-6 max-w-md w-full`}>
            <h3 className={`text-xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Delete Budget
            </h3>
            <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
              Are you sure you want to delete this budget? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-4 mt-6">
              <button
                onClick={() => setShowDeleteModal(false)}
                className={`px-4 py-2 rounded-lg ${
                  theme === 'dark'
                    ? 'bg-slate-700 text-white hover:bg-slate-600'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteBudget}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Expense Modal */}
      {showExpenseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-lg p-6 max-w-md w-full`}>
            <h3 className={`text-xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Add Expense
            </h3>
            <div className="space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Category
                </label>
                <select
                  value={newExpense.categoryName}
                  onChange={(e) => setNewExpense({
                    ...newExpense,
                    categoryName: e.target.value
                  })}
                  className={`w-full px-4 py-2 rounded-lg ${
                    theme === 'dark'
                      ? 'bg-slate-700 text-white border-slate-600'
                      : 'bg-white text-gray-900 border-gray-300'
                  } focus:ring-2 focus:ring-blue-500`}
                >
                  <option value="">Select a category</option>
                  {currentBudget.categories.map((cat, index) => (
                    <option key={index} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Amount
                </label>
                <input
                  type="number"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({
                    ...newExpense,
                    amount: parseFloat(e.target.value) || 0
                  })}
                  className={`w-full px-4 py-2 rounded-lg ${
                    theme === 'dark'
                      ? 'bg-slate-700 text-white border-slate-600'
                      : 'bg-white text-gray-900 border-gray-300'
                  } focus:ring-2 focus:ring-blue-500`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Description
                </label>
                <textarea
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({
                    ...newExpense,
                    description: e.target.value
                  })}
                  className={`w-full px-4 py-2 rounded-lg ${
                    theme === 'dark'
                      ? 'bg-slate-700 text-white border-slate-600'
                      : 'bg-white text-gray-900 border-gray-300'
                  } focus:ring-2 focus:ring-blue-500`}
                  rows="3"
                />
              </div>
            </div>

            <div className="flex justify-end gap-4 mt-6">
              <button
                onClick={() => setShowExpenseModal(false)}
                className={`px-4 py-2 rounded-lg ${
                  theme === 'dark'
                    ? 'bg-slate-700 text-white hover:bg-slate-600'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={handleAddExpense}
                className={`px-4 py-2 rounded-lg ${
                  theme === 'dark'
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
              >
                Add Expense
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Expense Button */}
      <button
        onClick={() => setShowExpenseModal(true)}
        className={`mt-6 px-4 py-2 rounded-lg flex items-center gap-2 ${
          theme === 'dark'
            ? 'bg-blue-600 text-white hover:bg-blue-700'
            : 'bg-blue-500 text-white hover:bg-blue-600'
        }`}
      >
        <Plus className="w-5 h-5" />
        Add Expense
      </button>
    </div>
  );
};

export default BudgetManager;
