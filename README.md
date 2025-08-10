# FamilyBills - Senior Care Bill Management

A comprehensive web application for managing bills and finances for senior family members.

## 🚀 Features

- **Family Member Management**: Add and manage multiple senior family members with detailed profiles
- **Bill Tracking**: Track bills across categories (utilities, healthcare, insurance, etc.)
- **Payment Processing**: Simulate payments with multiple payment methods
- **Family Collaboration**: Multi-user family access with role-based permissions
- **Messaging System**: Family communication hub with @mentions and notifications
- **Email Invitations**: Invite family members via email with secure tokens
- **Notification Center**: Real-time notifications for bills, payments, messages, and family activities
- **Email Notifications**: Automated email alerts with user preferences and quiet hours
- **Analytics Dashboard**: View spending trends, category breakdowns, and financial insights
- **Calendar View**: Visual calendar showing due dates and payment schedules
- **Search & Filtering**: Advanced search and filtering across all bills
- **Activity Feed**: Track all activities and changes in the system

## 🗄️ Database Setup with Neon

### Step 1: Create a Neon Account

1. Go to [Neon](https://neon.tech) and create a free account
2. Create a new project
3. Copy your connection string from the Neon dashboard

### Step 2: Configure Environment Variables

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Update `.env.local` with your Neon database URLs:
   ```env
   DATABASE_URL="postgresql://username:password@hostname/dbname?sslmode=require"
   DIRECT_URL="postgresql://username:password@hostname/dbname?sslmode=require"
   ```

### Step 3: Set Up the Database

1. Generate the Prisma client:
   ```bash
   npm run db:generate
   ```

2. Push the schema to your database:
   ```bash
   npm run db:push
   ```

3. Seed the database with sample data:
   ```bash
   npm run db:seed
   ```

## 🛠️ Development Setup

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up your database (see Database Setup above)

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📊 Database Commands

- **Generate Prisma client**: `npm run db:generate`
- **Push schema changes**: `npm run db:push`
- **Create migration**: `npm run db:migrate`
- **Seed database**: `npm run db:seed`
- **Open Prisma Studio**: `npm run db:studio`
- **Reset database**: `npm run db:reset`

## 🏗️ Architecture

### Frontend
- **Next.js 15** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Radix UI** for accessible components
- **Recharts** for data visualization

### Backend
- **Prisma ORM** for database management
- **Neon PostgreSQL** for data storage
- **Next.js API Routes** for backend endpoints

### State Management
- **React Context** for client-side state
- **Database Service** layer for data persistence
- **Hybrid approach**: Works with or without database connection

## 🎯 Key Components

### Database Models
- **Senior**: Family member profiles with medical info
- **Bill**: Bill details with categories and frequencies
- **Payment**: Payment records with confirmation numbers
- **Activity**: Activity feed for all system events

### API Endpoints
- `GET/POST /api/seniors` - Manage family members
- `GET/POST /api/bills` - Manage bills
- `POST /api/payments` - Process payments
- `GET /api/activities` - Activity feed

## 🔧 Development Features

- **Hot reload** during development
- **Type safety** throughout the application  
- **Error boundaries** for graceful error handling
- **Responsive design** for mobile and desktop
- **Accessibility** features built-in

## 📱 Usage

1. **Add Family Members**: Start by adding senior family members with their details
2. **Create Bills**: Add bills for each family member across different categories
3. **Make Payments**: Use the payment simulation to process bill payments
4. **View Analytics**: Monitor spending patterns and upcoming bills
5. **Use Calendar**: Plan payments using the visual calendar interface

## 🚦 Data Flow

The application uses a hybrid data approach:

- **Development Mode**: Uses in-memory context for rapid development
- **Production Mode**: Connects to Neon database for persistent storage
- **Graceful Fallback**: Falls back to context if database is unavailable

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Troubleshooting

### Database Connection Issues
- Verify your Neon connection strings are correct
- Check that your database is active in Neon dashboard
- Ensure SSL mode is enabled (`sslmode=require`)

### Missing Dependencies
```bash
npm install
npm run db:generate
```

### Schema Changes
```bash
npm run db:push
# or for production
npm run db:migrate
```

### Fresh Start
```bash
npm run db:reset
```

This will reset your database and re-seed it with sample data.