import { useState } from 'react';
import * as apiService from '../services/api.service';

export function useSavingsManager(onSuccess) {
  const [isAddSavingModalOpen, setIsAddSavingModalOpen] = useState(false);
  const [editingSaving, setEditingSaving] = useState(null);
  const [isContributeModalOpen, setIsContributeModalOpen] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [isSpendFromSavingModalOpen, setIsSpendFromSavingModalOpen] =
    useState(false);
  const [savingError, setSavingError] = useState({
    id: null,
    message: '',
  });

  function handleOpenAddSavingModal() {
    setIsAddSavingModalOpen(true);
  }

  function handleCloseAddSavingModal() {
    setIsAddSavingModalOpen(false);
  }

  function handleSavingCreated() {
    handleCloseAddSavingModal();
    onSuccess();
  }

  function handleOpenEditSavingModal(saving) {
    setEditingSaving(saving);
  }

  function handleCloseEditSavingModal() {
    setEditingSaving(null);
  }

  function handleSavingUpdated() {
    setSavingError({ id: null, message: '' });
    handleCloseEditSavingModal();
    onSuccess();
  }

  async function handleCloseSaving(goalId) {
    setSavingError({ id: null, message: '' });
    try {
      await apiService.closeSaving(goalId);
      onSuccess();
    } catch (error) {
      console.error('Error closing saving goal:', error.message);
      setSavingError({
        id: goalId,
        message: error.message || 'Could not close saving goal.',
      });
    }
  }

  function handleOpenContributeModal() {
    setIsContributeModalOpen(true);
  }

  function handleCloseContributeModal() {
    setIsContributeModalOpen(false);
  }

  function handleContributeCreated() {
    handleCloseContributeModal();
    onSuccess({ shouldResetPage: true });
  }

  function handleOpenWithdrawModal() {
    setIsWithdrawModalOpen(true);
  }

  function handleCloseWithdrawModal() {
    setIsWithdrawModalOpen(false);
  }

  function handleWithdrawCreated() {
    handleCloseWithdrawModal();
    onSuccess({ shouldResetPage: true });
  }

  function handleOpenSpendFromSavingModal() {
    setIsSpendFromSavingModalOpen(true);
  }

  function handleCloseSpendFromSavingModal() {
    setIsSpendFromSavingModalOpen(false);
  }

  function handleSpendFromSavingCreated() {
    handleCloseSpendFromSavingModal();
    onSuccess({ shouldResetPage: true });
  }

  return {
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
  };
}
