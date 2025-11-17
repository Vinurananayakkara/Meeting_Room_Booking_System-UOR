import nodemailer from 'nodemailer';

// Create Brevo (Sendinblue) transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp-relay.brevo.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false,
  auth: {
    user: process.env.BREVO_EMAIL,
    pass: process.env.BREVO_API_KEY
  }
});

// Verify transporter configuration (optional - don't block server startup)
if (process.env.BREVO_API_KEY && process.env.BREVO_API_KEY !== 'your_brevo_smtp_api_key_here') {
  transporter.verify((error, success) => {
    if (error) {
      console.log('⚠️  Email configuration warning:', error.message);
      console.log('💡 Emails will not be sent. Please verify your Brevo credentials.');
    } else {
      console.log('✅ Email server is ready to send messages');
    }
  });
} else {
  console.log('⚠️  Email not configured. Set BREVO_EMAIL and BREVO_API_KEY in .env file.');
}

// Send booking confirmation email
export const sendBookingConfirmation = async (reservation) => {
  try {
    const mailOptions = {
      from: `"Hotel Booking System" <${process.env.BREVO_EMAIL}>`,
      to: reservation.guestDetails.email,
      subject: `Booking Confirmation - ${reservation.bookingReference}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
            .detail-label { font-weight: bold; color: #667eea; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Booking Confirmed!</h1>
              <p>Thank you for choosing our hotel</p>
            </div>
            <div class="content">
              <p>Dear ${reservation.guestDetails.firstName} ${reservation.guestDetails.lastName},</p>
              <p>Your reservation has been successfully confirmed. We look forward to welcoming you!</p>
              
              <div class="booking-details">
                <h2 style="color: #667eea; margin-top: 0;">Booking Details</h2>
                <div class="detail-row">
                  <span class="detail-label">Booking Reference:</span>
                  <span><strong>${reservation.bookingReference}</strong></span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Hotel:</span>
                  <span>${reservation.hotel.name}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Room:</span>
                  <span>${reservation.room.name}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Check-in:</span>
                  <span>${new Date(reservation.checkInDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Check-out:</span>
                  <span>${new Date(reservation.checkOutDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Nights:</span>
                  <span>${reservation.numberOfNights}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Guests:</span>
                  <span>${reservation.guests.adults} Adult(s)${reservation.guests.children > 0 ? `, ${reservation.guests.children} Child(ren)` : ''}</span>
                </div>
                <div class="detail-row" style="border-bottom: none; margin-top: 10px; font-size: 18px;">
                  <span class="detail-label">Total Amount:</span>
                  <span style="color: #667eea; font-weight: bold;">$${reservation.pricing.totalAmount.toFixed(2)}</span>
                </div>
              </div>

              ${reservation.guestDetails.specialRequests ? `
                <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0;">
                  <strong>Special Requests:</strong>
                  <p style="margin: 5px 0 0 0;">${reservation.guestDetails.specialRequests}</p>
                </div>
              ` : ''}

              <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #667eea; margin-top: 0;">Hotel Information</h3>
                <p><strong>Address:</strong><br>
                ${reservation.hotel.address.street}<br>
                ${reservation.hotel.address.city}, ${reservation.hotel.address.state} ${reservation.hotel.address.zipCode}<br>
                ${reservation.hotel.address.country}</p>
                <p><strong>Contact:</strong> ${reservation.hotel.contactInfo.phone}</p>
                <p><strong>Check-in Time:</strong> ${reservation.hotel.checkInTime}</p>
                <p><strong>Check-out Time:</strong> ${reservation.hotel.checkOutTime}</p>
              </div>

              <center>
                <a href="${process.env.FRONTEND_URL}/my-bookings" class="button">View My Bookings</a>
              </center>

              <p style="margin-top: 30px;">If you have any questions or need to make changes to your reservation, please contact us at ${reservation.hotel.contactInfo.email}</p>
              
              <p>We look forward to hosting you!</p>
              <p><strong>The Hotel Team</strong></p>
            </div>
            <div class="footer">
              <p>This is an automated email. Please do not reply to this message.</p>
              <p>&copy; ${new Date().getFullYear()} Hotel Booking System. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Booking confirmation email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending booking confirmation email:', error);
    return { success: false, error: error.message };
  }
};

// Send booking cancellation email
export const sendBookingCancellation = async (reservation) => {
  try {
    const mailOptions = {
      from: `"Hotel Booking System" <${process.env.BREVO_EMAIL}>`,
      to: reservation.guestDetails.email,
      subject: `Booking Cancelled - ${reservation.bookingReference}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #dc3545; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Booking Cancelled</h1>
            </div>
            <div class="content">
              <p>Dear ${reservation.guestDetails.firstName} ${reservation.guestDetails.lastName},</p>
              <p>Your booking has been cancelled as requested.</p>
              
              <div class="booking-details">
                <h3>Cancelled Booking Details</h3>
                <p><strong>Booking Reference:</strong> ${reservation.bookingReference}</p>
                <p><strong>Hotel:</strong> ${reservation.hotel.name}</p>
                <p><strong>Check-in Date:</strong> ${new Date(reservation.checkInDate).toLocaleDateString()}</p>
                <p><strong>Check-out Date:</strong> ${new Date(reservation.checkOutDate).toLocaleDateString()}</p>
                ${reservation.cancellation?.reason ? `<p><strong>Reason:</strong> ${reservation.cancellation.reason}</p>` : ''}
              </div>

              <p>If you have any questions about this cancellation or wish to make a new booking, please contact us.</p>
              
              <p>We hope to serve you in the future!</p>
              <p><strong>The Hotel Team</strong></p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} Hotel Booking System. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Cancellation email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending cancellation email:', error);
    return { success: false, error: error.message };
  }
};

// Send welcome email
export const sendWelcomeEmail = async (user) => {
  try {
    const mailOptions = {
      from: `"Hotel Booking System" <${process.env.BREVO_EMAIL}>`,
      to: user.email,
      subject: 'Welcome to Hotel Booking System!',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Welcome!</h1>
              <p>Your account has been created successfully</p>
            </div>
            <div class="content">
              <p>Dear ${user.firstName} ${user.lastName},</p>
              <p>Welcome to Hotel Booking System! We're excited to have you on board.</p>
              
              <p>With your account, you can:</p>
              <ul>
                <li>🔍 Search and browse thousands of hotels</li>
                <li>📅 Book rooms with real-time availability</li>
                <li>💳 Manage your reservations</li>
                <li>⭐ Leave reviews and ratings</li>
                <li>🎁 Access exclusive deals and offers</li>
              </ul>

              <center>
                <a href="${process.env.FRONTEND_URL}/hotels" class="button">Start Exploring Hotels</a>
              </center>

              <p style="margin-top: 30px;">If you have any questions, feel free to contact our support team.</p>
              
              <p>Happy travels!</p>
              <p><strong>The Hotel Booking Team</strong></p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} Hotel Booking System. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Welcome email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending welcome email:', error);
    return { success: false, error: error.message };
  }
};

// Send check-in reminder
export const sendCheckInReminder = async (reservation) => {
  try {
    const mailOptions = {
      from: `"Hotel Booking System" <${process.env.BREVO_EMAIL}>`,
      to: reservation.guestDetails.email,
      subject: `Check-in Reminder - ${reservation.hotel.name}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .highlight { background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: center; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>⏰ Check-in Reminder</h1>
            </div>
            <div class="content">
              <p>Dear ${reservation.guestDetails.firstName},</p>
              
              <div class="highlight">
                <h2 style="margin: 0; color: #667eea;">Your check-in is tomorrow!</h2>
              </div>

              <p>We're looking forward to welcoming you at <strong>${reservation.hotel.name}</strong>.</p>
              
              <p><strong>Booking Reference:</strong> ${reservation.bookingReference}</p>
              <p><strong>Check-in Date:</strong> ${new Date(reservation.checkInDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p><strong>Check-in Time:</strong> ${reservation.hotel.checkInTime}</p>
              
              <p><strong>Hotel Address:</strong><br>
              ${reservation.hotel.address.street}<br>
              ${reservation.hotel.address.city}, ${reservation.hotel.address.state} ${reservation.hotel.address.zipCode}</p>

              <p>Please have your booking reference ready at check-in.</p>
              
              <p>See you soon!</p>
              <p><strong>The Hotel Team</strong></p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} Hotel Booking System. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Check-in reminder sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending check-in reminder:', error);
    return { success: false, error: error.message };
  }
};

// Send meeting room booking confirmation email
export const sendMeetingRoomBookingConfirmation = async (booking) => {
  try {
    const mailOptions = {
      from: `"UOR Meeting Room Booking System" <${process.env.BREVO_EMAIL}>`,
      to: booking.user.email,
      subject: `Meeting Room Booking Confirmed - ${booking.room.name}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
            .detail-label { font-weight: bold; color: #667eea; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Meeting Room Booking Confirmed!</h1>
              <p>Your booking has been confirmed</p>
            </div>
            <div class="content">
              <p>Dear ${booking.user.firstName} ${booking.user.lastName},</p>
              <p>Your meeting room booking has been successfully confirmed. We look forward to hosting your meeting!</p>
              
              <div class="booking-details">
                <h2 style="color: #667eea; margin-top: 0;">Booking Details</h2>
                <div class="detail-row">
                  <span class="detail-label">Room:</span>
                  <span><strong>${booking.room.name}</strong></span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Date:</span>
                  <span>${(() => {
                    try {
                      const dateStr = booking.date;
                      if (dateStr.includes('-')) {
                        const [year, month, day] = dateStr.split('-');
                        const date = new Date(year, month - 1, day);
                        return date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
                      }
                      return dateStr;
                    } catch (e) {
                      return booking.date;
                    }
                  })()}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Time:</span>
                  <span>${booking.startTime} - ${booking.endTime}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Purpose:</span>
                  <span>${booking.purpose}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Attendees:</span>
                  <span>${booking.attendees} person(s)</span>
                </div>
                ${booking.room.capacity ? `
                <div class="detail-row">
                  <span class="detail-label">Room Capacity:</span>
                  <span>${booking.room.capacity} person(s)</span>
                </div>
                ` : ''}
                ${booking.specialRequests ? `
                <div class="detail-row" style="border-bottom: none; margin-top: 10px;">
                  <span class="detail-label">Special Requests:</span>
                  <span>${booking.specialRequests}</span>
                </div>
                ` : ''}
              </div>

              ${booking.room.description ? `
              <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #667eea; margin-top: 0;">Room Information</h3>
                <p>${booking.room.description}</p>
                ${booking.room.hasProjector ? '<p>✅ Projector available</p>' : ''}
                ${booking.room.hasWhiteboard ? '<p>✅ Whiteboard available</p>' : ''}
                ${booking.room.hasVideoConference ? '<p>✅ Video conference equipment available</p>' : ''}
                ${booking.room.hasAirConditioning ? '<p>✅ Air conditioning available</p>' : ''}
              </div>
              ` : ''}

              <center>
                <a href="${process.env.FRONTEND_URL}/my-bookings" class="button">View My Bookings</a>
              </center>

              <p style="margin-top: 30px;">If you have any questions or need to make changes to your booking, please contact us.</p>
              
              <p>We look forward to hosting your meeting!</p>
              <p><strong>The Hotel Team</strong></p>
            </div>
            <div class="footer">
              <p>This is an automated email. Please do not reply to this message.</p>
              <p>&copy; ${new Date().getFullYear()} Hotel Booking System. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Meeting room booking confirmation email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending meeting room booking confirmation email:', error);
    return { success: false, error: error.message };
  }
};

export default {
  sendBookingConfirmation,
  sendBookingCancellation,
  sendWelcomeEmail,
  sendCheckInReminder,
  sendMeetingRoomBookingConfirmation
};
