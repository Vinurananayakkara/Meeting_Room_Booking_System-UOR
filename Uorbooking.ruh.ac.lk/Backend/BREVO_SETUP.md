# 📧 Brevo Email Setup Guide

This guide will help you set up Brevo (formerly Sendinblue) for sending emails in your Hotel Booking System.

## 🚀 Quick Setup

### Step 1: Create a Brevo Account

1. Go to [Brevo.com](https://www.brevo.com/)
2. Click **"Sign Up Free"**
3. Fill in your details:
   - Email: `vinurananayakkara24@gmail.com` (or your email)
   - Password: Create a strong password
   - Company name: "Hotel Booking System" (or your company)
4. Verify your email address

### Step 2: Get Your SMTP API Key

1. **Login to Brevo Dashboard**
2. Click on your name (top right) → **"SMTP & API"**
3. Click on **"SMTP"** tab
4. Click **"Create a new SMTP key"**
5. Give it a name: "Hotel Booking System"
6. **Copy the API key** (you'll only see it once!)

### Step 3: Configure Your Backend

1. **Open your Backend `.env` file:**
   ```
   Backend/.env
   ```

2. **Add/Update these lines:**
   ```env
   # Brevo Email Configuration
   EMAIL_HOST=smtp-relay.brevo.com
   EMAIL_PORT=587
   BREVO_EMAIL=vinurananayakkara24@gmail.com
   BREVO_API_KEY=your_copied_api_key_here
   ```

3. **Replace `your_copied_api_key_here` with your actual API key**

### Step 4: Verify Sender Email

1. In Brevo Dashboard, go to **"Senders"** → **"Senders & IP"**
2. Click **"Add a sender"**
3. Enter:
   - Email: `vinurananayakkara24@gmail.com`
   - Name: "Hotel Booking System"
4. Click **"Add"**
5. **Check your email** and click the verification link
6. Wait for approval (usually instant)

### Step 5: Install Dependencies

```bash
cd Backend
npm install
```

This will install `nodemailer` which is already in your package.json.

### Step 6: Test the Email System

1. **Start your backend server:**
   ```bash
   npm run dev
   ```

2. **You should see:**
   ```
   ✅ Email server is ready to send messages
   ```

3. **Test by registering a new user or making a booking!**

## 📨 Emails That Will Be Sent

### 1. **Welcome Email** 🎉
- **Trigger:** User registration
- **Sent to:** New user's email
- **Content:** Welcome message with account features

### 2. **Booking Confirmation** ✅
- **Trigger:** Successful reservation
- **Sent to:** Guest email
- **Content:** 
  - Booking reference
  - Hotel details
  - Check-in/Check-out dates
  - Room information
  - Total amount
  - Hotel contact info

### 3. **Booking Cancellation** ❌
- **Trigger:** Reservation cancelled
- **Sent to:** Guest email
- **Content:**
  - Cancellation confirmation
  - Booking details
  - Cancellation reason

### 4. **Check-in Reminder** ⏰
- **Trigger:** Day before check-in
- **Sent to:** Guest email
- **Content:**
  - Reminder about upcoming check-in
  - Hotel address
  - Check-in time
  - Booking reference

## 🎨 Email Templates

All emails are beautifully designed with:
- ✅ Responsive HTML design
- ✅ Hotel branding colors
- ✅ Professional layout
- ✅ Clear call-to-action buttons
- ✅ Mobile-friendly

## 🔧 Brevo Free Plan Limits

- **300 emails per day** (Free plan)
- **Unlimited contacts**
- **Email templates**
- **SMTP relay**

For production, consider upgrading to a paid plan for higher limits.

## 🧪 Testing Emails

### Test Registration Email:
```bash
# Use Postman or curl
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "your-test-email@gmail.com",
    "password": "password123",
    "firstName": "Test",
    "lastName": "User",
    "phone": "+1234567890"
  }'
```

### Test Booking Confirmation:
1. Login to the frontend
2. Search for a hotel
3. Make a booking
4. Check your email!

## 📊 Monitor Email Delivery

1. **Go to Brevo Dashboard**
2. Click **"Statistics"** → **"Email"**
3. View:
   - Emails sent
   - Delivery rate
   - Open rate
   - Click rate

## 🐛 Troubleshooting

### Error: "Email configuration error"

**Solution:**
1. Check your API key is correct
2. Verify sender email is verified in Brevo
3. Check `.env` file has correct values

### Emails not sending

**Solution:**
1. Check Brevo dashboard for errors
2. Verify you haven't exceeded daily limit (300/day)
3. Check spam folder
4. Verify sender email is verified

### "Authentication failed"

**Solution:**
1. Regenerate SMTP API key in Brevo
2. Update `.env` file with new key
3. Restart backend server

## 🔐 Security Best Practices

1. ✅ **Never commit `.env` file to Git**
2. ✅ **Keep API key secret**
3. ✅ **Use environment variables**
4. ✅ **Verify sender emails**
5. ✅ **Monitor email usage**

## 📈 Upgrade Options

### Brevo Pricing:
- **Free:** 300 emails/day
- **Starter ($25/month):** 20,000 emails/month
- **Business ($65/month):** 100,000 emails/month
- **Enterprise:** Custom pricing

## 🎯 Next Steps

1. ✅ Set up Brevo account
2. ✅ Get SMTP API key
3. ✅ Configure `.env` file
4. ✅ Verify sender email
5. ✅ Test email sending
6. ✅ Monitor delivery rates

## 📞 Support

- **Brevo Support:** support@brevo.com
- **Brevo Documentation:** [docs.brevo.com](https://developers.brevo.com/)
- **Brevo Status:** [status.brevo.com](https://status.brevo.com/)

## ✅ Verification Checklist

- [ ] Brevo account created
- [ ] Email verified
- [ ] SMTP API key generated
- [ ] Sender email verified
- [ ] `.env` file configured
- [ ] Backend server started
- [ ] "Email server ready" message shown
- [ ] Test email sent successfully
- [ ] Email received in inbox

---

**Congratulations! 🎉** Your email system is now configured with Brevo!

## 📝 Example `.env` Configuration

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/hotel_booking_system

# JWT Secret
JWT_SECRET=f3bd7fa18c0a9f94e53488e586c0fabc
JWT_EXPIRE=7d

# Frontend URL
FRONTEND_URL=http://localhost:5173

# Brevo Email Configuration
EMAIL_HOST=smtp-relay.brevo.com
EMAIL_PORT=587
BREVO_EMAIL=vinurananayakkara24@gmail.com
BREVO_API_KEY=xkeysib-abc123def456ghi789jkl012mno345pqr678stu901vwx234yz-example

# Stripe (Optional)
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

Replace `BREVO_API_KEY` with your actual key from Brevo dashboard!
