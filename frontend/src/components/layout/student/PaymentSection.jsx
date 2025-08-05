import React from 'react';
import PaymentProofForm from '../../student/Payment/PaymentProofForm';
import PaymentStatus from '../../student/Payment/PaymentStatus';

const PaymentSection = () => (
  <section>
    <h2 className="text-2xl font-bold mb-6 text-[#3b82f6]">Payment Verification</h2>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="text-center mb-8">
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Submit Payment Proof</h3>
          <p className="text-gray-600">Upload your Easypaisa payment receipt to verify your subscription</p>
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