import { Link } from 'react-router-dom';
import FolderIcon from '../icons/FolderIcon';
import WalletIcon from '../icons/WalletIcon';
import SavingsIcon from '../icons/SavingsIcon';
import LightbulbIcon from '../icons/LightbulbIcon';

function HomePage() {
  return (
    <div>
      {/* === Hero Section === */}
      <section className="bg-surface-variant rounded-2xl p-12 text-center shadow-sm lg:py-32">
        <h1 className="text-display-large text-on-surface">
          Your Money, Simply Understood.
        </h1>
        <p className="text-body-large text-on-surface-variant mx-auto mt-4 max-w-xl">
          Centsimple is the free, intelligent finance tracker for young
          Canadians. Track spending, grow savings, and get AI-powered advice to
          help you get ahead.
        </p>
        <Link
          className="bg-primary text-on-primary text-label-large mt-8 inline-block rounded-full px-8 py-3 shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-lg"
          to="/register"
        >
          Get Started for Free
        </Link>
      </section>

      {/* === Features Section === */}
      <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <h2 className="text-headline-medium text-center">
          Everything You Need to Manage Your Money.
        </h2>

        <div className="mx-auto mt-12 grid max-w-7xl grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              Icon: WalletIcon,
              iconBgClass: 'bg-primary-container',
              iconTextClass: 'text-on-primary-container',
              title: 'Track Everything',
              description:
                'Effortlessly log income and expenses to see your complete financial picture.',
            },
            {
              Icon: SavingsIcon,
              iconBgClass: 'bg-secondary',
              iconTextClass: 'text-on-secondary',
              title: 'Achieve Your Goals',
              description:
                'Set and track savings goals, from a dream vacation to an emergency fund, separate from your daily spending.',
            },
            {
              Icon: LightbulbIcon,
              iconBgClass: 'bg-tertiary-container',
              iconTextClass: 'text-on-tertiary-container',
              title: 'Get Smart Insights',
              description:
                'Go beyond charts with AI-powered summaries and tax tips tailored for Canadians.',
            },
            {
              Icon: FolderIcon,
              iconBgClass: 'bg-secondary-container',
              iconTextClass: 'text-on-secondary-container',
              title: 'Stay Organized',
              description:
                'Organize your spending with custom categories and pin your favorites for quick access.',
            },
          ].map((feature) => {
            const FeatureIcon = feature.Icon;
            return (
              <div
                key={feature.title}
                className="bg-surface-container flex flex-col items-center rounded-2xl p-8 text-center shadow-sm transition-transform hover:scale-105"
              >
                <div className={`rounded-full p-4 ${feature.iconBgClass}`}>
                  <FeatureIcon className={`h-8 w-8 ${feature.iconTextClass}`} />
                </div>
                <h3 className="text-title-large mt-4">{feature.title}</h3>
                <p className="text-body-large mt-2">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default HomePage;
