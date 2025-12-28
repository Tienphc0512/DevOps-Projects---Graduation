import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSavingsManager } from '../hooks/useSavingsManager';
import { useConfirmationDialog } from '../hooks/useConfirmationDialog';
import * as apiService from '../services/api.service';
import * as formatter from '../utils/format';
import BackIcon from '../icons/BackIcon';
import AddIcon from '../icons/AddIcon';
import LoadingSpinner from '../components/LoadingSpinner';
import AddSavingModal from '../components/AddSavingModal';
import EditSavingModal from '../components/EditSavingModal';
import SavingGoalListItem from '../components/SavingGoalListItem';
import ConfirmationDialog from '../components/ConfirmationDialog';

function SavingsPage() {
  const [totalSavingsBalance, setTotalSavingsBalance] = useState(0);
  const [savings, setSavings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { confirmationState, askForConfirmation, closeConfirmationDialog } =
    useConfirmationDialog();

  // Wrap the data fetching logic in useCallback
  const fetchSavingsData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const savingsData = await apiService.getSavings();
      setTotalSavingsBalance(savingsData.totalSavingsBalance);
      setSavings(savingsData.savingsWithTotal);
    } catch (error) {
      console.error('Error fetching savings data:', error.message);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, []); // Created only once and will never be recreated

  // Call fetchData on initial mount
  useEffect(() => {
    fetchSavingsData();
  }, [fetchSavingsData]); // Since fetchSavingsData() will not be recreated, this only runs on the initial mount

  function handleSuccess() {
    fetchSavingsData();
  }

  const {
    isAddSavingModalOpen,
    handleOpenAddSavingModal,
    handleCloseAddSavingModal,
    handleSavingCreated,
    editingSaving,
    handleOpenEditSavingModal,
    handleCloseEditSavingModal,
    handleSavingUpdated,
    handleCloseSaving,
    savingError,
  } = useSavingsManager(handleSuccess);

  function handleCloseSavingConfirmation(goalId) {
    askForConfirmation({
      title: 'Close saving goal?',
      message:
        'Any remaining balance will be transferred to your spendable cash. This action cannot be undone.',
      onConfirm: () => handleCloseSaving(goalId),
    });
  }

  const navigate = useNavigate();

  function handleBackButtonClick() {
    navigate('/dashboard');
  }

  const activeSavings = savings.filter((s) => !s.isCompleted);
  const closedSavings = savings.filter((s) => s.isCompleted);

  return (
    <>
      <div className="flex flex-col gap-4 md:mb-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center justify-start gap-2">
          <button
            onClick={handleBackButtonClick}
            className="hover:bg-surface-container cursor-pointer rounded-full p-2 transition-colors"
          >
            <BackIcon className="h-6 w-6" />
          </button>
          <h2 className="text-headline-medium text-left">Savings</h2>
        </div>

        {/* Create Saving Button (xlarge screens)*/}
        <div className="flex grow flex-col gap-4 sm:flex-row md:grow-0">
          <button
            onClick={handleOpenAddSavingModal}
            className="bg-primary border-primary text-label-large text-on-primary hidden cursor-pointer items-center gap-2 rounded-full border px-4 py-2 transition-all duration-300 hover:scale-105 hover:shadow-lg xl:inline-flex"
          >
            <AddIcon className="h-5 w-5" />
            <span>Create Saving</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex grow items-center justify-center">
          <LoadingSpinner className="text-on-primary-container bg-primary-container h-16 w-16 rounded-full" />
        </div>
      ) : (
        <div>
          {savings ? (
            <div>
              <div className="bg-surface-container flex flex-col items-start justify-between gap-1 rounded-2xl p-6 shadow-sm">
                <p className="text-on-surface-variant text-sm">Total Savings</p>
                <p className="text-headline-medium text-on-surface">
                  {formatter.formatCurrency(totalSavingsBalance)}
                </p>
              </div>

              {savings.length > 0 ? (
                <>
                  {activeSavings.length > 0 && (
                    <div className="mt-4">
                      <h3 className="text-label-large mb-2">Active</h3>
                      <ul className="flex flex-col gap-2">
                        {activeSavings.map((saving) => (
                          <SavingGoalListItem
                            key={saving.id}
                            saving={saving}
                            onEdit={handleOpenEditSavingModal}
                            onClose={handleCloseSavingConfirmation}
                            error={savingError}
                          />
                        ))}
                      </ul>
                    </div>
                  )}

                  {closedSavings.length > 0 && (
                    <div className="mt-4">
                      <h3 className="text-label-large mb-2">Closed</h3>
                      <ul className="flex flex-col gap-2">
                        {closedSavings.map((saving) => (
                          <SavingGoalListItem
                            key={saving.id}
                            saving={saving}
                            // No onEdit or onClose for closed items
                          />
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              ) : (
                <p className="bg-surface-container border-outline/10 mt-4 rounded-xl border p-8">
                  <span className="xl:hidden">
                    No saving goals or funds yet. Click the "+" button to get
                    started!
                  </span>
                  {/* This span is HIDDEN by default and only appears on medium screens and up */}
                  <span className="hidden xl:inline">
                    No saving goals or funds yet. Click "Create Saving" to get
                    started!
                  </span>
                </p>
              )}

              {/* Create Saving Button (small screens)*/}
              <button
                onClick={handleOpenAddSavingModal}
                className="bg-primary text-on-primary fixed right-8 bottom-8 cursor-pointer rounded-3xl px-4 py-3 shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-lg xl:hidden"
              >
                <AddIcon className="h-12 w-12 md:h-16 md:w-16" />
              </button>
            </div>
          ) : (
            <p className="bg-surface-container border-outline/10 mt-4 rounded-xl border p-8">
              No savings data available. Please try again later.
            </p>
          )}
        </div>
      )}

      {error && (
        <p className="text-on-error-container bg-error-container mt-2 w-fit rounded-2xl p-2 text-center text-sm">
          {error}
        </p>
      )}

      {isAddSavingModalOpen && (
        <AddSavingModal
          onSavingCreated={handleSavingCreated}
          onClose={handleCloseAddSavingModal}
        />
      )}

      {editingSaving && (
        <EditSavingModal
          saving={editingSaving}
          onSavingUpdated={handleSavingUpdated}
          onClose={handleCloseEditSavingModal}
        />
      )}

      {confirmationState.isOpen && (
        <ConfirmationDialog
          isOpen={confirmationState.isOpen}
          title={confirmationState.title}
          message={confirmationState.message}
          onConfirm={confirmationState.onConfirm}
          onCancel={closeConfirmationDialog}
        />
      )}
    </>
  );
}

export default SavingsPage;
