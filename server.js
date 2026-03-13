const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const moment = require('moment');
const { db, createTables, queries } = require('./database');

const app = express();
const PORT = process.env.PORT || 3004;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize database
createTables().then(() => {
  console.log('Database initialized');
}).catch(err => {
  console.error('Database initialization failed:', err);
});

// Utility functions
const generateInvoiceNumber = () => {
  const timestamp = moment().format('YYYYMMDD');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `INV-${timestamp}-${random}`;
};

const calculateGST = (subtotal, gstRate = 18.0) => {
  const gstAmount = (subtotal * gstRate) / 100;
  const total = subtotal + gstAmount;
  return { gstAmount, total };
};

// Error handler middleware
const handleError = (res, error, message = 'Internal server error') => {
  console.error(error);
  res.status(500).json({ error: message, details: error.message });
};

// ===============================
// PROJECTS ENDPOINTS
// ===============================

// GET /api/projects - Get all projects
app.get('/api/projects', async (req, res) => {
  try {
    const projects = await queries.getAllProjects();
    res.json({ success: true, data: projects });
  } catch (error) {
    handleError(res, error, 'Failed to fetch projects');
  }
});

// GET /api/projects/:id - Get project by ID
app.get('/api/projects/:id', async (req, res) => {
  try {
    const project = await queries.getProjectById(req.params.id);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    // Get project expenses and time entries
    const expenses = await queries.getExpensesByProject(req.params.id);
    const timeEntries = await queries.getTimeEntriesByProject(req.params.id);
    
    res.json({ 
      success: true, 
      data: { ...project, expenses, timeEntries } 
    });
  } catch (error) {
    handleError(res, error, 'Failed to fetch project');
  }
});

// POST /api/projects - Create new project
app.post('/api/projects', async (req, res) => {
  try {
    const {
      name, client, status = 'concept', budget, start_date, end_date,
      project_type, description, client_contact, location, area_sqft
    } = req.body;

    const id = uuidv4();
    
    await queries.createProject([
      id, name, client, status, budget, start_date, end_date,
      project_type, description, client_contact, location, area_sqft
    ]);

    const project = await queries.getProjectById(id);
    res.status(201).json({ success: true, data: project });
  } catch (error) {
    handleError(res, error, 'Failed to create project');
  }
});

// PUT /api/projects/:id - Update project
app.put('/api/projects/:id', async (req, res) => {
  try {
    const {
      name, client, status, budget, start_date, end_date,
      project_type, description, client_contact, location, area_sqft
    } = req.body;

    await queries.updateProject([
      name, client, status, budget, start_date, end_date,
      project_type, description, client_contact, location, area_sqft,
      req.params.id
    ]);

    const project = await queries.getProjectById(req.params.id);
    res.json({ success: true, data: project });
  } catch (error) {
    handleError(res, error, 'Failed to update project');
  }
});

// DELETE /api/projects/:id - Delete project
app.delete('/api/projects/:id', async (req, res) => {
  try {
    const result = await queries.deleteProject(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json({ success: true, message: 'Project deleted successfully' });
  } catch (error) {
    handleError(res, error, 'Failed to delete project');
  }
});

// ===============================
// TEAM MEMBERS ENDPOINTS
// ===============================

// GET /api/team-members - Get all team members
app.get('/api/team-members', async (req, res) => {
  try {
    const teamMembers = await queries.getAllTeamMembers();
    res.json({ success: true, data: teamMembers });
  } catch (error) {
    handleError(res, error, 'Failed to fetch team members');
  }
});

// POST /api/team-members - Create new team member
app.post('/api/team-members', async (req, res) => {
  try {
    const { name, email, role, hourly_rate } = req.body;
    const id = uuidv4();
    
    await queries.createTeamMember([id, name, email, role, hourly_rate]);
    
    const teamMember = await queries.getTeamMemberById(id);
    res.status(201).json({ success: true, data: teamMember });
  } catch (error) {
    handleError(res, error, 'Failed to create team member');
  }
});

// PUT /api/team-members/:id - Update team member
app.put('/api/team-members/:id', async (req, res) => {
  try {
    const { name, email, role, hourly_rate } = req.body;
    
    await queries.updateTeamMember([name, email, role, hourly_rate, req.params.id]);
    
    const teamMember = await queries.getTeamMemberById(req.params.id);
    res.json({ success: true, data: teamMember });
  } catch (error) {
    handleError(res, error, 'Failed to update team member');
  }
});

// ===============================
// EXPENSES ENDPOINTS
// ===============================

// GET /api/expenses - Get all expenses
app.get('/api/expenses', async (req, res) => {
  try {
    const expenses = await queries.getAllExpenses();
    res.json({ success: true, data: expenses });
  } catch (error) {
    handleError(res, error, 'Failed to fetch expenses');
  }
});

// POST /api/expenses - Create new expense
app.post('/api/expenses', async (req, res) => {
  try {
    const {
      project_id, category, description, amount, tax_category,
      vendor, invoice_number, expense_date, is_billable = 1
    } = req.body;

    const id = uuidv4();
    
    await queries.createExpense([
      id, project_id, category, description, amount, tax_category,
      vendor, invoice_number, expense_date, is_billable
    ]);

    const expenses = await queries.getAllExpenses();
    const expense = expenses.find(e => e.id === id);
    res.status(201).json({ success: true, data: expense });
  } catch (error) {
    handleError(res, error, 'Failed to create expense');
  }
});

// PUT /api/expenses/:id - Update expense
app.put('/api/expenses/:id', async (req, res) => {
  try {
    const {
      category, description, amount, tax_category,
      vendor, invoice_number, expense_date, is_billable
    } = req.body;

    await queries.updateExpense([
      category, description, amount, tax_category,
      vendor, invoice_number, expense_date, is_billable,
      req.params.id
    ]);

    const expenses = await queries.getAllExpenses();
    const expense = expenses.find(e => e.id === req.params.id);
    res.json({ success: true, data: expense });
  } catch (error) {
    handleError(res, error, 'Failed to update expense');
  }
});

// DELETE /api/expenses/:id - Delete expense
app.delete('/api/expenses/:id', async (req, res) => {
  try {
    const result = await queries.deleteExpense(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Expense not found' });
    }
    res.json({ success: true, message: 'Expense deleted successfully' });
  } catch (error) {
    handleError(res, error, 'Failed to delete expense');
  }
});

// ===============================
// TIME ENTRIES ENDPOINTS
// ===============================

// GET /api/time-entries - Get all time entries
app.get('/api/time-entries', async (req, res) => {
  try {
    const timeEntries = await queries.getAllTimeEntries();
    res.json({ success: true, data: timeEntries });
  } catch (error) {
    handleError(res, error, 'Failed to fetch time entries');
  }
});

// POST /api/time-entries - Create new time entry
app.post('/api/time-entries', async (req, res) => {
  try {
    const {
      project_id, team_member_id, hours, description, work_date,
      is_billable = 1, hourly_rate
    } = req.body;

    // If hourly_rate not provided, get from team member
    let rate = hourly_rate;
    if (!rate) {
      const teamMember = await queries.getTeamMemberById(team_member_id);
      rate = teamMember?.hourly_rate || 0;
    }

    const id = uuidv4();
    
    await queries.createTimeEntry([
      id, project_id, team_member_id, hours, description, work_date, is_billable, rate
    ]);

    const timeEntries = await queries.getAllTimeEntries();
    const timeEntry = timeEntries.find(te => te.id === id);
    res.status(201).json({ success: true, data: timeEntry });
  } catch (error) {
    handleError(res, error, 'Failed to create time entry');
  }
});

// PUT /api/time-entries/:id - Update time entry
app.put('/api/time-entries/:id', async (req, res) => {
  try {
    const { hours, description, work_date, is_billable, hourly_rate } = req.body;

    await queries.updateTimeEntry([
      hours, description, work_date, is_billable, hourly_rate,
      req.params.id
    ]);

    const timeEntries = await queries.getAllTimeEntries();
    const timeEntry = timeEntries.find(te => te.id === req.params.id);
    res.json({ success: true, data: timeEntry });
  } catch (error) {
    handleError(res, error, 'Failed to update time entry');
  }
});

// DELETE /api/time-entries/:id - Delete time entry
app.delete('/api/time-entries/:id', async (req, res) => {
  try {
    const result = await queries.deleteTimeEntry(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Time entry not found' });
    }
    res.json({ success: true, message: 'Time entry deleted successfully' });
  } catch (error) {
    handleError(res, error, 'Failed to delete time entry');
  }
});

// ===============================
// INVOICES ENDPOINTS
// ===============================

// GET /api/invoices - Get all invoices
app.get('/api/invoices', async (req, res) => {
  try {
    const invoices = await queries.getAllInvoices();
    res.json({ success: true, data: invoices });
  } catch (error) {
    handleError(res, error, 'Failed to fetch invoices');
  }
});

// GET /api/invoices/:id - Get invoice by ID with items
app.get('/api/invoices/:id', async (req, res) => {
  try {
    const invoice = await queries.getInvoiceById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    
    const items = await queries.getInvoiceItems(req.params.id);
    res.json({ success: true, data: { ...invoice, items } });
  } catch (error) {
    handleError(res, error, 'Failed to fetch invoice');
  }
});

// POST /api/invoices - Create new invoice
app.post('/api/invoices', async (req, res) => {
  try {
    const {
      project_id, milestone, items, status = 'draft',
      issue_date, due_date, notes
    } = req.body;

    const invoiceId = uuidv4();
    const invoiceNumber = generateInvoiceNumber();
    
    // Calculate totals from items
    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const { gstAmount, total } = calculateGST(subtotal);

    // Create invoice
    await queries.createInvoice([
      invoiceId, project_id, invoiceNumber, milestone, subtotal,
      gstAmount, total, status, issue_date, due_date, notes
    ]);

    // Create invoice items
    for (const item of items) {
      await queries.createInvoiceItem([
        uuidv4(), invoiceId, item.description, item.item_type,
        item.quantity, item.rate, item.amount, item.reference_id
      ]);
    }

    const invoice = await queries.getInvoiceById(invoiceId);
    const invoiceItems = await queries.getInvoiceItems(invoiceId);
    
    res.status(201).json({ 
      success: true, 
      data: { ...invoice, items: invoiceItems } 
    });
  } catch (error) {
    handleError(res, error, 'Failed to create invoice');
  }
});

// ===============================
// DASHBOARD ENDPOINTS
// ===============================

// GET /api/dashboard/stats - Get dashboard statistics
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    const totalRevenue = await queries.getTotalRevenue();
    const outstandingInvoices = await queries.getOutstandingInvoices();
    const expensesByCategory = await queries.getExpensesByCategory();
    const projectProfitability = await queries.getProjectProfitability();
    
    // Additional stats
    const allProjects = await queries.getAllProjects();
    const totalProjects = allProjects.length;
    const activeProjects = allProjects.filter(p => 
      !['completed', 'on_hold'].includes(p.status)
    ).length;
    
    res.json({
      success: true,
      data: {
        revenue: {
          total: totalRevenue.total || 0,
          outstanding: outstandingInvoices.total || 0
        },
        projects: {
          total: totalProjects,
          active: activeProjects
        },
        expenses_by_category: expensesByCategory,
        project_profitability: projectProfitability
      }
    });
  } catch (error) {
    handleError(res, error, 'Failed to fetch dashboard stats');
  }
});

// ===============================
// REFERENCE DATA ENDPOINTS
// ===============================

// GET /api/reference/project-types - Get project types
app.get('/api/reference/project-types', (req, res) => {
  const projectTypes = [
    'residential', 'commercial', 'interior', 'landscape', 'renovation', 'institutional'
  ];
  res.json({ success: true, data: projectTypes });
});

// GET /api/reference/expense-categories - Get expense categories
app.get('/api/reference/expense-categories', (req, res) => {
  const categories = [
    'design_software', 'materials', 'consultant_fees', 'site_visit_travel',
    'permits_approvals', 'printing_plotting', 'model_making', 'office_overhead',
    'communication', 'survey_fees'
  ];
  res.json({ success: true, data: categories });
});

// GET /api/reference/tax-categories - Get tax categories
app.get('/api/reference/tax-categories', (req, res) => {
  const taxCategories = [
    'professional_services_194j', 'site_expenses', 'software_tools',
    'travel', 'office_overhead', 'materials'
  ];
  res.json({ success: true, data: taxCategories });
});

// GET /api/reference/team-roles - Get team roles
app.get('/api/reference/team-roles', (req, res) => {
  const roles = [
    'architect', 'junior_architect', 'draftsman', 'site_engineer', 'intern', 'consultant'
  ];
  res.json({ success: true, data: roles });
});

// GET /api/reference/milestones - Get project milestones
app.get('/api/reference/milestones', (req, res) => {
  const milestones = [
    'concept', 'schematic', 'detailed_design', 'construction_docs', 'site_supervision', 'final'
  ];
  res.json({ success: true, data: milestones });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Architect Accounting API is running',
    timestamp: new Date().toISOString() 
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🏗️  Architect Accounting API running on port ${PORT}`);
  console.log(`📊 Dashboard: http://localhost:${PORT}/api/dashboard/stats`);
  console.log(`🔍 Health: http://localhost:${PORT}/api/health`);
});

module.exports = app;