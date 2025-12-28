import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSavingsManager } from '../hooks/useSavingsManager';
import { useConfirmationDialog } from '../hooks/useConfirmationDialog';
import { useTransactionManager } from '../hooks/useTransactionManager';
import * as apiService from '../services/api.service';
import * as formatter from '../utils/format';
import LoadingSpinner from '../components/LoadingSpinner';
import BackIcon from '../icons/BackIcon';
import SavingsIcon from '../icons/SavingsIcon';
import WithdrawIcon from '../icons/WithdrawIcon';
import SpendIcon from '../icons/SpendIcon';
import EditIcon from '../icons/EditIcon';
import ActionMenu from '../components/ActionMenu';
import CloseIcon from '../icons/CloseIcon';
import Pagination from '../components/Pagination';
import TransactionListItem from '../components/TransactionListItem';
import ContributeModal from '../components/ContributeModal';
import WithdrawModal from '../components/WithdrawModal';
import SpendFromSavingModal from '../components/SpendFromSavingModal';
import ConfirmationDialog from '../components/ConfirmationDialog';
import EditSavingModal from '../components/EditSavingModal';

function SavingGoalDetailPage() {
  const { goalId } = useParams();
  const [savingDetails, setSavingDetails] = useState(null);
  const [savingHistory, setSavingHistory] = useState([]);
  const [savingBalance, setSavingBalance] = useState(0);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { confirmationState, askForConfirmation, closeConfirmationDialog } =
    useConfirmationDialog();

  const fetchSavingDetailsData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const savingDetailsData = await apiService.getSavingHistory(
        goalId,
        currentPage
      );
      setSavingDetails(savingDetailsData.saving);
      setSavingHistory(savingDetailsData.savingHistory);
      setSavingBalance(savingDetailsData.currentBalance);
      setPagination(savingDetailsData.pagination);
      console.log(
        'Saving details data fetched successfully:',
        savingDetailsData
      );
    } catch (error) {
      console.error('Error fetching saving details data:', error.message);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [goalId, currentPage]);

  useEffect(() => {
    fetchSavingDetailsData();
  }, [fetchSavingDetailsData]);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const categoriesData = await apiService.getCategories();
        setCategories(categoriesData.categories);
      } catch (error) {
        console.error('Error fetching categories:', error.message);
        setError(error.message);
      }
    }

    fetchCategories();
  }, []);

  function handleSuccess({ shouldResetPage = false } = {}) {
    if (shouldResetPage && currentPage !== 1) {
      setCurrentPage(1);
    } else {
      fetchSavingDetailsData();
    }
  }

  const { transactionError, handleDeleteTransaction } =
    useTransactionManager(handleSuccess);

  const {
    isContributeModalOpen,
    handleOpenContributeModal,
    handleCloseContributeModal,
    handleContributeCreated,
    isWithdrawModalOpen,
    handleOpenWithdrawModal,
    handleCloseWithdrawModal,
    handleWithdrawCreated,
    isSpendFromSavingModalOpen,
    handleOpenSpendFromSavingModal,
    handleCloseSpendFromSavingModal,
    handleSpendFromSavingCreated,
    editingSaving,
    handleOpenEditSavingModal,
    handleCloseEditSavingModal,
    handleSavingUpdated,
    handleCloseSaving,
  } = useSavingsManager(handleSuccess);

  const navigate = useNavigate();

  function handleBackButtonClick() {
    navigate('/savings');
  }

  function handlePageChange(newPageNumber) {
    setCurrentPage(newPageNumber);
  }

  async function handleDeleteTransactionConfirmation(transactionId) {
    askForConfirmation({
      title: 'Delete transaction?',
      message:
        'This will permanently delete the transaction and update your savings balance. This action cannot be undone.',
      onConfirm: () => handleDeleteTransaction(transactionId),
    });
  }

  function handleCloseSavingConfirmation(goalId) {
    askForConfirmation({
      title: 'Close saving goal?',
      message:
        'Any remaining balance will be transferred to your spendable cash. This action cannot be undone.',
      onConfirm: async () => {
        await handleCloseSaving(goalId);
        navigate('/savings');
      },
    });
  }

  return (
    <>
      <div className="flex flex-row items-center justify-between gap-4">
        <div className="flex items-center justify-start gap-2">
          <button
            onClick={handleBackButtonClick}
            className="hover:bg-surface-container cursor-pointer rounded-full p-2 transition-colors"
          >
            <BackIcon className="h-6 w-6" />
          </button>
          <h2 className="text-headline-medium text-left">
            {savingDetails?.name}
          </h2>
        </div>

        {savingDetails && !savingDetails.isCompleted && (
          <div>
            <ActionMenu
              isEditable={true}
              onEdit={() => handleOpenEditSavingModal(savingDetails)}
              onDelete={() => handleCloseSavingConfirmation(goalId)}
              deleteLabel="Close Goal"
            />
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex grow items-center justify-center">
          <LoadingSpinner className="text-on-primary-container bg-primary-container h-16 w-16 rounded-full" />
        </div>
      ) : (
        <div className="flex grow flex-col">
          {savingDetails ? (
            <div className="flex grow flex-col">
              <div className="bg-surface-container mt-4 flex flex-col items-start justify-between gap-1 rounded-2xl p-6 shadow-sm">
                <p className="text-on-surface-variant text-sm">Total Savings</p>
                <div className="flex w-full flex-row items-center justify-between gap-4">
                  <p className="text-headline-medium text-on-surface">
                    {formatter.formatCurrency(savingBalance)}
                  </p>
                  {savingDetails?.isCompleted && (
                    <p className="bg-tertiary-container text-on-tertiary-container truncate rounded-full px-2 py-1 text-xs whitespace-nowrap">
                      Closed
                    </p>
                  )}
                </div>
              </div>
              {savingDetails.targetAmount && (
                <div className="bg-surface-container mt-4 flex flex-col items-start justify-between gap-1 rounded-2xl p-6 shadow-sm">
                  <div className="flex w-full flex-row items-center justify-between gap-4">
                    <div>
                      <p className="text-on-surface-variant text-sm">
                        Target Date
                      </p>
                      <p className="text-title-large text-on-surface">
                        {formatter.formatDate(savingDetails.targetDate)}
                      </p>
                    </div>

                    <div>
                      <p className="text-on-surface-variant text-sm">
                        Target Amount
                      </p>
                      <p className="text-title-large text-on-surface">
                        {formatter.formatCurrency(savingDetails.targetAmount)}
                      </p>
                    </div>
                  </div>

                  {!savingDetails.isCompleted && (
                    <div className="mt-4 flex w-full flex-col gap-1">
                      {(() => {
                        const barProgress = Math.min(
                          (savingBalance / savingDetails.targetAmount) * 100,
                          100
                        );
                        
                        const actualProgress =
                          (savingBalance / savingDetails.targetAmount) * 100;
                        const progressText = `${actualProgress.toFixed(0)}%`;

                        return (
                          <>
                            <p className="text-on-surface-variant text-sm">
                              Progress
                            </p>
                            {/* Main container for the bar and the outside label */}
                            <div className="flex h-5 w-full items-center">
                              {/* The progress bar container */}
                              <div className="bg-primary-container relative h-full grow rounded-full">
                                {/* The colored fill of the progress bar */}
                                <div
                                  className={`bg-primary text-on-primary flex h-full items-center justify-end rounded-full text-right text-xs transition-all duration-500 ${
                                    barProgress > 0 ? 'px-2' : ''
                                  }`}
                                  style={{ width: `${barProgress}%` }}
                                >
                                  {/* Label INSIDE the bar (only if enough space) */}
                                  {barProgress >= 15 && (
                                    <span>{progressText}</span>
                                  )}
                                </div>

                                {/* Label OUTSIDE the bar */}
                                {barProgress < 15 && (
                                  <span
                                    className="text-primary absolute top-0 ml-2 flex h-full items-center text-xs"
                                    style={{ left: `${barProgress}%` }}
                                  >
                                    {progressText}
                                  </span>
                                )}
                              </div>
                            </div>

                            {actualProgress >= 100 && (
                              <p className="text-primary text-sm">
                                Nice job! You have reached your goal!
                              </p>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
              )}

              {!savingDetails.isCompleted && (
                <div className="mt-4 flex flex-col gap-4 sm:flex-row">
                  <button
                    onClick={handleOpenContributeModal}
                    className="text-on-secondary bg-secondary flex grow cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2 transition-all duration-300 hover:scale-105"
                  >
                    <SavingsIcon className="h-5 w-5" />
                    Contribute
                  </button>
                  <button
                    onClick={handleOpenWithdrawModal}
                    className="text-on-secondary-container bg-secondary-container flex grow cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2 transition-all duration-300 hover:scale-105"
                  >
                    <WithdrawIcon className="h-5 w-5" />
                    Withdraw
                  </button>
                  <button
                    onClick={handleOpenSpendFromSavingModal}
                    className="text-on-tertiary-container bg-tertiary-container flex grow cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2 transition-all duration-300 hover:scale-105"
                  >
                    <SpendIcon className="h-5 w-5" />
                    Spend
                  </button>
                </div>
              )}

              {savingHistory.length > 0 ? (
                <div className="flex grow flex-col">
                  <div className="grow">
                    <ul className="mt-4 flex flex-col gap-2">
                      {savingHistory.map((transaction) => (
                        <TransactionListItem
                          key={transaction.id}
                          transaction={transaction}
                          onDelete={handleDeleteTransactionConfirmation}
                          hideActions={savingDetails.isCompleted} // action menu is hidden if the goal is closed
                          error={transactionError}
                        />
                      ))}
                    </ul>
                  </div>
                  <div>
                    <Pagination
                      pagination={pagination}
                      onPageChange={handlePageChange}
                    />
                  </div>
                </div>
              ) : (
                <p className="bg-surface-container border-outline/10 mt-4 rounded-xl border p-8">
                  No saving history to show. Add a contribution to get started!
                </p>
              )}
            </div>
          ) : (
            <p className="bg-surface-container border-outline/10 mt-4 rounded-xl border p-8">
              No saving details available. Please try again later.
            </p>
          )}
        </div>
      )}

      {error && (
        <p className="text-on-error-container bg-error-container mt-2 w-fit rounded-2xl p-2 text-center text-sm">
          {error}
        </p>
      )}

      {isContributeModalOpen && (
        <ContributeModal
          savingName={savingDetails?.name}
          goalId={goalId}
          onContributionCreated={handleContributeCreated}
          onClose={handleCloseContributeModal}
        />
      )}

      {isWithdrawModalOpen && (
        <WithdrawModal
          savingName={savingDetails?.name}
          goalId={goalId}
          onWithdrawalCreated={handleWithdrawCreated}
          onClose={handleCloseWithdrawModal}
        />
      )}

      {isSpendFromSavingModalOpen && (
        <SpendFromSavingModal
          savingName={savingDetails?.name}
          categories={categories}
          goalId={goalId}
          onSpendCreated={handleSpendFromSavingCreated}
          onClose={handleCloseSpendFromSavingModal}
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

export default SavingGoalDetailPage;
