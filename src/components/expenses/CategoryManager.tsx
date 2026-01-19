import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tag, Plus, Edit2, Trash2, ToggleLeft, ToggleRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useExpenseCategory } from '../../hooks/useExpenseCategory';
import DeleteConfirmationModal from '../common/DeleteConfirmationModal';

interface CategoryManagerProps {
  theme: 'dark' | 'light';
}

const CategoryManager: React.FC<CategoryManagerProps> = ({ theme }) => {
  const navigate = useNavigate();
  useAuth();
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
    <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-[var(--dark-bg)]' : 'bg-[var(--page-gradient)]'} py-12`}>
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
      <div className="w-full max-w-5xl mx-auto p-8 rounded-2xl shadow-lg" style={{ background: theme === 'dark' ? 'var(--dark-bg-secondary)' : 'var(--surface-color)', border: `1.5px solid ${theme === 'dark' ? 'var(--dark-border)' : 'var(--border-color)'}`, marginTop: 32, marginBottom: 32 }}>
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div style={{ background: 'linear-gradient(135deg, #faa935 0%, #f59520 100%)', borderRadius: '12px', padding: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(250, 169, 53, 0.18)' }}>
              <Tag size={32} color="#fff" />
            </div>
            <div>
              <h2 className="text-3xl font-bold mb-1" style={{ color: theme === 'dark' ? '#fff' : 'var(--heading-color)' }}>Expense Categories</h2>
              <p className="text-base" style={{ color: theme === 'dark' ? 'var(--dark-text-secondary)' : 'var(--text-color)' }}>Manage categories for organizing your expenses</p>
            </div>
          </div>
          <button
            onClick={() => navigate(`/categories/create`)}
            className="flex items-center gap-2 btn-primary btn-primary--filled"
            style={{ minWidth: 140 }}
          >
            <Plus size={20} />
            Add Category
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors border ${filter === 'all' ? (theme === 'dark' ? 'bg-[var(--secondary-color)] text-white border-[var(--secondary-color)]' : 'bg-[var(--secondary-color)] text-white border-[var(--secondary-color)]') : (theme === 'dark' ? 'bg-[var(--dark-bg-tertiary)] text-[var(--secondary-color)] border-[var(--dark-border)] hover:bg-[var(--dark-bg-secondary)]' : 'bg-white text-[var(--heading-color)] border-[var(--secondary-color)] hover:bg-[var(--orange-light)]')}`}
          >
            All ({categories.length})
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors border ${filter === 'active' ? (theme === 'dark' ? 'bg-[var(--secondary-color)] text-white border-[var(--secondary-color)]' : 'bg-[var(--secondary-color)] text-white border-[var(--secondary-color)]') : (theme === 'dark' ? 'bg-[var(--dark-bg-tertiary)] text-[var(--secondary-color)] border-[var(--dark-border)] hover:bg-[var(--dark-bg-secondary)]' : 'bg-white text-[var(--heading-color)] border-[var(--secondary-color)] hover:bg-[var(--orange-light)]')}`}
          >
            Active ({categories.filter(c => c.isActive).length})
          </button>
          <button
            onClick={() => setFilter('inactive')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors border ${filter === 'inactive' ? (theme === 'dark' ? 'bg-[var(--secondary-color)] text-white border-[var(--secondary-color)]' : 'bg-[var(--secondary-color)] text-white border-[var(--secondary-color)]') : (theme === 'dark' ? 'bg-[var(--dark-bg-tertiary)] text-[var(--secondary-color)] border-[var(--dark-border)] hover:bg-[var(--dark-bg-secondary)]' : 'bg-white text-[var(--heading-color)] border-[var(--secondary-color)] hover:bg-[var(--orange-light)]')}`}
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
          <div className={`text-center py-12 rounded-xl shadow-lg`} style={{ background: theme === 'dark' ? 'var(--dark-bg-tertiary)' : 'var(--orange-light)' }}>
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
              className="mt-4 btn-primary btn-primary--filled"
              style={{ minWidth: 140 }}
            >
              Create Category
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCategories.map((category) => (
              <div
                key={category.categoryId}
                className={`p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow ${!category.isActive ? 'opacity-60' : ''}`}
                style={{ background: theme === 'dark' ? 'var(--dark-bg-tertiary)' : 'var(--surface-color)', border: `1.5px solid ${theme === 'dark' ? 'var(--dark-border)' : 'var(--border-color)'}` }}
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
                      className={`p-2 rounded-lg transition-colors ${theme === 'dark' ? 'hover:bg-[var(--dark-bg-secondary)] text-[var(--secondary-color)]' : 'hover:bg-[var(--orange-light)] text-[var(--secondary-color)]'}`}
                      title="Edit category"
                    >
                      <Edit2 size={20} />
                    </button>
                    {category.isActive && (
                      <button
                        onClick={() => handleDelete(category.categoryId, category.categoryName)}
                        className={`p-2 rounded-lg transition-colors ${theme === 'dark' ? 'hover:bg-[var(--dark-bg-secondary)] text-red-400' : 'hover:bg-[var(--orange-light)] text-red-600'}`}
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
        <div className="mt-8 p-4 rounded-lg" style={{ background: theme === 'dark' ? 'var(--orange-accent)' : 'var(--orange-light)' }}>
          <p className="text-sm" style={{ color: theme === 'dark' ? '#fff' : 'var(--heading-color)' }}>
            <strong>💡 Tip:</strong> Create categories like "Food", "Transportation", "Accommodation", "Activities", "Shopping", etc. to organize your trip expenses effectively.
          </p>
        </div>

        {/* Back Button */}
        <div className="mt-8">
          <button
            onClick={() => navigate(`/dashboard`)}
            className="btn-primary btn-primary--outline"
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px',
              background: 'transparent',
              color: theme === 'dark' ? '#e5e7eb' : '#0b2727',
              borderColor: theme === 'dark' ? 'rgba(250, 169, 53, 0.5)' : '#d0d0d0',
              minWidth: 160
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = theme === 'dark' ? 'rgba(250, 169, 53, 0.15)' : 'rgba(250, 169, 53, 0.1)';
              e.currentTarget.style.borderColor = '#faa935';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.borderColor = theme === 'dark' ? 'rgba(250, 169, 53, 0.5)' : '#d0d0d0';
            }}
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default CategoryManager;
