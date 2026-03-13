# ArchCounts - Accounting for Architecture Firms

A comprehensive accounting and project management tool designed specifically for architecture firms. Built with Node.js, SQLite, and a modern web interface.

![Architecture](https://img.shields.io/badge/Architecture-Full%20Stack-blue)
![Backend](https://img.shields.io/badge/Backend-Node.js%2BExpress-green)
![Database](https://img.shields.io/badge/Database-SQLite3-orange)
![Frontend](https://img.shields.io/badge/Frontend-Vanilla%20JS%2BTailwind-purple)

## 🏗️ Features

### 📊 **Dashboard Overview**
- Real-time financial metrics (revenue, expenses, profit)
- Interactive charts and data visualizations
- Project progress tracking
- Key performance indicators

### 🏢 **Project Management**
- Complete project lifecycle tracking
- 6 project types: Residential, Commercial, Interior, Landscape, Renovation, Institutional
- Budget tracking and expense allocation
- Milestone-based billing (Concept → Schematic → Detailed → Construction Docs → Site Supervision)
- Client information management

### 💰 **Financial Management**
- Comprehensive expense tracking with 10+ categories
- Indian tax compliance (GST 18%, TDS 194J)
- Automated invoice generation with milestone billing
- Real-time profit/loss calculations
- Tax category management

### ⏰ **Time Tracking**
- Team member time logging
- Project-based hour allocation
- Role-based time tracking (Architect, Junior, Draftsman, etc.)
- Productivity analytics

### 📋 **Invoice Management**
- Automated invoice generation
- Milestone-based billing system
- GST calculations (18% standard rate)
- Invoice status tracking (Draft, Sent, Paid, Overdue)
- PDF export capabilities

### 📈 **Reports & Analytics**
- Project profitability analysis
- Expense breakdown by category
- Revenue trends and forecasting
- Team productivity reports
- Financial summaries

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

1. **Clone and setup:**
```bash
git clone https://github.com/venkatesh3007/architect-accounting.git
cd architect-accounting
npm install
```

2. **Initialize database with sample data:**
```bash
npm run seed
```

3. **Start the application:**
```bash
npm start
```

4. **Open in browser:**
```
http://localhost:3004
```

The application will automatically load with sample architecture projects including luxury villas, corporate offices, and heritage renovations.

## 🛠️ Tech Stack

### Backend
- **Framework:** Node.js + Express.js
- **Database:** SQLite3 with custom query builder
- **UUID:** For unique record identification
- **Moment.js:** Date/time handling
- **CORS:** Cross-origin resource sharing

### Frontend
- **Styling:** Tailwind CSS 3.0
- **Charts:** Chart.js 4.0
- **JavaScript:** Vanilla ES6+ with modern async/await
- **Architecture:** SPA with real-time API integration

### Database Schema
- **Projects:** Core project information and tracking
- **Expenses:** Project and overhead expense management
- **Time Entries:** Team member time tracking
- **Invoices:** Billing and payment tracking
- **Team Members:** Staff and role management

## 📋 API Endpoints

### Projects
- `GET /api/projects` - List all projects
- `GET /api/projects/:id` - Get project details
- `POST /api/projects` - Create new project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Expenses
- `GET /api/expenses` - List all expenses
- `POST /api/expenses` - Create expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### Time Tracking
- `GET /api/time-entries` - List time entries
- `POST /api/time-entries` - Log time entry
- `PUT /api/time-entries/:id` - Update time entry
- `DELETE /api/time-entries/:id` - Delete time entry

### Invoices
- `GET /api/invoices` - List all invoices
- `GET /api/invoices/:id` - Get invoice details
- `POST /api/invoices` - Create invoice

### Dashboard & Analytics
- `GET /api/dashboard/stats` - Dashboard metrics
- `GET /api/reference/project-types` - Available project types
- `GET /api/reference/expense-categories` - Expense categories
- `GET /api/reference/team-roles` - Team roles

### Health Check
- `GET /api/health` - API health status

## 🏢 Industry-Specific Features

### Architecture Project Types
- **Residential:** Villas, apartments, housing projects
- **Commercial:** Office complexes, retail spaces
- **Interior:** Hotel interiors, office fitouts
- **Landscape:** Township planning, garden design
- **Renovation:** Heritage restoration, modernization
- **Institutional:** Libraries, schools, government buildings

### Indian Tax Compliance
- **GST Integration:** 18% standard rate calculation
- **TDS Categories:** 194J for professional services
- **Tax Documentation:** Compliant invoice formats
- **Financial Reporting:** Indian accounting standards

### Milestone-Based Billing
1. **Concept Design** (20% of project budget)
2. **Schematic Design** (20% of project budget)
3. **Detailed Design** (20% of project budget)
4. **Construction Documents** (20% of project budget)
5. **Site Supervision** (20% of project budget)

## 🔧 Development

### Scripts
```bash
npm start        # Start production server
npm run dev      # Start development server with auto-reload
npm run seed     # Populate database with sample data
```

### Database Management
- **Reset Database:** Run `npm run seed` to reset with fresh sample data
- **Backup:** SQLite database file located at `./accounting.db`
- **Migration:** Schema changes handled in `database.js`

### Sample Data
The seeded database includes:
- **6 Projects:** Mix of residential, commercial, and institutional projects worth ₹10.37Cr total
- **6 Team Members:** Architects, designers, and site engineers
- **5 Expense Entries:** Software licenses, consultant fees, travel costs
- **3 Time Entries:** Recent work logs across multiple projects
- **1 Sample Invoice:** Milestone billing example

## 📊 Key Metrics (Sample Data)

- **Total Project Value:** ₹10.37 Crores
- **Active Projects:** 5 ongoing projects
- **Total Expenses:** ₹2.7 Lakhs
- **Team Size:** 6 members across all roles
- **Average Project Size:** ₹1.73 Crores

## 🔒 Security

- Input validation on all API endpoints
- SQL injection prevention
- CORS configuration
- Error handling with detailed logging
- UUID-based record identification

## 🎨 UI/UX Features

- **Dark Theme:** Professional dark interface
- **Responsive Design:** Works on desktop, tablet, and mobile
- **Real-time Updates:** Live data synchronization
- **Interactive Charts:** Click-to-drill-down analytics
- **Status Indicators:** Visual project and invoice status
- **Loading States:** Smooth user experience during data fetching

## 📱 Responsive Design

- **Desktop:** Full dashboard with charts and detailed tables
- **Tablet:** Optimized layout with touch-friendly controls
- **Mobile:** Streamlined interface focusing on core features

## 🚧 Future Enhancements

- PDF invoice generation
- Email notifications
- Advanced reporting dashboard
- Multi-currency support
- Client portal access
- Mobile app development
- Integration with accounting software

## 📄 License

MIT License - feel free to use for your architecture firm!

## 🤝 Contributing

This project is designed for architecture firms looking for a comprehensive project and financial management solution. Contributions welcome!

---

**Built with ❤️ for the architecture community**

*Professional accounting made simple for architects and designers*