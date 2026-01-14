# VIPERTECHS Payment Platform

A comprehensive payment integration platform supporting M-Pesa (Daraja 3.0) and Airtel Money with AI-powered payment prompts, SMS notifications, bulk payment processing, and developer API.

## Features

### Core Payment Features
- **M-Pesa Integration** - Daraja 3.0 API with STK Push
- **Airtel Money Integration** - USSD Push collection
- **AI-Powered Prompts** - OpenAI-generated payment descriptions
- **Phone Number Validation** - Automatic network detection
- **Real-time Status Updates** - Transaction polling and webhooks

### Notification System
- **Email Notifications** - Payment success/failure alerts
- **SMS Notifications** - Africa's Talking integration
- **Webhook Events** - Real-time callback processing

### Bulk Payment Processing
- **CSV Upload** - Batch payment requests
- **Validation Engine** - Pre-processing validation
- **Progress Tracking** - Real-time batch status
- **Error Reporting** - Detailed failure logs

### Developer Portal
- **API Documentation** - Complete REST API reference
- **Code Examples** - cURL, Python, JavaScript
- **Webhook Guide** - Integration instructions
- **API Key Management** - Secure authentication

### Analytics & Reporting
- **Transaction Dashboard** - Volume and success metrics
- **Revenue Tracking** - Payment method breakdown
- **Export Functionality** - CSV and PDF reports
- **Webhook Logs** - Event history and debugging

## Technology Stack

### Frontend
- **React 19** with TypeScript
- **Vite** for build tooling
- **TailwindCSS** for styling
- **Radix UI** + shadcn/ui components
- **tRPC** for type-safe API calls
- **Wouter** for routing

### Backend
- **Express** server
- **tRPC** for API layer
- **Drizzle ORM** for database
- **MySQL/TiDB** database
- **Manus OAuth** for authentication

### External Services
- **M-Pesa Daraja 3.0 API**
- **Airtel Money API**
- **OpenAI API** (gpt-4.1-mini)
- **Africa's Talking SMS**

## Project Structure

```
vipertechs-pay-app/
├── client/                 # Frontend React application
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── pages/          # Page components
│       ├── hooks/          # Custom React hooks
│       └── lib/            # Utility functions
├── server/                 # Backend services
│   ├── _core/             # Core server setup
│   ├── mpesaService.ts    # M-Pesa integration
│   ├── airtelService.ts   # Airtel Money integration
│   ├── openaiService.ts   # AI prompt generation
│   ├── smsService.ts      # SMS notifications
│   ├── emailService.ts    # Email notifications
│   ├── bulkPaymentService.ts  # Bulk processing
│   ├── webhookHandler.ts  # Webhook processing
│   ├── paymentRouter.ts   # Payment routing logic
│   ├── routers.ts         # tRPC routers
│   └── db.ts              # Database operations
├── drizzle/               # Database schema and migrations
│   └── schema.ts          # Database schema definitions
└── shared/                # Shared types and constants
```

## Environment Variables

Create a `.env` file in the project root:

```bash
# Database
DATABASE_URL=mysql://user:password@host:port/database

# M-Pesa Daraja 3.0
DARAJA_CONSUMER_KEY=your_consumer_key
DARAJA_CONSUMER_SECRET=your_consumer_secret
DARAJA_BUSINESS_SHORT_CODE=your_shortcode
DARAJA_PASSKEY=your_passkey
DARAJA_BASE_URL=https://sandbox.safaricom.co.ke
DARAJA_CALLBACK_URL=https://your-domain.com/webhook/mpesa

# Airtel Money
AIRTEL_CLIENT_ID=your_client_id
AIRTEL_CLIENT_SECRET=your_client_secret
AIRTEL_MSISDN=your_msisdn
AIRTEL_BASE_URL=https://api.airtel.africa
AIRTEL_CALLBACK_URL=https://your-domain.com/webhook/airtel

# OpenAI
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4.1-mini

# Africa's Talking SMS
AFRICASTALKING_API_KEY=your_api_key
AFRICASTALKING_USERNAME=your_username
AFRICASTALKING_FROM=VIPERTECHS
SMS_NOTIFICATIONS_ENABLED=true
```

## Installation

```bash
# Install dependencies
pnpm install

# Generate database migrations
pnpm db:push

# Run development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

## Development

```bash
# Type checking
pnpm check

# Run tests
pnpm test

# Format code
pnpm format
```

## API Endpoints

### Payment Initiation
```bash
POST /v1/payments
Content-Type: application/json
Authorization: Bearer YOUR_API_KEY

{
  "phoneNumber": "+254712345678",
  "amount": 100,
  "contextData": "Payment for service",
  "network": "mpesa"
}
```

### Get Transaction Status
```bash
GET /v1/payments/:transactionId
Authorization: Bearer YOUR_API_KEY
```

### List Transactions
```bash
GET /v1/payments?limit=50&status=success
Authorization: Bearer YOUR_API_KEY
```

### Bulk Payment Upload
```bash
POST /v1/bulk-payments
Content-Type: application/json
Authorization: Bearer YOUR_API_KEY

{
  "csvContent": "phoneNumber,amount,contextData,network\n+254712345678,100,Service,mpesa",
  "fileName": "payments.csv"
}
```

## Webhook Events

Configure your webhook URL to receive POST requests:

```json
{
  "event": "payment.success",
  "transactionId": "TXN-1234567890",
  "phoneNumber": "+254712345678",
  "amount": 100,
  "network": "mpesa",
  "status": "success",
  "timestamp": "2026-01-14T12:00:00Z",
  "metadata": {
    "accountReference": "TXN-1234567890",
    "mpesaReceiptNumber": "QAB1CD2EFG"
  }
}
```

## Database Schema

### Tables
- **users** - User accounts and authentication
- **transactions** - Payment transaction records
- **bulkPayments** - Bulk payment batch records
- **bulkPaymentItems** - Individual bulk payment items
- **merchantConfigs** - Merchant API credentials
- **paymentLogs** - Payment event audit trail
- **webhookEvents** - Webhook callback logs

## Testing

The project includes comprehensive test coverage:

```bash
# Run all tests
pnpm test

# Test files
server/phoneUtils.test.ts       # Phone validation tests
server/paymentRouter.test.ts    # Payment routing tests
server/emailService.test.ts     # Email service tests
server/smsService.test.ts       # SMS service tests
server/auth.logout.test.ts      # Authentication tests
```

## Deployment

1. Set up production database (MySQL/TiDB)
2. Configure environment variables
3. Run database migrations: `pnpm db:push`
4. Build the application: `pnpm build`
5. Start the server: `pnpm start`

## Security Considerations

- All API endpoints require authentication
- Webhook signatures should be verified
- API keys should be stored securely
- Rate limiting is enforced (100 req/min)
- Phone numbers are validated before processing
- Transaction data is encrypted at rest

## Support

For questions or issues:
- Email: support@vipertechs.com
- Documentation: https://docs.vipertechs.com
- API Reference: https://api.vipertechs.com/docs

## License

MIT License - Copyright 2025 VIPERTECHS

## Acknowledgments

- M-Pesa Daraja API by Safaricom
- Airtel Money API by Airtel Africa
- OpenAI API for AI-powered features
- Africa's Talking for SMS services
- Manus Platform for OAuth and hosting
