import React from 'react';
import { Helmet } from 'react-helmet';
import PaymentProofForm from '../components/PaymentProofForm';

const PaymentProof = () => {
  return (
    <>
      <Helmet>
        <title>Payment Proof Submission - SSUET Notes</title>
        <meta name="description" content="Submit your payment proof to upgrade to monthly plan" />
      </Helmet>
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Payment Proof Submission
            </h1>
            <p className="text-gray-600">
              Submit your payment proof to upgrade to the monthly plan and access all videos
            </p>
          </div>
          
          <PaymentProofForm />
        </div>
      </div>
    </>
  );
};

export default PaymentProof; 