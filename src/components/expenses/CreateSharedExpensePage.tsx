import React from 'react';
import { useNavigate } from 'react-router-dom';
import AddSharedExpenseForm from './AddSharedExpenseForm';

interface CreateSharedExpensePageProps {
  theme: 'dark' | 'light';
}

const CreateSharedExpensePage: React.FC<CreateSharedExpensePageProps> = ({ theme }) => {
  const navigate = useNavigate();

  const handleSuccess = () => {
    // Navigate back to expenses list after successful creation
    navigate(-1);
  };

  const handleCancel = () => {
    // Navigate back to previous page
    navigate(-1);
  };

  return (
    <div className={`min-h-screen p-6 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'}`}>
      <AddSharedExpenseForm
        theme={theme}
        onSuccess={handleSuccess}
        onCancel={handleCancel}
      />
    </div>
  );
};

export default CreateSharedExpensePage;