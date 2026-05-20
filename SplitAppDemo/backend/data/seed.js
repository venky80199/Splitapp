const users = {
  u_001: { sys_id: 'u_001', name: 'Alice Johnson', email: 'alice@example.com', avatar_initials: 'AJ' },
  u_002: { sys_id: 'u_002', name: 'Bob Smith', email: 'bob@example.com', avatar_initials: 'BS' },
  u_003: { sys_id: 'u_003', name: 'Carol White', email: 'carol@example.com', avatar_initials: 'CW' },
  u_004: { sys_id: 'u_004', name: 'David Lee', email: 'david@example.com', avatar_initials: 'DL' },
};

const groups = {
  g_001: {
    sys_id: 'g_001',
    name: 'Goa Trip 2025',
    description: '',
    currency: 'USD',
    status: 'active',
    created_by: 'u_001',
    created_at: '2025-04-10T00:00:00.000Z',
    updated_at: '2025-04-10T00:00:00.000Z',
  },
  g_002: {
    sys_id: 'g_002',
    name: 'Apartment 4B',
    description: '',
    currency: 'USD',
    status: 'active',
    created_by: 'u_001',
    created_at: '2025-05-01T00:00:00.000Z',
    updated_at: '2025-05-01T00:00:00.000Z',
  },
};

const members = [
  { sys_id: 'm_001', group_id: 'g_001', member_id: 'u_001', role: 'admin', joined_at: '2025-04-10T00:00:00.000Z' },
  { sys_id: 'm_002', group_id: 'g_001', member_id: 'u_002', role: 'member', joined_at: '2025-04-10T00:00:00.000Z' },
  { sys_id: 'm_003', group_id: 'g_001', member_id: 'u_003', role: 'member', joined_at: '2025-04-10T00:00:00.000Z' },
  { sys_id: 'm_004', group_id: 'g_002', member_id: 'u_001', role: 'admin', joined_at: '2025-05-01T00:00:00.000Z' },
  { sys_id: 'm_005', group_id: 'g_002', member_id: 'u_004', role: 'member', joined_at: '2025-05-01T00:00:00.000Z' },
];

const expenses = [
  {
    sys_id: 'e_001',
    group_id: 'g_001',
    description: 'Hotel Stay',
    amount: 300,
    date: '2025-04-15',
    payer_id: 'u_001',
    split_type: 'equal',
    category: 'Travel',
    notes: '',
    created_at: '2025-04-15T00:00:00.000Z',
    updated_at: '2025-04-15T00:00:00.000Z',
  },
  {
    sys_id: 'e_002',
    group_id: 'g_001',
    description: 'Beach Dinner',
    amount: 90,
    date: '2025-04-16',
    payer_id: 'u_002',
    split_type: 'equal',
    category: 'Food & Drink',
    notes: '',
    created_at: '2025-04-16T00:00:00.000Z',
    updated_at: '2025-04-16T00:00:00.000Z',
  },
  {
    sys_id: 'e_003',
    group_id: 'g_001',
    description: 'Scuba Diving',
    amount: 150,
    date: '2025-04-17',
    payer_id: 'u_001',
    split_type: 'exact',
    category: 'Entertainment',
    notes: '',
    created_at: '2025-04-17T00:00:00.000Z',
    updated_at: '2025-04-17T00:00:00.000Z',
  },
  {
    sys_id: 'e_004',
    group_id: 'g_001',
    description: 'Airport Taxi',
    amount: 60,
    date: '2025-04-18',
    payer_id: 'u_003',
    split_type: 'equal',
    category: 'Travel',
    notes: '',
    created_at: '2025-04-18T00:00:00.000Z',
    updated_at: '2025-04-18T00:00:00.000Z',
  },
  {
    sys_id: 'e_005',
    group_id: 'g_002',
    description: 'Monthly Rent',
    amount: 2000,
    date: '2025-05-01',
    payer_id: 'u_004',
    split_type: 'equal',
    category: 'Utilities',
    notes: '',
    created_at: '2025-05-01T00:00:00.000Z',
    updated_at: '2025-05-01T00:00:00.000Z',
  },
  {
    sys_id: 'e_006',
    group_id: 'g_002',
    description: 'Electricity Bill',
    amount: 120,
    date: '2025-05-05',
    payer_id: 'u_001',
    split_type: 'equal',
    category: 'Utilities',
    notes: '',
    created_at: '2025-05-05T00:00:00.000Z',
    updated_at: '2025-05-05T00:00:00.000Z',
  },
];

const shares = [
  { sys_id: 's_001', expense_id: 'e_001', member_id: 'u_001', amount: 100, settled_amount: 100, status: 'settled' },
  { sys_id: 's_002', expense_id: 'e_001', member_id: 'u_002', amount: 100, settled_amount: 0, status: 'unsettled' },
  { sys_id: 's_003', expense_id: 'e_001', member_id: 'u_003', amount: 100, settled_amount: 0, status: 'unsettled' },

  { sys_id: 's_004', expense_id: 'e_002', member_id: 'u_001', amount: 30, settled_amount: 0, status: 'unsettled' },
  { sys_id: 's_005', expense_id: 'e_002', member_id: 'u_002', amount: 30, settled_amount: 30, status: 'settled' },
  { sys_id: 's_006', expense_id: 'e_002', member_id: 'u_003', amount: 30, settled_amount: 0, status: 'unsettled' },

  { sys_id: 's_007', expense_id: 'e_003', member_id: 'u_001', amount: 50, settled_amount: 50, status: 'settled' },
  { sys_id: 's_008', expense_id: 'e_003', member_id: 'u_002', amount: 60, settled_amount: 0, status: 'unsettled' },
  { sys_id: 's_009', expense_id: 'e_003', member_id: 'u_003', amount: 40, settled_amount: 0, status: 'unsettled' },

  { sys_id: 's_010', expense_id: 'e_004', member_id: 'u_001', amount: 20, settled_amount: 0, status: 'unsettled' },
  { sys_id: 's_011', expense_id: 'e_004', member_id: 'u_002', amount: 20, settled_amount: 0, status: 'unsettled' },
  { sys_id: 's_012', expense_id: 'e_004', member_id: 'u_003', amount: 20, settled_amount: 20, status: 'settled' },

  { sys_id: 's_013', expense_id: 'e_005', member_id: 'u_001', amount: 1000, settled_amount: 0, status: 'unsettled' },
  { sys_id: 's_014', expense_id: 'e_005', member_id: 'u_004', amount: 1000, settled_amount: 1000, status: 'settled' },

  { sys_id: 's_015', expense_id: 'e_006', member_id: 'u_001', amount: 60, settled_amount: 60, status: 'settled' },
  { sys_id: 's_016', expense_id: 'e_006', member_id: 'u_004', amount: 60, settled_amount: 0, status: 'unsettled' },
];

const settlements = [];

module.exports = { users, groups, members, expenses, shares, settlements };
