import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tag } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useExpenseCategory } from '../../hooks/useExpenseCategory';

interface CreateCategoryProps {
  theme: 'dark' | 'light';
}

const CreateCategory: React.FC<CreateCategoryProps> = ({ theme }) => {
  const navigate = useNavigate();
  useAuth();
  const { createCategory } = useExpenseCategory();

  const [form, setForm] = useState({
    categoryName: '',
    categoryDescription: '',
    isActive: true
  });

  const [submitLoading, setSubmitLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      await createCategory(form);
      navigate(`/categories`);
    } catch (error) {
      console.error('Failed to create category:', error);
      alert('Failed to create category. Please try again.');
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-[var(--dark-bg)]' : 'bg-[var(--page-gradient)]'}`}>
      <div className="w-full max-w-xl p-8 rounded-2xl shadow-lg" style={{ background: theme === 'dark' ? 'var(--dark-bg-secondary)' : 'var(--surface-color)', border: `1.5px solid ${theme === 'dark' ? 'var(--dark-border)' : 'var(--border-color)'}` }}>
        <div className="mb-8 flex items-center gap-3">
          <div style={{ background: 'linear-gradient(135deg, #faa935 0%, #f59520 100%)', borderRadius: '12px', padding: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(250, 169, 53, 0.18)' }}>
            <Tag size={32} color="#fff" />
          </div>
          <div>
            <h2 className="text-3xl font-bold mb-1" style={{ color: theme === 'dark' ? '#fff' : 'var(--heading-color)' }}>Create Expense Category</h2>
            <p className="text-base" style={{ color: theme === 'dark' ? 'var(--dark-text-secondary)' : 'var(--text-color)' }}>Add a new category to organize your expenses</p>
          </div>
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
              className={`w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[var(--secondary-color)] ${theme === 'dark' ? 'bg-[var(--dark-bg-tertiary)] border-[var(--dark-border)] text-white placeholder-gray-400' : 'bg-white border-[var(--border-color)] text-gray-900 placeholder-gray-500'}`}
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
              className={`w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[var(--secondary-color)] ${theme === 'dark' ? 'bg-[var(--dark-bg-tertiary)] border-[var(--dark-border)] text-white placeholder-gray-400' : 'bg-white border-[var(--border-color)] text-gray-900 placeholder-gray-500'}`}
            />
            <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              {form.categoryDescription.length}/200 characters
            </p>
          </div>

          {/* Suggested Categories */}
          <div className={`p-4 rounded-lg`} style={{ background: theme === 'dark' ? 'var(--dark-bg-tertiary)' : 'var(--orange-light)' }}>
            <p className={`text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              💡 Suggested Categories:
            </p>
            <div className="flex flex-wrap gap-2">
              {['Food & Dining', 'Transportation', 'Accommodation', 'Activities', 'Shopping', 'Entertainment', 'Other'].map(
                (suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setForm({ ...form, categoryName: suggestion })}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors border ${theme === 'dark' ? 'bg-[var(--dark-bg-secondary)] border-[var(--dark-border)] text-[var(--secondary-color)] hover:bg-[var(--dark-bg-tertiary)]' : 'bg-white border-[var(--secondary-color)] text-[var(--heading-color)] hover:bg-[var(--orange-light)]'}`}
                  >
                    {suggestion}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-6">
            <button
              type="button"
              onClick={() => navigate(`/categories`)}
              className="flex-1 btn-primary btn-primary--outline"
              style={{ minWidth: 120 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitLoading || !form.categoryName.trim()}
              className="flex-1 btn-primary btn-primary--filled"
              style={{ minWidth: 120, opacity: submitLoading || !form.categoryName.trim() ? 0.6 : 1, cursor: submitLoading || !form.categoryName.trim() ? 'not-allowed' : 'pointer' }}
            >
              {submitLoading ? 'Creating...' : 'Create Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateCategory;
