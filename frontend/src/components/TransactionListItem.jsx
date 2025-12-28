import * as formatter from '../utils/format';
import ActionMenu from './ActionMenu';

function TransactionListItem({
  transaction,
  onEdit,
  onDelete,
  error,
  hideActions = false,
}) {
  return (
    <li className="bg-surface-container border-outline/10 hover:bg-surface-variant hover:text-on-surface-variant rounded-xl border p-4 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex grow flex-col gap-4 p-1">
          <p className="font-medium">{transaction.description}</p>
          <div className="flex items-center gap-2">
            <p className="bg-secondary-container text-on-secondary-container max-w-fit rounded-full px-2 py-1 text-xs whitespace-nowrap">
              {formatter.formatDate(transaction.date)}
            </p>
            {transaction.category ? (
              <p className="bg-tertiary-container text-on-tertiary-container truncate rounded-full px-2 py-1 text-xs whitespace-nowrap">
                {transaction.category.name}
              </p>
            ) : (
              <p className="bg-primary-container text-on-primary-container truncate rounded-full px-2 py-1 text-xs whitespace-nowrap">
                Savings
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-shrink-0 items-start justify-end">
          <p className="text-label-large p-1 text-right md:w-28">
            {formatter.formatCurrency(
              transaction.type === 'EXPENSE'
                ? -transaction.amount
                : Math.abs(transaction.amount)
            )}
          </p>

          {hideActions === false && (
            <ActionMenu
              // A transaction is only editable if it's NOT tied to a saving goal.
              isEditable={!transaction.savingGoalId}
              onDelete={() => onDelete(transaction.id)}
              onEdit={() => onEdit(transaction)}
            />
          )}
        </div>
      </div>

      {error && error.id === transaction.id && (
        <p className="text-on-error-container bg-error-container mt-2 w-fit rounded-2xl p-2 text-center text-sm">
          {error.message}
        </p>
      )}
    </li>
  );
}

export default TransactionListItem;
