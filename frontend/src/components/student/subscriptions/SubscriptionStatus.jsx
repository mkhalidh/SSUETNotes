import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';

const badgeBase = (header) =>
  header
    ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap'
    : 'inline-flex items-center gap-1.5 px-4 py-2 my-2 rounded-xl text-sm font-medium';

const CheckIcon = () => (
  <svg className="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
      clipRule="evenodd"
    />
  </svg>
);

const WarningIcon = () => (
  <svg className="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
    <path
      fillRule="evenodd"
      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
      clipRule="evenodd"
    />
  </svg>
);

const SubscriptionStatus = ({ variant = 'sidebar' }) => {
  const header = variant === 'header';
  const { user, token } = useSelector((state) => state.auth) || {};
  const [subscriptionStatus, setSubscriptionStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && token) {
      fetchSubscriptionStatus();
    }
  }, [user, token]);

  const fetchSubscriptionStatus = async () => {
    try {
      const response = await axios.get('/api/users/subscription-status', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setSubscriptionStatus(response.data.data);
    } catch (error) {
      console.error('Error fetching subscription status:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2">
        <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-[var(--sd-accent)] border-t-transparent" />
        {header ? null : <span className="text-sm text-[var(--sd-text-secondary)]">Loading...</span>}
      </div>
    );
  }

  if (!subscriptionStatus) {
    return null;
  }

  const { plan, isInTrial, trialDaysRemaining, canAccessVideos } = subscriptionStatus;

  if (isInTrial) {
    return (
      <span
        className={`${badgeBase(header)} ${
          header
            ? 'bg-[var(--sd-badge-warning-bg)] text-[var(--sd-badge-warning-text)] border border-[var(--sd-badge-warning-text)]/20'
            : 'bg-[#f59e0b] text-white'
        }`}
      >
        <CheckIcon />
        Trial: {trialDaysRemaining} {trialDaysRemaining === 1 ? 'day' : 'days'}
      </span>
    );
  }

  if (plan === 'monthly' && canAccessVideos) {
    return (
      <span
        className={`${badgeBase(header)} ${
          header
            ? 'bg-[var(--sd-badge-success-bg)] text-[var(--sd-badge-success-text)]'
            : 'bg-green-100 text-green-800 text-xs'
        }`}
      >
        <CheckIcon />
        Monthly Plan
      </span>
    );
  }

  if (plan === 'yearly' && canAccessVideos) {
    return (
      <span
        className={`${badgeBase(header)} ${
          header
            ? 'bg-[var(--sd-accent-muted)] text-[var(--sd-accent)]'
            : 'bg-purple-100 text-purple-800 text-xs'
        }`}
      >
        <CheckIcon />
        Yearly Plan
      </span>
    );
  }

  return (
    <span
      className={`${badgeBase(header)} ${
        header
          ? 'bg-red-500/10 text-red-500 border border-red-500/20'
          : 'bg-red-100 text-red-800 text-xs'
      }`}
    >
      <WarningIcon />
      Trial Expired
    </span>
  );
};

export default SubscriptionStatus;
