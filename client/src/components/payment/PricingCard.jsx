import { cn } from '../../utils/constants.js';
import { CheckIcon } from '@heroicons/react/24/outline';

const PricingCard = ({
  plan,
  isPopular = false,
  onSelect,
  currentPlan = null,
  disabled = false
}) => {
  const isMonthly = plan === 'MONTHLY';
  const price = isMonthly ? 99 : 499;
  const period = isMonthly ? '/month' : '/year';
  const savings = isMonthly ? null : 'Save 58%';

  return (
    <div
      className={cn(
        'relative bg-white rounded-2xl shadow-lg p-8 transition-all duration-300',
        isPopular && 'ring-2 ring-primary-600 scale-105',
        disabled && 'opacity-75'
      )}
    >
      {isPopular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
          <span className="bg-primary-600 text-white text-xs font-bold px-4 py-1 rounded-full">
            Most Popular
          </span>
        </div>
      )}

      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          {isMonthly ? 'Monthly' : 'Yearly'}
        </h3>
        <div className="flex items-baseline justify-center">
          <span className="text-4xl font-bold text-gray-900">₹{price}</span>
          <span className="text-gray-500 ml-2">{period}</span>
        </div>
        {savings && (
          <span className="inline-block mt-2 bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full">
            {savings}
          </span>
        )}
      </div>

      <ul className="space-y-4 mb-8">
        <li className="flex items-center">
          <CheckIcon className="w-5 h-5 text-green-500 mr-3" />
          <span className="text-gray-700">Unlimited tool usage</span>
        </li>
        <li className="flex items-center">
          <CheckIcon className="w-5 h-5 text-green-500 mr-3" />
          <span className="text-gray-700">No watermarks</span>
        </li>
        <li className="flex items-center">
          <CheckIcon className="w-5 h-5 text-green-500 mr-3" />
          <span className="text-gray-700">100MB max file size</span>
        </li>
        <li className="flex items-center">
          <CheckIcon className="w-5 h-5 text-green-500 mr-3" />
          <span className="text-gray-700">File history & dashboard</span>
        </li>
        <li className="flex items-center">
          <CheckIcon className="w-5 h-5 text-green-500 mr-3" />
          <span className="text-gray-700">Priority processing</span>
        </li>
        <li className="flex items-center">
          <CheckIcon className="w-5 h-5 text-green-500 mr-3" />
          <span className="text-gray-700">Ad-free experience</span>
        </li>
        <li className="flex items-center">
          <CheckIcon className="w-5 h-5 text-green-500 mr-3" />
          <span className="text-gray-700">Unlimited resumes</span>
        </li>
      </ul>

      <button
        onClick={() => onSelect(plan)}
        disabled={disabled || currentPlan === plan}
        className={cn(
          'w-full py-3 px-6 rounded-xl font-semibold transition-all duration-300',
          currentPlan === plan
            ? 'bg-green-100 text-green border-2 border-green-600'
            : isPopular
            ? 'bg-primary-600 text-white hover:bg-primary-700'
            : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
        )}
      >
        {currentPlan === plan ? 'Current Plan' : `Subscribe for ${isMonthly ? '₹99/mo' : '₹499/yr'}`}
      </button>

      {isMonthly && (
        <p className="text-xs text-gray-500 text-center mt-3">
          Billed monthly. Cancel anytime.
        </p>
      )}
      {!isMonthly && (
        <p className="text-xs text-gray-500 text-center mt-3">
          Billed annually (₹41.58/month). 58% savings!
        </p>
      )}
    </div>
  );
};

export { PricingCard };
