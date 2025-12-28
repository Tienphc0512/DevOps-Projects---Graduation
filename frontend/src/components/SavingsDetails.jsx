import * as formatter from '../utils/format';

function SavingsDetails({ reportData, colors }) {
  return (
    <div className="flex w-full flex-col justify-center gap-4">
      <div className="bg-surface-variant/50 flex items-center justify-between rounded-lg p-4">
        <div className="flex items-center gap-3">
          <div
            className="h-4 w-4 flex-shrink-0 rounded-full"
            style={{ backgroundColor: colors.contribution }}
          ></div>
          <span className="text-body-large text-on-surface font-medium">
            Total Contribution
          </span>
        </div>
        <span className="text-label-large text-on-surface font-medium">
          {formatter.formatCurrency(reportData.totalSavingContribution)}
        </span>
      </div>
      <div className="bg-surface-variant/50 flex items-center justify-between rounded-lg p-4">
        <div className="flex items-center gap-3">
          <div
            className="h-4 w-4 flex-shrink-0 rounded-full"
            style={{ backgroundColor: colors.withdrawal }}
          ></div>
          <span className="text-body-large text-on-surface font-medium">
            Total Withdrawal
          </span>
        </div>
        <span className="text-label-large text-on-surface font-medium">
          {formatter.formatCurrency(reportData.totalSavingWithdrawal)}
        </span>
      </div>
      <div className="bg-surface-variant/50 flex items-center justify-between rounded-lg p-4">
        <div className="flex items-center gap-3">
          <div
            className="h-4 w-4 flex-shrink-0 rounded-full"
            style={{ backgroundColor: colors.spend }}
          ></div>
          <span className="text-body-large text-on-surface font-medium">
            Total Spend
          </span>
        </div>
        <span className="text-label-large text-on-surface font-medium">
          {formatter.formatCurrency(reportData.totalSavingSpend)}
        </span>
      </div>
    </div>
  );
}

export default SavingsDetails;
