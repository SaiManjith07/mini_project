# Bizzen Analytics - Modern Business Intelligence Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![Firebase](https://img.shields.io/badge/Firebase-9-orange.svg)](https://firebase.google.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue.svg)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.0-blue.svg)](https://tailwindcss.com/)

A modern, comprehensive business intelligence platform designed for small and medium enterprises (SMEs) to manage inventory, track sales, monitor expenses, and analyze business performance with real-time insights and beautiful analytics dashboards.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Firebase project setup

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd miniproject

# Install dependencies
cd bizzen-analytics
npm install

# Set up Firebase configuration
# Copy your Firebase config to src/lib/firebase.ts

# Start development server
npm run dev
```

Visit [http://localhost:8083](http://localhost:8083) to see your dashboard.

## 📊 Features

### Core Business Management
- **📈 Sales Tracking** - Monitor transactions, revenue, and customer data with automatic inventory updates
- **💰 Expense Management** - Categorize and track business expenses with Indian number formatting
- **📦 Inventory Management** - Track products, stock levels, suppliers, and low stock alerts
- **📊 Advanced Analytics** - Interactive ECharts.js dashboard with comprehensive business intelligence
- **📈 Trend Analysis** - Weekly/monthly sales trends, category analysis, and time series
- **📊 Profit Analysis** - Profit margin tracking and expense vs sales comparison
- **🔔 Low Stock Alerts** - Automatic notifications for products below minimum stock levels
- **📱 Mobile Responsive** - Fully responsive design optimized for all devices

### Data Management
- **📤 CSV Import System** - Bulk upload data from CSV files
- **📁 Sample Data Templates** - Ready-to-use business data samples
- **🔄 Data Processing** - Automatic data validation and conversion
- **🗄️ Data Management Interface** - User-friendly data upload and management

### User Experience
- **🔐 Multi-Method Authentication** - Email/password, Google Sign-in, and Phone OTP verification
- **📱 Fully Responsive Design** - Modern mobile-first design with beautiful login/registration pages
- **🎨 Modern UI** - Clean interface built with Tailwind CSS and shadcn/ui components
- **⚡ Fast Performance** - Optimized React components with TypeScript
- **💰 Indian Number Formatting** - Lakhs, crores, and rupee symbols throughout the platform
- **📧 EmailJS Integration** - Direct email sending for daily reports with beautiful HTML templates
- **🎯 Interactive Charts** - Drill-through functionality and consistent color palettes

## 🏗️ Project Structure

```
miniproject/
├── bizzen-analytics/          # Main React application
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/           # Application pages
│   │   │   ├── Login.tsx     # Modern login page with multi-method auth
│   │   │   ├── Register.tsx  # Registration page with business profile
│   │   │   ├── Dashboard.tsx # Main dashboard with KPI cards
│   │   │   ├── Sales.tsx     # Sales management with CSV upload
│   │   │   ├── Inventory.tsx # Inventory management with low stock alerts
│   │   │   ├── Expenses.tsx  # Expense tracking and categorization
│   │   │   ├── BusinessProfile.tsx # Profile management with daily reports
│   │   │   └── analytics/    # Analytics dashboard pages
│   │   │       ├── Overall.tsx    # Overall business metrics
│   │   │       ├── Sales.tsx     # Sales analytics with drill-through
│   │   │       ├── Expenses.tsx  # Expense analytics with company tracking
│   │   │       └── Inventory.tsx # Inventory analytics with supplier analysis
│   │   ├── lib/             # Firebase configuration
│   │   ├── hooks/           # Custom React hooks
│   │   ├── utils/           # Utility functions (Indian formatting, colors)
│   │   ├── services/        # Business logic services
│   │   │   ├── emailJSService.ts    # EmailJS integration for daily reports
│   │   │   ├── emailService.ts      # Email service wrapper
│   │   │   └── dailyReportService.ts # Report generation and email formatting
│   │   ├── config/          # Configuration files
│   │   │   └── emailjs.ts   # EmailJS configuration
│   │   └── types/           # TypeScript definitions
│   └── README.md            # Application-specific documentation
├── functions/               # Firebase Cloud Functions
├── sample-*.csv            # Sample data files
├── expenses-data-*.csv     # Historical expense data
├── sales-data-*.csv        # Historical sales data
├── README-Sample-CSV-Files.md  # CSV documentation
├── SOLUTION-SUMMARY.md     # Complete solution overview
├── FIREBASE_SETUP_GUIDE.md # Firebase configuration guide
├── FUNCTIONS_DEPLOYMENT.md # Cloud Functions deployment
├── MASTER_TABLE_IMPLEMENTATION.md # Database structure
├── DASHBOARD_CALCULATIONS_IMPLEMENTATION.md # Analytics logic
└── firebase.json           # Firebase configuration
```

## 📁 Sample Data Files

The project includes comprehensive sample data to help you get started:

### 📈 Sales Data (`sample-sales-data.csv`)
- **20 transactions** with realistic business scenarios
- **$15,200 total revenue** across 6 days
- Products: Laptops, accessories, monitors, keyboards
- Complete customer and transaction details

### 💰 Expenses Data (`sample-expenses-data.csv`)
- **25 expense entries** across multiple categories
- **$6,195 total expenses** over 7 days
- Categories: Office supplies, marketing, utilities, rent
- Detailed vendor and payment information

### 📦 Inventory Data (`sample-inventory-data.csv`)
- **20 products** with complete inventory details
- **$15,000+ total inventory value**
- Categories: Electronics, accessories, furniture
- Stock levels, pricing, and supplier information

> 📖 **Detailed Documentation**: See [README-Sample-CSV-Files.md](./README-Sample-CSV-Files.md) for complete CSV format specifications and usage instructions.

## 🛠️ Technology Stack

### Frontend
- **React 18** - Modern React with hooks and functional components
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality UI components
- **ECharts.js** - Professional interactive charts and data visualization
- **Vite** - Fast build tool and development server
- **Lucide React** - Beautiful icon library

### Backend & Database
- **Firebase Firestore** - NoSQL database for real-time data
- **Firebase Auth** - User authentication and authorization
- **Firebase Cloud Functions** - Serverless backend functions
- **Firebase Storage** - File storage for CSV uploads
- **EmailJS** - Client-side email service for daily reports

### Development Tools
- **ESLint** - Code linting and formatting
- **Prettier** - Code formatting
- **TypeScript** - Static type checking

## 🚀 Getting Started Guide

### 1. Firebase Setup
1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable Firestore Database, Authentication, and Storage
3. Copy your Firebase config to `bizzen-analytics/src/lib/firebase.ts`
4. Deploy Firebase rules from `FIREBASE_RULES_FOR_CONSOLE.txt`

### 2. EmailJS Setup (Optional - for Daily Reports)
1. Create an EmailJS account at [emailjs.com](https://emailjs.com)
2. Set up an email service (Gmail, Outlook, etc.)
3. Create email templates for daily reports
4. Update EmailJS configuration in `src/config/emailjs.ts`:
   ```typescript
   export const EMAILJS_CONFIG = {
     SERVICE_ID: 'your_service_id',
     REPORT_TEMPLATE_ID: 'your_template_id', 
     PUBLIC_KEY: 'your_public_key'
   };
   ```

### 3. Application Setup
```bash
cd bizzen-analytics
npm install
npm run dev
```

### 4. Upload Sample Data
1. Visit the dashboard (you'll see "No Data Found")
2. Click "Upload Data" to go to Data Management
3. Download the sample CSV files
4. Upload them to populate your dashboard
5. Navigate to Analytics tab for interactive charts
6. Explore different chart types and time periods

### 5. Analytics Dashboard
The Analytics dashboard automatically processes your uploaded CSV data and creates:
- **📈 Sales Trends** - Interactive line charts with weekly/monthly toggle
- **🥧 Category Analysis** - Donut charts for product distribution  
- **📊 Time Series** - Daily sales patterns with smooth curves
- **📊 Sales vs Expenses** - Monthly comparison bar charts
- **💰 Expense Breakdown** - Category-wise spending analysis
- **📈 Profit Analysis** - Profit margin trends over time

All charts are interactive with hover tooltips, period selection, and export functionality.

### 6. Authentication Options
Choose from multiple secure authentication methods:
- **📧 Email/Password** - Traditional login with secure password
- **🔐 Google Sign-in** - One-click authentication with Google
- **📱 Phone OTP** - SMS-based verification with automatic OTP sending
- **🛡️ Security** - Firebase Auth with user data isolation and secure sessions

### 7. Test Email Reports (Optional)
If you've configured EmailJS, you can test the email functionality:
1. Navigate to the EmailTest page (`/email-test`)
2. Enter your email address and name
3. Click "Send Test Email"
4. Check your inbox for a beautiful daily report
5. The test email includes sample business data and insights

## 📊 Dashboard Features

### Key Metrics (KPI Cards)
- **Total Revenue** - Sum of all sales transactions with Indian formatting (₹)
- **Total Expenses** - Sum of all business expenses with growth tracking
- **Today's Sales** - Daily sales performance with trend indicators
- **Today's Expenses** - Daily expense tracking
- **Total Inventory** - Inventory value and item count with low stock alerts
- **Net Profit** - Revenue minus expenses with profit margin percentage

### Advanced Analytics Dashboard
- **📈 Overall Analytics** - Business summary, sales trends, and system performance
- **📊 Sales Analytics** - Revenue trends, category analysis, product performance, and price range analysis
- **💰 Expenses Analytics** - Expense trends, category breakdown, payment methods, and company tracking
- **📦 Inventory Analytics** - Stock analysis, supplier performance, category distribution, and low stock alerts

### Interactive Features
- **Drill-through Functionality** - Click charts to see detailed breakdowns
- **Time Period Filtering** - Today, yesterday, this week, this month, all time
- **Consistent Color Palettes** - Professional color schemes across all charts
- **Indian Number Formatting** - Lakhs, crores, and rupee symbols throughout
- **Mobile Responsive** - Optimized for all device sizes
- **Real-time Updates** - Charts automatically update with new data

### 📧 Email Reports System
- **EmailJS Integration** - Direct email sending without server setup
- **Beautiful HTML Templates** - Professional email design with responsive layout
- **Daily Business Reports** - Automated reports with real business data
- **Test Email Functionality** - Easy testing with sample data
- **Customizable Content** - Personalized insights and recommendations
- **Smart Analytics** - Revenue performance, expense management, and profit insights
- **Low Stock Alerts** - Inventory notifications in email reports
- **Action Items** - Recommended business actions based on data analysis

## 🔧 Configuration

### Environment Variables
Create a `.env.local` file in the `bizzen-analytics` directory:
```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# EmailJS Configuration (Optional - for Daily Reports)
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

### Firebase Rules
The project includes comprehensive Firebase security rules for:
- User data isolation
- CSV upload permissions
- Real-time data access
- Secure authentication

## 📚 Documentation

- **[Sample CSV Files Guide](./README-Sample-CSV-Files.md)** - Complete CSV format documentation
- **[Solution Summary](./SOLUTION-SUMMARY.md)** - Complete implementation overview
- **[Firebase Setup Guide](./FIREBASE_SETUP_GUIDE.md)** - Firebase configuration instructions
- **[Functions Deployment](./FUNCTIONS_DEPLOYMENT.md)** - Cloud Functions setup
- **[Master Table Implementation](./MASTER_TABLE_IMPLEMENTATION.md)** - Database structure
- **[Dashboard Calculations](./DASHBOARD_CALCULATIONS_IMPLEMENTATION.md)** - Analytics implementation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the documentation files in the project root
2. Review the Firebase setup guide
3. Ensure all dependencies are installed correctly
4. Verify Firebase configuration is complete

## 🎯 Recent Updates

### ✅ Latest Features (v2.1)
- **📧 EmailJS Integration** - Direct email sending for daily reports with beautiful HTML templates
- **🔐 Multi-Method Authentication** - Email/password, Google Sign-in, and Phone OTP verification
- **📱 Modern UI/UX** - Beautiful login and registration pages with promotional content
- **💰 Indian Number Formatting** - Lakhs, crores, and rupee symbols throughout the platform
- **🎯 Interactive Analytics** - Drill-through functionality and consistent color palettes
- **📊 Advanced Charts** - Price range analysis, company tracking, and supplier performance
- **🔔 Smart Alerts** - Low stock notifications and inventory management
- **📱 Mobile Responsive** - Fully optimized for all device sizes

### ✅ Core Features
- **ECharts.js Integration** - Professional interactive charts
- **Advanced Trend Analysis** - Weekly/monthly sales trends
- **Category Distribution** - Product and expense category analysis
- **Time Series Visualization** - Daily sales patterns
- **Profit Margin Tracking** - Comprehensive profit analysis
- **Profile Management** - Complete business profile system
- **CSV Data Processing** - Automatic chart generation from uploaded data
- **Real-time Updates** - Charts update automatically with new data

## 🎯 Roadmap

- [ ] Advanced forecasting and predictions
- [ ] Multi-currency support
- [ ] API integrations with external services
- [ ] Mobile app development
- [ ] Advanced reporting templates
- [ ] Multi-user collaboration features
- [ ] Custom dashboard widgets
- [ ] Automated alerts and notifications

---

**Built with ❤️ for small and medium businesses**

*Bizzen Analytics - Empowering businesses with intelligent insights and beautiful analytics*
