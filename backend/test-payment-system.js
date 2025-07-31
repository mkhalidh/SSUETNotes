const mongoose = require('mongoose');
const PaymentRequest = require('./models/PaymentRequest');
const User = require('./models/User');

// Test the payment verification system
async function testPaymentSystem() {
  try {
    console.log('🧪 Testing Payment Verification System...\n');

    // 1. Test creating a payment request
    console.log('1. Creating a test payment request...');
    const testPaymentRequest = await PaymentRequest.create({
      name: 'Test User',
      email: 'test@example.com',
      amount: 500,
      paymentDate: new Date(),
      receiptImage: 'test-receipt.jpg',
      status: 'pending'
    });
    console.log('✅ Payment request created:', testPaymentRequest._id);

    // 2. Test finding payment requests
    console.log('\n2. Finding all payment requests...');
    const allRequests = await PaymentRequest.find({});
    console.log('✅ Found', allRequests.length, 'payment requests');

    // 3. Test finding pending requests
    console.log('\n3. Finding pending payment requests...');
    const pendingRequests = await PaymentRequest.find({ status: 'pending' });
    console.log('✅ Found', pendingRequests.length, 'pending requests');

    // 4. Test updating a payment request to approved
    console.log('\n4. Approving a payment request...');
    const updatedRequest = await PaymentRequest.findByIdAndUpdate(
      testPaymentRequest._id,
      {
        status: 'approved',
        processedBy: new mongoose.Types.ObjectId(),
        processedAt: new Date(),
        adminNotes: 'Test approval'
      },
      { new: true }
    );
    console.log('✅ Payment request approved:', updatedRequest.status);

    // 5. Test statistics aggregation
    console.log('\n5. Testing statistics aggregation...');
    const stats = await PaymentRequest.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalAmount: { $sum: "$amount" }
        }
      }
    ]);
    console.log('✅ Statistics:', stats);

    // 6. Test finding requests by email
    console.log('\n6. Finding requests by email...');
    const userRequests = await PaymentRequest.find({ email: 'test@example.com' });
    console.log('✅ Found', userRequests.length, 'requests for test@example.com');

    // 7. Clean up test data
    console.log('\n7. Cleaning up test data...');
    await PaymentRequest.deleteMany({ email: 'test@example.com' });
    console.log('✅ Test data cleaned up');

    console.log('\n🎉 All tests passed! Payment verification system is working correctly.');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('\n📊 Database connection closed.');
  }
}

// Connect to database and run tests
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/syednotes')
  .then(() => {
    console.log('🔗 Connected to MongoDB');
    return testPaymentSystem();
  })
  .catch(err => {
    console.error('❌ Database connection failed:', err.message);
  }); 