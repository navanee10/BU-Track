# BU-Track - Business Tracking System

A modern, responsive web application for comprehensive business management with four main modules: Target, Sales, Finance, and Report.

## 🎨 Color Theme

The application uses a consistent color scheme:
- **Primary**: #272757
- **Secondary**: #8686AC  
- **Accent**: #505081
- **Background/Dark**: #0F0E47

## 🚀 Features

### 1. Target Module
- Input product/service names, prices, and target quantities
- Automatic calculation of total target values
- Edit and delete target records
- Summary statistics and overview

### 2. Sales Module
- Record daily sales data with date, product, quantity, and price
- Automatic calculation of sales values
- Store and manage sales records
- Daily sales summary and filtering

### 3. Finance Module
- Track costs with categories and descriptions
- Automatic profit calculation (Total Sales - Total Costs)
- Advanced filtering by date, category, and amount ranges
- Financial summary with profit margins

### 4. Report Module
- Comprehensive business reports with charts and analytics
- Filter data by date range, product, and category
- Export reports in CSV and PDF formats
- Visual charts: Sales by Product, Costs by Category, Monthly Performance

## 🛠️ Technology Stack

- **Frontend**: React 19.1.1
- **Routing**: React Router DOM
- **Styling**: Custom CSS with CSS Variables
- **Charts**: Recharts
- **Date Picker**: React DatePicker
- **Icons**: React Icons
- **Animations**: Framer Motion
- **Notifications**: React Hot Toast
- **PDF Export**: jsPDF with AutoTable
- **CSV Export**: PapaParse

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cursor_prj
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install
   
   # Install frontend dependencies
   cd frontend
   npm install
   ```

3. **Start the application**
   ```bash
   # From the root directory
   npm run client
   
   # Or from the frontend directory
   cd frontend
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## 🎯 Usage Guide

### Dashboard
- Overview of all business metrics
- Quick access to all modules
- Recent activity feed
- System status indicators

### Target Management
1. Navigate to the Target module
2. Enter product/service name, price, and target quantity
3. Click "Add Target" to save
4. View, edit, or delete targets as needed
5. Monitor total target values and summaries

### Sales Tracking
1. Go to the Sales module
2. Select a date and enter product details
3. Input quantity and price (total calculated automatically)
4. Add optional notes
5. Save the sales record
6. View daily summaries and filter data

### Finance Management
1. Access the Finance module
2. Add cost records with categories and descriptions
3. Monitor total sales, costs, and profit calculations
4. Use filters to analyze specific time periods or categories
5. View profit margins and financial summaries

### Reports & Analytics
1. Visit the Report module
2. Apply filters to focus on specific data
3. View interactive charts and analytics
4. Export reports in CSV or PDF format
5. Analyze business performance trends

## 📊 Data Storage

The application currently uses localStorage for data persistence. All data is stored locally in the browser:
- Targets data
- Sales records
- Cost records
- User preferences

## 🎨 UI/UX Features

- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Modern Interface**: Clean, professional design with smooth animations
- **Intuitive Navigation**: Sidebar navigation with clear module separation
- **Real-time Updates**: Instant calculations and data updates
- **Toast Notifications**: User feedback for all actions
- **Loading States**: Smooth transitions and loading indicators

## 📱 Responsive Design

The application is fully responsive and optimized for:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (320px - 767px)

## 🔧 Customization

### Colors
Modify the color scheme by updating CSS variables in `frontend/src/App.css`:
```css
:root {
  --primary: #272757;
  --secondary: #8686AC;
  --accent: #505081;
  --background-dark: #0F0E47;
}
```

### Styling
All styles are centralized in `frontend/src/App.css` with utility classes for:
- Grid layouts
- Spacing
- Typography
- Components

## 📈 Future Enhancements

- Backend integration with database
- User authentication and multi-user support
- Advanced analytics and forecasting
- Email report delivery
- Mobile app version
- API integration for external data sources

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support or questions, please open an issue in the repository or contact the development team.

---

**BU-Track** - Empowering businesses with comprehensive tracking and analytics.
