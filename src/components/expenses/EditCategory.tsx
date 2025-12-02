import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Tag } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useExpenseCategory } from '../../hooks/useExpenseCategory';

interface EditCategoryProps {
  theme: 'dark' | 'light';
}

const EditCategory: React.FC<EditCategoryProps> = ({ theme }) => {
  const { id } = useParams();
  const categoryId = Number(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = user?.userId;
  const { categories, fetchCategories, updateCategory } = useExpenseCategory();

  const [form, setForm] = useState({
    categoryName: '',
    categoryDescription: '',
    isActive: true
  });

  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    const category = categories.find(cat => cat.categoryId === categoryId);
    if (category) {
      setForm({
        categoryName: category.categoryName,
        categoryDescription: category.categoryDescription || '',
        isActive: category.isActive
      });
    }
  }, [categories, categoryId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setForm({
      ...form,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      await updateCategory(categoryId, form);
      navigate(`/categories/${userId}`);
    } catch (error) {
      console.error('Failed to update category:', error);
      alert('Failed to update category. Please try again.');
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'} min-h-screen`}>
      <div className={`max-w-2xl mx-auto p-8 rounded-2xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
        <div className="mb-8">
          <h2 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            <Tag className="inline-block mr-2 mb-1" size={32} />
            Edit Expense Category
          </h2>
          <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Update category information
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Category Name */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Category Name *
            </label>
            <input
              type="text"
              name="categoryName"
              value={form.categoryName}
              onChange={handleChange}
              placeholder="e.g., Food, Transportation, Accommodation"
              maxLength={50}
              className={`w-full px-4 py-3 rounded-lg border ${
                theme === 'dark'
                  ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              } focus:outline-none focus:ring-2 focus:ring-blue-500`}
              required
            />
            <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              {form.categoryName.length}/50 characters
            </p>
          </div>

          {/* Category Description */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Description (optional)
            </label>
            <textarea
              name="categoryDescription"
              value={form.categoryDescription}
              onChange={handleChange}
              placeholder="Brief description of what expenses belong to this category"
              maxLength={200}
              rows={3}
              className={`w-full px-4 py-3 rounded-lg border ${
                theme === 'dark'
                  ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              } focus:outline-none focus:ring-2 focus:ring-blue-500`}
            />
            <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              {form.categoryDescription.length}/200 characters
            </p>
          </div>

          {/* Active Status */}
          <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'border-slate-600' : 'border-gray-300'}`}>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
                className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <div className="ml-3">
                <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Active Category
                </span>
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Inactive categories won't appear when creating expenses
                </p>
              </div>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-6">
            <button
              type="button"
              onClick={() => navigate(`/categories/${userId}`)}
              className={`flex-1 px-6 py-3 rounded-lg border ${
                theme === 'dark'
                  ? 'border-slate-600 text-gray-300 hover:bg-slate-700'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-50'
              } font-medium transition-colors`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitLoading || !form.categoryName.trim()}
              className={`flex-1 px-6 py-3 rounded-lg font-medium transition-colors ${
                theme === 'dark'
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-blue-500 hover:bg-blue-600 text-white'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {submitLoading ? 'Updating...' : 'Update Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCategory;
