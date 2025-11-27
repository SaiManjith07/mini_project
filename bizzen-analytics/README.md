# Bizzen Analytics - Business Intelligence Platform

A comprehensive business intelligence platform designed for small and medium enterprises to manage inventory, track sales, monitor expenses, and analyze business performance with real-time insights and automated reporting.

## 🌟 Live Application

**🚀 Production URL**: [https://bizzen-analytics.vercel.app](https://bizzen-analytics.vercel.app)

**📊 Features**: Complete business management with real-time analytics, CSV data import, Google authentication, and automated email reporting.

## 🚀 Features

### Core Business Management
- **📈 Sales Tracking**: Monitor transactions, revenue, and customer data
- **💰 Expense Management**: Categorize and track business expenses with CSV upload
- **📦 Inventory Management**: Track products, stock levels, and suppliers
- **📊 Real-time Analytics**: Live dashboard with key performance metrics
- **📋 Business Profile**: Complete business information management

### Advanced Analytics
- **📊 Comprehensive Reports**: Detailed analytics for sales, expenses, and inventory
- **📈 Trend Analysis**: Visual charts and graphs for business insights
- **🎯 Performance Metrics**: KPI tracking and business performance indicators
- **📉 Expense Analysis**: Top 10 expense categories with detailed breakdowns
- **📦 Inventory Alerts**: Low stock notifications and reorder suggestions

### Authentication & Security
- **🔐 Google Sign-in**: One-click authentication with Google OAuth
- **📧 Email/Password**: Traditional authentication system
- **🛡️ Secure Data**: Firebase security rules with user data isolation
- **👤 User Profiles**: Complete user and business profile management

### Data Management System
- **📤 CSV Import System**: Bulk upload data from CSV files with drag-and-drop
- **📁 Sample Data Templates**: Ready-to-use business data samples included
- **🔄 Data Processing**: Automatic data validation and conversion
- **🗄️ Data Management Interface**: User-friendly data upload and management
- **📋 Format Validation**: Smart CSV format detection and error handling
- **📅 Date Consistency**: Unified date format across all datasets

### Email & Communication System
- **📧 Email Verification**: Secure email verification during registration
- **📊 Daily Reports**: Automated daily business reports via email
- **🔐 Real Email Sending**: Integration with EmailJS for professional email delivery
- **📱 Email Templates**: Customizable email templates for verification and reports

### User Experience & Design
- **📱 Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **🎨 Modern UI**: Clean interface built with Tailwind CSS and shadcn/ui
- **⚡ Fast Performance**: Optimized React components with TypeScript
- **🎯 Intuitive Navigation**: Clear data flow from upload to analytics
- **🔄 Real-time Updates**: Live data synchronization across all components

## 🛠️ Technology Stack

### Frontend
- **React 18** - Modern React with hooks and functional components
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality UI components
- **Vite** - Fast build tool and development server
- **Lucide React** - Beautiful icon library
- **React Router** - Client-side routing
- **ECharts** - Data visualization and charts

### Backend & Database
- **Firebase Firestore** - NoSQL database for real-time data
- **Firebase Auth** - User authentication and authorization
- **Firebase Storage** - File storage for CSV uploads
- **Firebase Cloud Functions** - Serverless backend functions
- **EmailJS** - Email service integration for verification and reports

### Deployment & Hosting
- **Vercel** - Production hosting and deployment
- **GitHub Actions** - Automated CI/CD pipeline
- **Firebase Hosting** - Alternative hosting option

### Development Tools
- **ESLint** - Code linting and formatting
- **Prettier** - Code formatting
- **TypeScript** - Static type checking

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Firebase project setup
- EmailJS account (for email features)

### Installation

1. **Clone and Install**
   ```bash
   git clone https://github.com/pavan939111/bizzen-analytics.git
   cd bizzen-analytics
   npm install
   ```

2. **Firebase Configuration**
   - Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
   - Enable Firestore Database, Authentication, and Storage
   - Copy your Firebase config to `src/lib/firebase.ts`
   - Deploy Firebase rules from `../FIREBASE_RULES_FOR_CONSOLE.txt`

3. **Environment Variables**
   Create a `.env.local` file:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
   ```

4. **EmailJS Configuration** (Optional but Recommended)
   - Create an EmailJS account at [emailjs.com](https://www.emailjs.com/)
   - Set up email service (Gmail, Outlook, etc.)
   - Create email templates for verification and reports
   - Update environment variables with your EmailJS credentials

5. **Start Development Server**
   ```bash
   npm run dev
   ```

6. **Access Application**
   Open [http://localhost:5173](http://localhost:5173) in your browser

### Quick Start with Sample Data

1. **Visit Dashboard** → You'll see "No Data Found" message
2. **Click "Upload Data"** → Navigate to Data Management page  
3. **Download Sample Files** → Get realistic business data templates
4. **Upload CSV Files** → Populate dashboard with real data
5. **View Analytics** → See populated metrics and insights

> 📖 **Sample Data**: The project includes comprehensive sample CSV files with realistic business data. See the root directory for `sample-sales-data.csv`, `sample-expenses-data.csv`, and `sample-inventory-data.csv`.

## 📁 Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── ui/              # shadcn/ui components
│   ├── CSVUpload.tsx    # CSV file upload component
│   ├── EmailVerification.tsx # Email verification component
│   ├── SmartBizDashboard.tsx # Main dashboard component
│   └── DashboardLayout.tsx # Main layout wrapper
├── pages/               # Main application pages
│   ├── Dashboard.tsx    # Main analytics dashboard
│   ├── Login.tsx        # Authentication page with Google sign-in
│   ├── Register.tsx     # User registration with email verification
│   ├── Profile.tsx      # User and business profile management
│   ├── BusinessProfile.tsx # Business information management
│   ├── Sales.tsx        # Sales management page
│   ├── Expenses.tsx     # Expense management page
│   ├── Inventory.tsx    # Inventory management page
│   ├── DataManagement.tsx # Data upload and management
│   └── analytics/       # Analytics pages
│       ├── Overall.tsx  # Overall business analytics
│       ├── Sales.tsx    # Sales analytics
│       ├── Expenses.tsx # Expense analytics
│       └── Inventory.tsx # Inventory analytics
├── services/            # Business logic services
│   ├── emailVerificationService.ts # Email verification logic
│   ├── emailJSService.ts # EmailJS integration
│   ├── dailyReportService.ts # Daily report generation
│   ├── userService.ts  # User management service
│   └── upload.ts       # CSV upload utilities
├── lib/                 # Configuration and utilities
│   ├── firebase.ts      # Firebase configuration
│   ├── notifications.ts # Notification system
│   └── validation.ts    # Data validation utilities
├── utils/               # Utility functions
│   ├── dateUtils.ts     # Date handling utilities
│   ├── currency.ts      # Currency formatting
│   ├── chartColors.ts   # Chart color schemes
│   └── calculationValidator.ts # Data validation
└── types/               # TypeScript type definitions
    ├── auth.ts          # Authentication types
    ├── business.ts      # Business data types
    └── database.ts      # Database schema types
```

## 📊 Dashboard Features

### Key Metrics
- **Total Revenue** - Sum of all sales transactions
- **Total Expenses** - Sum of all business expenses  
- **Net Profit** - Revenue minus expenses
- **Inventory Value** - Total value of current stock
- **Today's Sales** - Current day sales performance
- **Low Stock Alerts** - Products needing restocking

### Visual Analytics
- **Revenue Trends** - Sales performance over time
- **Expense Analysis** - Top 10 expense categories with detailed breakdowns
- **Inventory Status** - Stock levels and low-stock alerts
- **Profit Margins** - Product profitability analysis
- **Daily Performance** - Day-over-day business metrics

## 🔐 Authentication Features

### Google Sign-in
- **One-click Authentication** - Sign in with Google account
- **OAuth 2.0 Integration** - Secure Google OAuth implementation
- **Profile Sync** - Automatic profile data synchronization
- **Cross-platform** - Works on all devices and browsers

### Email/Password Authentication
- **Traditional Login** - Email and password authentication
- **Password Reset** - Secure password reset functionality
- **Account Security** - Firebase security rules protection

## 📧 Email Features

### Email Verification System
- **Pre-registration Verification**: Verify email before account creation
- **6-digit Verification Codes**: Secure, time-limited verification codes
- **Real Email Delivery**: Professional emails via EmailJS
- **Fallback System**: Console logging for development/testing

### Daily Report System
- **Automated Reports**: Daily business performance summaries
- **Email Delivery**: Reports sent directly to user's email
- **Comprehensive Metrics**: Revenue, expenses, profit, and insights
- **Customizable Settings**: User-configurable report preferences
- **Professional Templates**: Branded email templates

## 🔧 Recent Improvements & Fixes

### ✅ Authentication & Security
- **Fixed Google Sign-in**: Resolved OAuth domain authorization issues
- **Enhanced Security**: Improved Firebase security rules
- **Better Error Handling**: Comprehensive error messages for authentication failures

### ✅ Data Management
- **Fixed CSV Upload**: Resolved blank page issues after expense upload
- **Enhanced Data Validation**: Better handling of invalid dates and numbers
- **Improved Error Handling**: Safe number formatting prevents crashes
- **Better Loading States**: Proper loading indicators during data operations

### ✅ User Experience
- **Fixed Blank Pages**: Resolved loading state issues
- **Enhanced Navigation**: Improved user flow and navigation
- **Better Error Messages**: Clear, actionable error messages
- **Responsive Design**: Optimized for all device sizes

### ✅ Performance & Reliability
- **Optimized Data Fetching**: Better authentication timing and data refresh
- **Enhanced Error Recovery**: Graceful handling of network issues
- **Improved Loading States**: Clear feedback during operations
- **Better Data Validation**: Comprehensive input validation

## 🚀 Deployment

### Production Deployment
The application is currently deployed on **Vercel** with automatic deployments from GitHub:

- **Production URL**: [https://bizzen-analytics.vercel.app](https://bizzen-analytics.vercel.app)
- **GitHub Repository**: [https://github.com/pavan939111/bizzen-analytics](https://github.com/pavan939111/bizzen-analytics)
- **Auto-deployment**: Enabled for main branch pushes

### Environment Configuration
All environment variables are configured in Vercel:
- Firebase configuration variables
- EmailJS service credentials
- Production-optimized settings

### Firebase Setup for Production
1. **Authorized Domains**: `bizzen-analytics.vercel.app` added to Firebase
2. **Google OAuth**: Properly configured for production domain
3. **Security Rules**: Production-ready Firebase security rules
4. **Database**: Firestore configured for production use

## 📚 Documentation

- **[Sample CSV Files Guide](../README-Sample-CSV-Files.md)** - CSV format documentation
- **[Solution Summary](../SOLUTION-SUMMARY.md)** - Implementation overview
- **[Firebase Setup Guide](../FIREBASE_SETUP_GUIDE.md)** - Firebase configuration
- **[Functions Deployment](../FUNCTIONS_DEPLOYMENT.md)** - Cloud Functions setup
- **[Master Table Implementation](../MASTER_TABLE_IMPLEMENTATION.md)** - Database structure
- **[Dashboard Calculations](../DASHBOARD_CALCULATIONS_IMPLEMENTATION.md)** - Analytics logic

## 🎯 Key Features Status

### Authentication & User Management
- ✅ **Google Sign-in** - One-click authentication (Fixed & Working)
- ✅ **Email/Password** - Traditional authentication
- ✅ **Email Verification** - Pre-registration verification
- ✅ **User Profiles** - Complete profile management
- ✅ **Business Profiles** - Business information management

### Business Data Management
- ✅ **Sales Tracking** - Complete sales management
- ✅ **Expense Management** - Categorized expense tracking (Fixed Upload Issues)
- ✅ **Inventory Management** - Stock and product management
- ✅ **CSV Import** - Bulk data upload (Enhanced & Fixed)
- ✅ **Data Validation** - Automatic data validation (Improved)

### Analytics & Reporting
- ✅ **Real-time Dashboard** - Live business metrics
- ✅ **Comprehensive Analytics** - Detailed business insights
- ✅ **Daily Reports** - Automated email reports
- ✅ **Visual Charts** - Interactive data visualization
- ✅ **Performance Metrics** - KPI tracking

### Email & Communication
- ✅ **Email Verification** - Secure registration process
- ✅ **Daily Reports** - Automated business reports
- ✅ **Professional Templates** - Branded email templates
- ✅ **EmailJS Integration** - Reliable email delivery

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

1. **Check the live application**: [https://bizzen-analytics.vercel.app](https://bizzen-analytics.vercel.app)
2. **Review the documentation** files in the project root
3. **Check browser console** for any error messages
4. **Verify Firebase configuration** is complete
5. **Ensure Google OAuth** is properly configured

## 🔗 Quick Links

- **🚀 Live Application**: [https://bizzen-analytics.vercel.app](https://bizzen-analytics.vercel.app)
- **📊 Dashboard**: [https://bizzen-analytics.vercel.app/dashboard](https://bizzen-analytics.vercel.app/dashboard)
- **📈 Analytics**: [https://bizzen-analytics.vercel.app/analytics](https://bizzen-analytics.vercel.app/analytics)
- **📤 Data Upload**: [https://bizzen-analytics.vercel.app/data-management](https://bizzen-analytics.vercel.app/data-management)

---

**Built with ❤️ for small and medium businesses**

*Bizzen Analytics - Empowering businesses with intelligent insights and automated reporting*

**Last Updated**: December 2024  
**Version**: 2.0.0  
**Status**: Production Ready ✅