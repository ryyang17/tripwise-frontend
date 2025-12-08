import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tag, Plus, Edit2, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useExpenseCategory } from '../../hooks/useExpenseCategory';
import DeleteConfirmationModal from '../common/DeleteConfirmationModal';

interface CategoryManagerProps {
  theme: 'dark' | 'light';
}

const CategoryManager: React.FC<CategoryManagerProps> = ({ theme }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = user?.userId;
  const { categories, fetchCategories, deactivateCategory, loading } = useExpenseCategory();
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('active');
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; categoryId?: number; categoryName?: string }>({ isOpen: false });

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleDelete = async (id: number, categoryName: string) => {
    setDeleteModal({
      isOpen: true,
      categoryId: id,
      categoryName
    });
  };

  const confirmDelete = async () => {
    if (deleteModal.categoryId) {
      try {
        await deactivateCategory(deleteModal.categoryId);
        fetchCategories();
        setDeleteModal({ isOpen: false });
      } catch (error) {
        console.error('Failed to deactivate category:', error);
      }
    }
  };

  const filteredCategories = categories.filter(cat => {
    if (filter === 'active') return cat.isActive;
    if (filter === 'inactive') return !cat.isActive;
    return true;
  });

  return (
    <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'} min-h-screen`}>
      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        title="Deactivate Category"
        message={`Are you sure you want to deactivate "${deleteModal.categoryName}"? This will prevent it from being used for new expenses.`}
        confirmText="Deactivate"
        cancelText="Cancel"
        isDangerous={false}
        theme={theme}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteModal({ isOpen: false })}
      />
      <div className={`max-w-5xl mx-auto`}>
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              <Tag className="inline-block mr-2 mb-1" size={32} />
              Expense Categories
            </h2>
            <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Manage categories for organizing your expenses
            </p>
          </div>
          <button
            onClick={() => navigate(`/categories/create`)}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
              theme === 'dark'
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-blue-500 hover:bg-blue-600 text-white'
            }`}
          >
            <Plus size={20} />
            Add Category
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? theme === 'dark'
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-500 text-white'
                : theme === 'dark'
                ? 'bg-slate-800 text-gray-300 hover:bg-slate-700'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            All ({categories.length})
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'active'
                ? theme === 'dark'
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-500 text-white'
                : theme === 'dark'
                ? 'bg-slate-800 text-gray-300 hover:bg-slate-700'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Active ({categories.filter(c => c.isActive).length})
          </button>
          <button
            onClick={() => setFilter('inactive')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'inactive'
                ? theme === 'dark'
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-500 text-white'
                : theme === 'dark'
                ? 'bg-slate-800 text-gray-300 hover:bg-slate-700'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Inactive ({categories.filter(c => !c.isActive).length})
          </button>
        </div>

        {/* Categories List */}
        {loading ? (
          <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Loading categories...
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className={`text-center py-12 rounded-xl ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} shadow-lg`}>
            <Tag className={`mx-auto mb-4 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`} size={48} />
            <p className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              {filter === 'active' 
                ? 'No active categories found' 
                : filter === 'inactive'
                ? 'No inactive categories found'
                : 'No categories found'}
            </p>
            <p className={`text-sm mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Create your first category to start organizing expenses
            </p>
            <button
              onClick={() => navigate(`/categories/create`)}
              className={`mt-4 px-6 py-3 rounded-lg font-medium transition-colors ${
                theme === 'dark'
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-blue-500 hover:bg-blue-600 text-white'
              }`}
            >
              Create Category
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCategories.map((category) => (
              <div
                key={category.categoryId}
                className={`p-6 rounded-xl shadow-lg ${
                  theme === 'dark' ? 'bg-slate-800' : 'bg-white'
                } hover:shadow-xl transition-shadow ${
                  !category.isActive ? 'opacity-60' : ''
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Tag className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} size={20} />
                      <h3 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {category.categoryName}
                      </h3>
                      {category.isActive ? (
                        <span title="Active">
                          <ToggleRight className="text-green-500" size={24} />
                        </span>
                      ) : (
                        <span title="Inactive">
                          <ToggleLeft className="text-gray-400" size={24} />
                        </span>
                      )}
                    </div>

                    {category.categoryDescription && (
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        {category.categoryDescription}
                      </p>
                    )}

                    <p className={`text-xs mt-2 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                      Created: {new Date(category.createdDate).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => navigate(`/categories/edit/${category.categoryId}`)}
                      className={`p-2 rounded-lg transition-colors ${
                        theme === 'dark'
                          ? 'hover:bg-slate-700 text-blue-400'
                          : 'hover:bg-gray-100 text-blue-600'
                      }`}
                      title="Edit category"
                    >
                      <Edit2 size={20} />
                    </button>
                    {category.isActive && (
                      <button
                        onClick={() => handleDelete(category.categoryId, category.categoryName)}
                        className={`p-2 rounded-lg transition-colors ${
                          theme === 'dark'
                            ? 'hover:bg-slate-700 text-red-400'
                            : 'hover:bg-gray-100 text-red-600'
                        }`}
                        title="Deactivate category"
                      >
                        <Trash2 size={20} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Info Box */}
        <div className={`mt-8 p-4 rounded-lg ${theme === 'dark' ? 'bg-blue-900 bg-opacity-20' : 'bg-blue-50'}`}>
          <p className={`text-sm ${theme === 'dark' ? 'text-blue-300' : 'text-blue-800'}`}>
            <strong>💡 Tip:</strong> Create categories like "Food", "Transportation", "Accommodation", "Activities", 
            "Shopping", etc. to organize your trip expenses effectively.
          </p>
        </div>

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

export default CategoryManager;
