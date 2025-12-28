import { Link } from 'react-router-dom';
import * as formatter from '../utils/format';
import ActionMenu from './ActionMenu';
import ChevronRightIcon from '../icons/ChevronRightIcon';

function SavingGoalListItem({ saving, onEdit, onClose, error }) {
  return (
    <li className="bg-surface-container border-outline/10 hover:bg-surface-variant hover:text-on-surface-variant rounded-xl border p-4 transition-colors">
      <div className="flex items-center justify-between">
        <Link
          to={`/savings/${saving.id}`}
          className="flex grow items-center justify-between gap-4 p-1"
        >
          <p className="font-medium">{saving.name}</p>
          <div className="flex flex-shrink-0 items-center justify-center gap-1">
            <p className="text-label-large text-right md:w-28">
              {formatter.formatCurrency(saving.currentBalance)}
            </p>
            <ChevronRightIcon className="h-5 w-5" />
          </div>
        </Link>
        {!saving.isCompleted && (
          <div className="flex-shrink-0">
            <ActionMenu
              isEditable={true}
              onEdit={() => onEdit(saving)}
              onDelete={() => onClose(saving.id)}
              deleteLabel="Close"
            />
          </div>
        )}
      </div>
      {error && error.id === saving.id && (
        <p className="text-on-error-container bg-error-container mt-2 w-fit rounded-2xl p-2 text-center text-sm">
          {error.message}
        </p>
      )}
    </li>
  );
}

export default SavingGoalListItem;
