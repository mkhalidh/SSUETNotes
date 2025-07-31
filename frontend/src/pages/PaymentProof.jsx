import React from 'react';
import PaymentProofForm from '../components/PaymentProofForm';

const PaymentProof = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Payment Proof Submission
          </h1>
          <p className="text-gray-600">
            Submit your payment proof to verify your subscription
          </p>
        </div>
        
        <PaymentProofForm />
      </div>
    </div>
  );
};

export default PaymentProof; 