import { useState } from 'react';
import * as apiService from '../services/api.service';
import * as formatter from '../utils/format';
import Modal from './Modal';
import LoadingSpinner from './LoadingSpinner';

function WithdrawModal({ savingName, goalId, onWithdrawalCreated, onClose }) {
  const [formData, setFormData] = useState({
    amount: '',
    date: formatter.formatDateForInput(new Date()),
  });

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError(null);
    setLoading(true);

    // Positive for withdrawal

    try {
      const widthdrawalData = await apiService.transferSaving(goalId, formData);
      onWithdrawalCreated(widthdrawalData);
      console.log('Withdrawal created successfully:', widthdrawalData);
    } catch (error) {
      console.error('Error withdrawing from saving', error.message);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title={`Withdraw from ${savingName}`} onClose={onClose}>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <label
          htmlFor="amount"
          className="text-label-large text-on-surface-variant"
        >
          Amount
        </label>
        <input
          className="bg-surface-variant text-on-surface-variant border-outline focus:ring-inverse-surface rounded-2xl border px-4 py-2 focus:ring-1 focus:outline-none"
          type="number"
          id="amount"
          name="amount"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          value={formData.amount}
          onChange={handleChange}
          required
        />

        <label
          htmlFor="date"
          className="text-label-large text-on-surface-variant"
        >
          Date
        </label>
        <input
          className="bg-surface-variant text-on-surface-variant border-outline focus:ring-inverse-surface rounded-2xl border px-4 py-2 focus:ring-1 focus:outline-none"
          type="date"
          id="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          required
        />

        {error && (
          <p className="text-on-error-container bg-error-container mt-2 w-fit rounded-2xl p-2 text-center text-sm">
            {error}
          </p>
        )}

        <div className="mt-6 flex grow flex-col items-center gap-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="border-outline text-label-large hover:bg-surface-container w-full cursor-pointer rounded-full border px-6 py-2 transition-colors sm:w-fit sm:border-none"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="bg-primary text-on-primary text-label-large inline-block w-full cursor-pointer rounded-full px-6 py-2 shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-lg disabled:cursor-not-allowed disabled:hover:scale-100 sm:w-fit"
          >
            {loading ? (
              <div className="flex grow items-center justify-center">
                <LoadingSpinner className="text-on-primary-container bg-primary-container h-6 w-6 rounded-full" />
              </div>
            ) : (
              'Withdraw'
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default WithdrawModal;
