import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDangerous?: boolean;
  isLoading?: boolean;
  theme: 'dark' | 'light';
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({
  isOpen,
  title,
  message,
  confirmText = 'Delete',
  cancelText = 'Cancel',
  isDangerous = true,
  isLoading = false,
  theme,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  const handleConfirm = async () => {
    await onConfirm();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onCancel}
      />

      {/* Modal */}
      <div
        className={`relative w-full max-w-md mx-4 rounded-xl shadow-2xl p-6 ${
          theme === 'dark' ? 'bg-slate-800' : 'bg-white'
        }`}
      >
        {/* Close Button */}
        <button
          onClick={onCancel}
          className={`absolute top-4 right-4 p-1 rounded-lg transition-colors ${
            theme === 'dark'
              ? 'hover:bg-slate-700 text-gray-400'
              : 'hover:bg-gray-100 text-gray-500'
          }`}
          aria-label="Close modal"
        >
          <X size={20} />
        </button>

        {/* Icon */}
        <div className="flex justify-center mb-4">
          <div className={`p-3 rounded-full ${
            isDangerous
              ? theme === 'dark'
                ? 'bg-red-900 bg-opacity-30'
                : 'bg-red-100'
              : theme === 'dark'
              ? 'bg-yellow-900 bg-opacity-30'
              : 'bg-yellow-100'
          }`}>
            <AlertTriangle
              size={32}
              className={isDangerous ? 'text-red-500' : 'text-yellow-500'}
            />
          </div>
        </div>

        {/* Title */}
        <h2 className={`text-xl font-bold text-center mb-2 ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          {title}
        </h2>

        {/* Message */}
        <p className={`text-center mb-6 ${
          theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
        }`}>
          {message}
        </p>

        {/* Warning Text */}
        {isDangerous && (
          <div className={`mb-6 p-3 rounded-lg ${
            theme === 'dark'
              ? 'bg-red-900 bg-opacity-20 border border-red-900'
              : 'bg-red-50 border border-red-200'
          }`}>
            <p className={`text-sm ${
              theme === 'dark' ? 'text-red-300' : 'text-red-700'
            }`}>
              <strong>⚠️ Warning:</strong> This action cannot be undone.
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
              theme === 'dark'
                ? 'border border-slate-600 text-gray-300 hover:bg-slate-700'
                : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {cancelText}
          </button>
          <button
            data-testid="confirm-delete-btn"
            onClick={handleConfirm}
            disabled={isLoading}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
              isDangerous
                ? theme === 'dark'
                  ? 'bg-red-600 hover:bg-red-700 text-white disabled:bg-red-800'
                  : 'bg-red-500 hover:bg-red-600 text-white disabled:bg-red-600'
                : theme === 'dark'
                ? 'bg-yellow-600 hover:bg-yellow-700 text-white disabled:bg-yellow-800'
                : 'bg-yellow-500 hover:bg-yellow-600 text-white disabled:bg-yellow-600'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isLoading ? 'Deleting...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal;
