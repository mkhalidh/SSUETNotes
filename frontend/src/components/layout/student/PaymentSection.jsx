import React from 'react';
import PaymentProofForm from '../../student/Payment/PaymentProofForm';
import PaymentStatus from '../../student/Payment/PaymentStatus';

const PaymentSection = () => (
  <section>
    <h2 className="text-2xl font-bold mb-6 circle w-[300px] text-center text-white">Payment Verification</h2>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="dark-card p-8">
        <div className="text-center mb-8">
          <h3 className="text-xl font-semibold text-white mb-2">Submit Payment Proof</h3>
          <p className="text-[#a0a0a0]">Upload your Easypaisa payment receipt to verify your subscription</p>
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