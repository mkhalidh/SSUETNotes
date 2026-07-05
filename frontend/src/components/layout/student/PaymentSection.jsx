import React from 'react';
import PaymentProofForm from '../../student/Payment/PaymentProofForm';
import PaymentStatus from '../../student/Payment/PaymentStatus';
import StudentSectionHeader from './StudentSectionHeader';

const PaymentIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
  </svg>
);

const PaymentSection = () => (
  <section>
    <StudentSectionHeader
      title="Payment Verification"
      subtitle="Submit your payment proof and track verification status"
      icon={PaymentIcon}
    />
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="dark-card p-6 lg:p-8">
        <div className="text-center mb-8">
          <h3 className="text-xl font-semibold text-[var(--sd-text-primary)] mb-2">Submit Payment Proof</h3>
          <p className="text-[var(--sd-text-secondary)]">Upload your Easypaisa payment receipt to verify your subscription</p>
        </div>
        <PaymentProofForm />
      </div>
      <div>
        <PaymentStatus />
      </div>
    </div>
  </section>
);

export default PaymentSection;
