const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Initialize SQLite database
const dbPath = path.join(__dirname, 'architect_accounting.db');
const db = new sqlite3.Database(dbPath);

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

// Promisify database operations
const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

// Create tables
const createTables = async () => {
  try {
    // Projects table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        client TEXT NOT NULL,
        status TEXT CHECK(status IN ('concept', 'schematic', 'detailed_design', 'construction_docs', 'site_supervision', 'completed', 'on_hold')) DEFAULT 'concept',
        budget REAL NOT NULL,
        start_date TEXT NOT NULL,
        end_date TEXT,
        project_type TEXT CHECK(project_type IN ('residential', 'commercial', 'interior', 'landscape', 'renovation', 'institutional')) NOT NULL,
        description TEXT,
        client_contact TEXT,
        location TEXT,
        area_sqft REAL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Team members table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS team_members (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE,
        role TEXT CHECK(role IN ('architect', 'junior_architect', 'draftsman', 'site_engineer', 'intern', 'consultant')) NOT NULL,
        hourly_rate REAL NOT NULL,
        is_active BOOLEAN DEFAULT 1,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Expenses table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS expenses (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        category TEXT CHECK(category IN ('design_software', 'materials', 'consultant_fees', 'site_visit_travel', 'permits_approvals', 'printing_plotting', 'model_making', 'office_overhead', 'communication', 'survey_fees')) NOT NULL,
        description TEXT NOT NULL,
        amount REAL NOT NULL,
        tax_category TEXT CHECK(tax_category IN ('professional_services_194j', 'site_expenses', 'software_tools', 'travel', 'office_overhead', 'materials')) NOT NULL,
        vendor TEXT,
        invoice_number TEXT,
        expense_date TEXT NOT NULL,
        receipt_url TEXT,
        is_billable BOOLEAN DEFAULT 1,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE
      )
    `);

    // Time entries table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS time_entries (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        team_member_id TEXT NOT NULL,
        hours REAL NOT NULL,
        description TEXT NOT NULL,
        work_date TEXT NOT NULL,
        is_billable BOOLEAN DEFAULT 1,
        hourly_rate REAL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE,
        FOREIGN KEY (team_member_id) REFERENCES team_members (id)
      )
    `);

    // Invoices table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS invoices (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        invoice_number TEXT UNIQUE NOT NULL,
        milestone TEXT CHECK(milestone IN ('concept', 'schematic', 'detailed_design', 'construction_docs', 'site_supervision', 'final')) NOT NULL,
        subtotal REAL NOT NULL,
        gst_rate REAL DEFAULT 18.0,
        gst_amount REAL NOT NULL,
        total_amount REAL NOT NULL,
        status TEXT CHECK(status IN ('draft', 'sent', 'paid', 'overdue', 'cancelled')) DEFAULT 'draft',
        issue_date TEXT NOT NULL,
        due_date TEXT NOT NULL,
        payment_date TEXT,
        notes TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects (id)
      )
    `);

    // Invoice line items table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS invoice_items (
        id TEXT PRIMARY KEY,
        invoice_id TEXT NOT NULL,
        description TEXT NOT NULL,
        item_type TEXT CHECK(item_type IN ('time', 'expense', 'milestone_fee', 'other')) NOT NULL,
        quantity REAL DEFAULT 1,
        rate REAL NOT NULL,
        amount REAL NOT NULL,
        reference_id TEXT,
        FOREIGN KEY (invoice_id) REFERENCES invoices (id) ON DELETE CASCADE
      )
    `);

    // Tax categories reference table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS tax_categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        tds_rate REAL DEFAULT 0,
        gst_applicable BOOLEAN DEFAULT 1,
        is_active BOOLEAN DEFAULT 1
      )
    `);

    console.log('✅ Database tables created successfully');
  } catch (error) {
    console.error('❌ Error creating tables:', error);
    throw error;
  }
};

// Database query functions
const queries = {
  // Projects
  getAllProjects: () => dbAll('SELECT * FROM projects ORDER BY created_at DESC'),
  getProjectById: (id) => dbGet('SELECT * FROM projects WHERE id = ?', [id]),
  createProject: (data) => dbRun(`
    INSERT INTO projects (id, name, client, status, budget, start_date, end_date, project_type, description, client_contact, location, area_sqft)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, data),
  updateProject: (data) => dbRun(`
    UPDATE projects 
    SET name = ?, client = ?, status = ?, budget = ?, start_date = ?, end_date = ?, project_type = ?, description = ?, client_contact = ?, location = ?, area_sqft = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `, data),
  deleteProject: (id) => dbRun('DELETE FROM projects WHERE id = ?', [id]),

  // Team members
  getAllTeamMembers: () => dbAll('SELECT * FROM team_members WHERE is_active = 1 ORDER BY name'),
  getTeamMemberById: (id) => dbGet('SELECT * FROM team_members WHERE id = ?', [id]),
  createTeamMember: (data) => dbRun(`
    INSERT INTO team_members (id, name, email, role, hourly_rate)
    VALUES (?, ?, ?, ?, ?)
  `, data),
  updateTeamMember: (data) => dbRun(`
    UPDATE team_members 
    SET name = ?, email = ?, role = ?, hourly_rate = ?
    WHERE id = ?
  `, data),

  // Expenses
  getAllExpenses: () => dbAll('SELECT e.*, p.name as project_name FROM expenses e JOIN projects p ON e.project_id = p.id ORDER BY e.expense_date DESC'),
  getExpensesByProject: (projectId) => dbAll('SELECT * FROM expenses WHERE project_id = ? ORDER BY expense_date DESC', [projectId]),
  createExpense: (data) => dbRun(`
    INSERT INTO expenses (id, project_id, category, description, amount, tax_category, vendor, invoice_number, expense_date, is_billable)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, data),
  updateExpense: (data) => dbRun(`
    UPDATE expenses 
    SET category = ?, description = ?, amount = ?, tax_category = ?, vendor = ?, invoice_number = ?, expense_date = ?, is_billable = ?
    WHERE id = ?
  `, data),
  deleteExpense: (id) => dbRun('DELETE FROM expenses WHERE id = ?', [id]),

  // Time entries
  getAllTimeEntries: () => dbAll(`
    SELECT te.*, tm.name as team_member_name, tm.role, p.name as project_name
    FROM time_entries te 
    JOIN team_members tm ON te.team_member_id = tm.id 
    JOIN projects p ON te.project_id = p.id 
    ORDER BY te.work_date DESC
  `),
  getTimeEntriesByProject: (projectId) => dbAll(`
    SELECT te.*, tm.name as team_member_name, tm.role
    FROM time_entries te 
    JOIN team_members tm ON te.team_member_id = tm.id 
    WHERE te.project_id = ? 
    ORDER BY te.work_date DESC
  `, [projectId]),
  createTimeEntry: (data) => dbRun(`
    INSERT INTO time_entries (id, project_id, team_member_id, hours, description, work_date, is_billable, hourly_rate)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `, data),
  updateTimeEntry: (data) => dbRun(`
    UPDATE time_entries 
    SET hours = ?, description = ?, work_date = ?, is_billable = ?, hourly_rate = ?
    WHERE id = ?
  `, data),
  deleteTimeEntry: (id) => dbRun('DELETE FROM time_entries WHERE id = ?', [id]),

  // Invoices
  getAllInvoices: () => dbAll(`
    SELECT i.*, p.name as project_name, p.client
    FROM invoices i 
    JOIN projects p ON i.project_id = p.id 
    ORDER BY i.created_at DESC
  `),
  getInvoiceById: (id) => dbGet(`
    SELECT i.*, p.name as project_name, p.client, p.client_contact
    FROM invoices i 
    JOIN projects p ON i.project_id = p.id 
    WHERE i.id = ?
  `, [id]),
  createInvoice: (data) => dbRun(`
    INSERT INTO invoices (id, project_id, invoice_number, milestone, subtotal, gst_amount, total_amount, status, issue_date, due_date, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, data),
  updateInvoice: (data) => dbRun(`
    UPDATE invoices 
    SET milestone = ?, subtotal = ?, gst_amount = ?, total_amount = ?, status = ?, issue_date = ?, due_date = ?, payment_date = ?, notes = ?
    WHERE id = ?
  `, data),

  // Invoice items
  getInvoiceItems: (invoiceId) => dbAll('SELECT * FROM invoice_items WHERE invoice_id = ?', [invoiceId]),
  createInvoiceItem: (data) => dbRun(`
    INSERT INTO invoice_items (id, invoice_id, description, item_type, quantity, rate, amount, reference_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `, data),
  deleteInvoiceItems: (invoiceId) => dbRun('DELETE FROM invoice_items WHERE invoice_id = ?', [invoiceId]),

  // Dashboard stats
  getTotalRevenue: () => dbGet('SELECT COALESCE(SUM(total_amount), 0) as total FROM invoices WHERE status = "paid"'),
  getOutstandingInvoices: () => dbGet('SELECT COALESCE(SUM(total_amount), 0) as total FROM invoices WHERE status IN ("sent", "overdue")'),
  getExpensesByCategory: () => dbAll(`
    SELECT category, COALESCE(SUM(amount), 0) as total 
    FROM expenses 
    GROUP BY category 
    ORDER BY total DESC
  `),
  getProjectProfitability: () => dbAll(`
    SELECT 
      p.id, p.name, p.client, p.budget,
      COALESCE(SUM(i.total_amount), 0) as billed_amount,
      COALESCE(SUM(e.amount), 0) as total_expenses,
      (COALESCE(SUM(i.total_amount), 0) - COALESCE(SUM(e.amount), 0)) as profit
    FROM projects p
    LEFT JOIN invoices i ON p.id = i.project_id AND i.status = 'paid'
    LEFT JOIN expenses e ON p.id = e.project_id
    GROUP BY p.id
    ORDER BY profit DESC
  `)
};

module.exports = {
  db,
  dbRun,
  dbGet,
  dbAll,
  createTables,
  queries
};