import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import SavingsDetails from './SavingsDetails';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function SavingsBarChart({ reportData }) {
  // Get theme colors from CSS variables
  const themeColors = {
    onSecondaryContainer: getComputedStyle(
      document.documentElement
    ).getPropertyValue('--color-on-secondary-container'),
    tertiary: getComputedStyle(document.documentElement).getPropertyValue(
      '--color-tertiary'
    ),
    onTertiaryContainer: getComputedStyle(
      document.documentElement
    ).getPropertyValue('--color-on-tertiary-container'),
    onSurface: getComputedStyle(document.documentElement).getPropertyValue(
      '--color-on-surface'
    ),
    onSurfaceVariant: getComputedStyle(
      document.documentElement
    ).getPropertyValue('--color-on-surface-variant'),
    surfaceContainer: getComputedStyle(
      document.documentElement
    ).getPropertyValue('--color-surface-container'),
    outlineVariant: getComputedStyle(document.documentElement).getPropertyValue(
      '--color-outline-variant'
    ),
  };

  const data = {
    labels: [''], // Use an empty label for a cleaner look
    datasets: [
      {
        label: 'Contribution',
        data: [reportData.totalSavingContribution],
        backgroundColor: themeColors.onSecondaryContainer,
        borderRadius: 8, // Adds rounded corners to the bars
        barPercentage: 0.5, // Makes the bars a bit narrower
      },
      {
        label: 'Withdrawal',
        data: [reportData.totalSavingWithdrawal],
        backgroundColor: themeColors.onTertiaryContainer,
        borderRadius: 8,
        barPercentage: 0.5,
      },
      {
        label: 'Spend',
        data: [reportData.totalSavingSpend],
        backgroundColor: themeColors.tertiary,
        borderRadius: 8,
        barPercentage: 0.5,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false, // Allows the chart to fill its container
    plugins: {
      legend: {
        display: false, // Hide the legend as we have a separate component
      },
      title: {
        display: true,
        text: 'Savings Activity',
        font: {
          family: 'Inter, sans-serif',
          size: 24,
          weight: 'bold',
        },
        color: themeColors.onSurface,
        padding: {
          bottom: 30,
        },
      },
      tooltip: {
        backgroundColor: themeColors.surfaceContainer,
        titleColor: themeColors.onSurface,
        bodyColor: themeColors.onSurfaceVariant,
        titleFont: {
          family: 'Inter, sans-serif',
          weight: 'bold',
        },
        bodyFont: {
          family: 'Inter, sans-serif',
        },
      },
    },
    scales: {
      y: {
        border: {
          display: false, // Hide the y-axis line
        },
        grid: {
          color: themeColors.outlineVariant, // Use a subtle grid line color
        },
        ticks: {
          color: themeColors.onSurfaceVariant, // Style the axis labels
          font: {
            family: 'Inter, sans-serif',
          },
        },
      },
      x: {
        border: {
          display: false, // Hide the x-axis line
        },
        grid: {
          display: false, // Hide the vertical grid lines
        },
      },
    },
  };

  return (
    <div className="grid w-full grid-cols-1 items-center gap-8 md:grid-cols-2 xl:grid-cols-1">
      <div className="h-96 w-full">
        <Bar data={data} options={options} />
      </div>
      <SavingsDetails
        reportData={reportData}
        colors={{
          contribution: themeColors.onSecondaryContainer,
          withdrawal: themeColors.onTertiaryContainer,
          spend: themeColors.tertiary,
        }}
      />
    </div>
  );
}

export default SavingsBarChart;
