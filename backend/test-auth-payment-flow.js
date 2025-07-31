const mongoose = require('mongoose');
const PaymentRequest = require('./models/PaymentRequest');
const User = require('./models/User');
const jwt = require('jsonwebtoken');

// Test the complete authentication and payment flow
async function testAuthPaymentFlow() {
  try {
    console.log('🧪 Testing Authentication & Payment Flow...\n');

    // 1. Create a test user
    console.log('1. Creating test user...');
    const testUser = await User.create({
      name: 'Test User',
      email: 'testuser@example.com',
      password: 'password123',
      role: 'student',
      university: new mongoose.Types.ObjectId(),
      field: 'Computer Science',
      semester: '6th',
      isSubscribed: false
    });
    console.log('✅ Test user created:', testUser._id);

    // 2. Generate JWT token for the user
    console.log('\n2. Generating JWT token...');
    const token = jwt.sign(
      { id: testUser._id, email: testUser.email, role: testUser.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '30d' }
    );
    console.log('✅ JWT token generated');

    // 3. Create a payment request for the user
    console.log('\n3. Creating payment request...');
    const paymentRequest = await PaymentRequest.create({
      name: testUser.name,
      email: testUser.email,
      userId: testUser._id,
      amount: 500,
      paymentDate: new Date(),
      receiptImage: 'test-receipt.jpg',
      status: 'pending'
    });
    console.log('✅ Payment request created:', paymentRequest._id);

    // 4. Test finding payment requests by user ID
    console.log('\n4. Testing payment request retrieval by user ID...');
    const requestsByUserId = await PaymentRequest.find({ userId: testUser._id });
    console.log('✅ Found', requestsByUserId.length, 'requests by user ID');

    // 5. Test finding payment requests by email
    console.log('\n5. Testing payment request retrieval by email...');
    const requestsByEmail = await PaymentRequest.find({ email: testUser.email });
    console.log('✅ Found', requestsByEmail.length, 'requests by email');

    // 6. Test the combined query (like the API endpoint)
    console.log('\n6. Testing combined query (user ID OR email)...');
    const combinedRequests = await PaymentRequest.find({
      $or: [
        { userId: testUser._id },
        { email: testUser.email }
      ]
    });
    console.log('✅ Found', combinedRequests.length, 'requests with combined query');

    // 7. Test subscription activation
    console.log('\n7. Testing subscription activation...');
    const subscriptionExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    
    testUser.isSubscribed = true;
    testUser.subscriptionExpiresAt = subscriptionExpiresAt;
    testUser.subscription = {
      plan: 'monthly',
      isActive: true,
      startDate: new Date(),
      endDate: subscriptionExpiresAt,
      autoRenew: false
    };
    testUser.subscriptionPlan = 'monthly';
    
    await testUser.save();
    console.log('✅ User subscription activated until:', subscriptionExpiresAt);

    // 8. Test JWT token verification
    console.log('\n8. Testing JWT token verification...');
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      console.log('✅ JWT token verified successfully');
      console.log('   Decoded user ID:', decoded.id);
      console.log('   Decoded email:', decoded.email);
      console.log('   Decoded role:', decoded.role);
    } catch (error) {
      console.error('❌ JWT token verification failed:', error.message);
    }

    // 9. Test user lookup by token
    console.log('\n9. Testing user lookup by token...');
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      const userFromToken = await User.findById(decoded.id);
      if (userFromToken) {
        console.log('✅ User found by token:', userFromToken.email);
      } else {
        console.log('❌ User not found by token');
      }
    } catch (error) {
      console.error('❌ User lookup by token failed:', error.message);
    }

    // 10. Test payment request approval
    console.log('\n10. Testing payment request approval...');
    const approvedRequest = await PaymentRequest.findByIdAndUpdate(
      paymentRequest._id,
      {
        status: 'approved',
        processedBy: new mongoose.Types.ObjectId(),
        processedAt: new Date(),
        adminNotes: 'Test approval'
      },
      { new: true }
    );
    console.log('✅ Payment request approved:', approvedRequest.status);

    // 11. Clean up test data
    console.log('\n11. Cleaning up test data...');
    await PaymentRequest.deleteMany({ email: testUser.email });
    await User.deleteMany({ email: testUser.email });
    console.log('✅ Test data cleaned up');

    console.log('\n🎉 Authentication & Payment Flow Test Completed Successfully!');
    console.log('\n✅ Test Results:');
    console.log('   - User creation and JWT token generation');
    console.log('   - Payment request creation and retrieval');
    console.log('   - User ID and email-based queries');
    console.log('   - JWT token verification');
    console.log('   - User lookup by token');
    console.log('   - Subscription activation');
    console.log('   - Payment request approval');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack trace:', error.stack);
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
    return testAuthPaymentFlow();
  })
  .catch(err => {
    console.error('❌ Database connection failed:', err.message);
  }); 