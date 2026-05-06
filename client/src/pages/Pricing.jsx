import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { paymentAPI } from '../services/api.js';
import { PricingCard } from '../components/payment/PricingCard.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import { toast } from 'react-hot-toast';
import { PLAN_PRICES } from '../utils/constants.js';
import { CheckIcon, SparklesIcon } from '@heroicons/react/24/outline';

const Pricing = () => {
  const { isAuthenticated, isPremium, user, refreshProfile } = useAuth();
  const [processingPlan, setProcessingPlan] = useState(null);

  const handleSelectPlan = async (planType) => {
    if (!isAuthenticated) {
      toast.error('Please login to subscribe');
      return;
    }

    if (isPremium) {
      toast.success('You are already on a premium plan!');
      return;
    }

    setProcessingPlan(planType);

    try {
      // Create order
      const res = await paymentAPI.createOrder(planType);
      const { orderId, amount, currency, key, plan } = res.data.data;

      // Load Razorpay script if not loaded
      if (!window.Razorpay) {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        document.body.appendChild(script);

        await new Promise((resolve) => {
          script.onload = resolve;
          script.onerror = () => {
            throw new Error('Failed to load Razorpay checkout');
          };
        });
      }

      // Open Razorpay checkout
      const options = {
        key,
        amount,
        currency,
        name: 'ToolHub',
        description: `${plan === 'MONTHLY' ? 'Monthly' : 'Yearly'} Premium Plan`,
        orderId,
        handler: async (response) => {
          try {
            const verifyRes = await paymentAPI.verifyPayment(
              response.razorpay_order_id,
              response.razorpay_payment_id,
              response.razorpay_signature,
              planType
            );

            toast.success('Payment successful! Premium activated.');
            await refreshProfile();
            setProcessingPlan(null);
          } catch (error) {
            toast.error('Payment verification failed');
            setProcessingPlan(null);
          }
        },
        theme: {
          color: '#2563eb'
        },
        modal: {
          ondismiss: () => {
            setProcessingPlan(null);
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();

      razorpay.on('payment.failed', (response) => {
        toast.error('Payment failed. Please try again.');
        setProcessingPlan(null);
      });
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create payment order';
      toast.error(message);
      setProcessingPlan(null);
    }
  };

  const pricingPlans = ['MONTHLY', 'YEARLY'];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Plan
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Upgrade to Premium and enjoy unlimited access to all tools, no watermarks, and premium features.
            {!isAuthenticated && ' Sign up first to subscribe!'}
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-16">
          {pricingPlans.map((plan) => (
            <div key={plan} className="relative">
              <PricingCard
                plan={plan}
                isPopular={plan === 'YEARLY'}
                onSelect={handleSelectPlan}
                currentPlan={isPremium ? (plan === 'YEARLY' ? 'YEARLY' : 'MONTHLY') : null}
                disabled={processingPlan === plan}
              />
              {processingPlan === plan && (
                <div className="absolute inset-0 bg-white bg-opacity-75 rounded-2xl flex items-center justify-center">
                  <Spinner size="lg" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Features Comparison */}
        <div className="bg-white rounded-2xl shadow-sm p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
            Compare Plans
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-4 px-4">Feature</th>
                  <th className="text-center py-4 px-4">Free</th>
                  <th className="text-center py-4 px-4 bg-primary-50 rounded-l-lg">
                    <div className="flex items-center justify-center space-x-2">
                      <SparklesIcon className="w-5 h-5 text-primary-600" />
                      <span className="font-bold text-primary-600">Premium</span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  { feature: 'Tool Usage', free: '5 per day', premium: 'Unlimited' },
                  { feature: 'Max File Size', free: '10 MB', premium: '100 MB' },
                  { feature: 'Watermarks', free: 'Yes', premium: 'No' },
                  { feature: 'Ads', free: 'Displayed', premium: 'Ad-free' },
                  { feature: 'File History', free: 'No', premium: 'Yes (saved)' },
                  { feature: 'Resume Saves', free: '1', premium: 'Unlimited' },
                  { feature: 'Processing Speed', free: 'Standard', premium: 'Priority' },
                  { feature: 'Customer Support', free: 'Community', premium: 'Priority' }
                ].map((row, idx) => (
                  <tr key={idx} className="border-b border-gray-100 last:border-0">
                    <td className="py-4 px-4 text-gray-700">{row.feature}</td>
                    <td className="text-center py-4 px-4 text-gray-600">{row.free}</td>
                    <td className="text-center py-4 px-4 bg-primary-50 font-medium text-primary-700 rounded-r-lg">
                      {row.premium}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-2xl shadow-sm p-8">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
            Frequently Asked Questions
          </h2>

          <div className="space-y-6 max-w-3xl mx-auto">
            {[
              {
                q: 'What payment methods do you accept?',
                a: 'We accept all major credit/debit cards, UPI, net banking, and wallet payments through Razorpay.'
              },
              {
                q: 'Can I cancel anytime?',
                a: 'Yes! You can cancel your subscription anytime. You will retain premium benefits until the end of your billing period.'
              },
              {
                q: 'Do you offer refunds?',
                a: 'We offer a 7-day refund policy for first-time subscribers. Contact support within 7 days of purchase.'
              },
              {
                q: 'What happens if I exceed my daily limits?',
                a: 'Free users are limited to 5 uses per day per tool. Premium users have unlimited access.'
              },
              {
                q: 'Are my files stored permanently?',
                a: 'Free users: Files are automatically deleted after 1 hour. Premium users: Files are saved in your dashboard indefinitely.'
              }
            ].map((faq, idx) => (
              <div key={idx} className="border-b border-gray-200 pb-4 last:border-0">
                <h3 className="font-semibold text-gray-900 mb-2">{faq.q}</h3>
                <p className="text-gray-600 text-sm">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
