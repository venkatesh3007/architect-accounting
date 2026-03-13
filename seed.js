const { v4: uuidv4 } = require('uuid');
const moment = require('moment');
const { db, createTables, queries, dbRun } = require('./database-sqlite3');

// Clear existing data and create fresh tables
const resetDatabase = async () => {
  try {
    await dbRun('DROP TABLE IF EXISTS invoice_items');
    await dbRun('DROP TABLE IF EXISTS invoices');
    await dbRun('DROP TABLE IF EXISTS time_entries');
    await dbRun('DROP TABLE IF EXISTS expenses');
    await dbRun('DROP TABLE IF EXISTS team_members');
    await dbRun('DROP TABLE IF EXISTS projects');
    await dbRun('DROP TABLE IF EXISTS tax_categories');
    
    await createTables();
    console.log('✅ Database reset successfully');
  } catch (error) {
    console.error('❌ Error resetting database:', error);
  }
};

// Generate unique invoice number
const generateInvoiceNumber = () => {
  const timestamp = moment().format('YYYYMMDD');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `INV-${timestamp}-${random}`;
};

// Calculate GST
const calculateGST = (subtotal, gstRate = 18.0) => {
  const gstAmount = (subtotal * gstRate) / 100;
  const total = subtotal + gstAmount;
  return { gstAmount, total };
};

// Seed data
const seedData = async () => {
  try {
    console.log('🌱 Starting to seed data...');

    // 1. Seed Team Members
    const teamMembers = [
      {
        id: uuidv4(),
        name: 'Rajesh Mehta',
        email: 'rajesh@architectfirm.com',
        role: 'architect',
        hourly_rate: 2500
      },
      {
        id: uuidv4(),
        name: 'Priya Sharma',
        email: 'priya@architectfirm.com',
        role: 'architect',
        hourly_rate: 2200
      },
      {
        id: uuidv4(),
        name: 'Amit Kumar',
        email: 'amit@architectfirm.com',
        role: 'junior_architect',
        hourly_rate: 1500
      },
      {
        id: uuidv4(),
        name: 'Sneha Patel',
        email: 'sneha@architectfirm.com',
        role: 'draftsman',
        hourly_rate: 800
      },
      {
        id: uuidv4(),
        name: 'Vikram Singh',
        email: 'vikram@architectfirm.com',
        role: 'site_engineer',
        hourly_rate: 1200
      },
      {
        id: uuidv4(),
        name: 'Dr. Sunita Gupta',
        email: 'sunita@structuralconsult.com',
        role: 'consultant',
        hourly_rate: 3000
      }
    ];

    for (const member of teamMembers) {
      await queries.createTeamMember([
        member.id, member.name, member.email, member.role, member.hourly_rate
      ]);
    }
    console.log('✅ Team members seeded');

    // 2. Seed Projects
    const projects = [
      {
        id: uuidv4(),
        name: 'Luxury Villa - Gurgaon',
        client: 'Mr. & Mrs. Agarwal',
        status: 'detailed_design',
        budget: 15000000,
        start_date: '2024-01-15',
        end_date: '2024-08-30',
        project_type: 'residential',
        description: '4BHK luxury villa with contemporary design, swimming pool, and landscaping',
        client_contact: '+91 98765 43210',
        location: 'Sector 54, Gurgaon, Haryana',
        area_sqft: 4500
      },
      {
        id: uuidv4(),
        name: 'Corporate Office Complex',
        client: 'TechNova Solutions Pvt Ltd',
        status: 'construction_docs',
        budget: 45000000,
        start_date: '2024-02-01',
        end_date: '2024-12-15',
        project_type: 'commercial',
        description: 'Modern office complex with 12 floors, conference facilities, and parking',
        client_contact: '+91 99887 65432',
        location: 'Cyber City, Gurgaon',
        area_sqft: 125000
      },
      {
        id: uuidv4(),
        name: 'Boutique Hotel Interior',
        client: 'Hospitality Ventures Ltd',
        status: 'site_supervision',
        budget: 8500000,
        start_date: '2024-03-10',
        end_date: '2024-07-20',
        project_type: 'interior',
        description: '25-room boutique hotel interior design with restaurant and spa',
        client_contact: '+91 87654 32109',
        location: 'Hauz Khas, New Delhi',
        area_sqft: 15000
      },
      {
        id: uuidv4(),
        name: 'Township Landscape Design',
        client: 'Green Valley Developers',
        status: 'concept',
        budget: 6000000,
        start_date: '2024-04-01',
        end_date: '2024-10-31',
        project_type: 'landscape',
        description: 'Master landscape planning for 200-acre residential township',
        client_contact: '+91 76543 21098',
        location: 'Sohna, Haryana',
        area_sqft: 8712000
      },
      {
        id: uuidv4(),
        name: 'Heritage Bungalow Renovation',
        client: 'Rajasthan Heritage Trust',
        status: 'completed',
        budget: 3200000,
        start_date: '2023-09-15',
        end_date: '2024-02-28',
        project_type: 'renovation',
        description: 'Restoration of 1920s colonial bungalow maintaining heritage features',
        client_contact: '+91 65432 10987',
        location: 'Civil Lines, Jaipur',
        area_sqft: 5200
      },
      {
        id: uuidv4(),
        name: 'University Library',
        client: 'Delhi University',
        status: 'schematic',
        budget: 25000000,
        start_date: '2024-05-01',
        end_date: '2025-03-31',
        project_type: 'institutional',
        description: 'Modern university library with digital resources center and study halls',
        client_contact: '+91 54321 09876',
        location: 'North Campus, Delhi',
        area_sqft: 45000
      }
    ];

    for (const project of projects) {
      await queries.createProject([
        project.id, project.name, project.client, project.status, project.budget,
        project.start_date, project.end_date, project.project_type, project.description,
        project.client_contact, project.location, project.area_sqft
      ]);
    }
    console.log('✅ Projects seeded');

    // 3. Seed Expenses
    const expenses = [
      // Luxury Villa expenses
      {
        id: uuidv4(),
        project_id: projects[0].id,
        category: 'design_software',
        description: 'AutoCAD LT Annual License',
        amount: 45000,
        tax_category: 'software_tools',
        vendor: 'Autodesk India',
        invoice_number: 'AD-2024-1234',
        expense_date: '2024-01-20',
        is_billable: 1
      },
      {
        id: uuidv4(),
        project_id: projects[0].id,
        category: 'site_visit_travel',
        description: 'Site survey and client meetings - fuel and toll',
        amount: 3500,
        tax_category: 'travel',
        vendor: 'Self',
        invoice_number: null,
        expense_date: '2024-01-25',
        is_billable: 1
      },
      {
        id: uuidv4(),
        project_id: projects[0].id,
        category: 'consultant_fees',
        description: 'Structural engineering consultation',
        amount: 85000,
        tax_category: 'professional_services_194j',
        vendor: 'Dr. Sunita Gupta',
        invoice_number: 'SG-2024-001',
        expense_date: '2024-02-10',
        is_billable: 1
      },
      
      // Corporate Office expenses
      {
        id: uuidv4(),
        project_id: projects[1].id,
        category: 'printing_plotting',
        description: 'Large format prints and presentation boards',
        amount: 12000,
        tax_category: 'office_overhead',
        vendor: 'QuickPrint Solutions',
        invoice_number: 'QP-2024-567',
        expense_date: '2024-02-15',
        is_billable: 1
      },
      {
        id: uuidv4(),
        project_id: projects[1].id,
        category: 'permits_approvals',
        description: 'Municipal corporation approval fees',
        amount: 125000,
        tax_category: 'site_expenses',
        vendor: 'Gurgaon Municipal Corporation',
        invoice_number: 'GMC-2024-890',
        expense_date: '2024-03-01',
        is_billable: 1
      }
    ];

    for (const expense of expenses) {
      await queries.createExpense([
        expense.id, expense.project_id, expense.category, expense.description,
        expense.amount, expense.tax_category, expense.vendor, expense.invoice_number,
        expense.expense_date, expense.is_billable
      ]);
    }
    console.log('✅ Expenses seeded');

    // 4. Seed Time Entries
    const timeEntries = [
      // Luxury Villa time entries
      {
        id: uuidv4(),
        project_id: projects[0].id,
        team_member_id: teamMembers[0].id, // Rajesh Mehta
        hours: 8,
        description: 'Initial concept design and site analysis',
        work_date: '2024-01-22',
        is_billable: 1,
        hourly_rate: 2500
      },
      {
        id: uuidv4(),
        project_id: projects[0].id,
        team_member_id: teamMembers[2].id, // Amit Kumar
        hours: 12,
        description: 'Detailed floor plans and elevations',
        work_date: '2024-02-05',
        is_billable: 1,
        hourly_rate: 1500
      },
      {
        id: uuidv4(),
        project_id: projects[0].id,
        team_member_id: teamMembers[3].id, // Sneha Patel
        hours: 20,
        description: 'Technical drawings and sections',
        work_date: '2024-02-15',
        is_billable: 1,
        hourly_rate: 800
      }
    ];

    for (const entry of timeEntries) {
      await queries.createTimeEntry([
        entry.id, entry.project_id, entry.team_member_id, entry.hours,
        entry.description, entry.work_date, entry.is_billable, entry.hourly_rate
      ]);
    }
    console.log('✅ Time entries seeded');

    // 5. Seed Invoices
    const invoice = {
      id: uuidv4(),
      project_id: projects[0].id,
      invoice_number: generateInvoiceNumber(),
      milestone: 'concept',
      status: 'paid',
      issue_date: '2024-02-01',
      due_date: '2024-02-16',
      notes: 'Initial concept design phase as per agreement'
    };

    const items = [
      {
        description: 'Concept Design Development (30% of total fees)',
        item_type: 'milestone_fee',
        quantity: 1,
        rate: 450000,
        amount: 450000
      },
      {
        description: 'Site Analysis and Survey',
        item_type: 'time',
        quantity: 8,
        rate: 2500,
        amount: 20000
      }
    ];

    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const { gstAmount, total } = calculateGST(subtotal);

    // Create invoice
    await queries.createInvoice([
      invoice.id, invoice.project_id, invoice.invoice_number, invoice.milestone,
      subtotal, gstAmount, total, invoice.status, invoice.issue_date,
      invoice.due_date, invoice.notes
    ]);

    // Create invoice items
    for (const item of items) {
      await queries.createInvoiceItem([
        uuidv4(), invoice.id, item.description, item.item_type,
        item.quantity, item.rate, item.amount, null
      ]);
    }

    console.log('✅ Invoices seeded');

    console.log('🎉 Database seeded successfully!');
    console.log(`📊 Created:`);
    console.log(`   - ${teamMembers.length} team members`);
    console.log(`   - ${projects.length} projects`);
    console.log(`   - ${expenses.length} expenses`);
    console.log(`   - ${timeEntries.length} time entries`);
    console.log(`   - 1 sample invoice`);
    
  } catch (error) {
    console.error('❌ Error seeding data:', error);
  }
};

// Run seeding
if (require.main === module) {
  resetDatabase().then(() => {
    return seedData();
  }).then(() => {
    console.log('✅ Seeding complete');
    process.exit(0);
  }).catch(error => {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  });
}

module.exports = { resetDatabase, seedData };