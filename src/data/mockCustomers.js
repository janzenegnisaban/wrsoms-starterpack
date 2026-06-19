export const INITIAL_CUSTOMERS = [
  {
    id: 'CUST-001',
    name: 'Maria Santos',
    nickname: 'Mare',
    gallonCount: 2,
    phone: '0917-123-4567',
    email: 'maria.s@email.com',
    address: '123 Rizal St, Brgy. San Jose, Manila',
    notes: 'Prefers morning delivery',
    createdAt: '2025-11-02'
  },
  {
    id: 'CUST-002',
    name: 'Juan Dela Cruz',
    nickname: 'Jun-Jun',
    gallonCount: 1,
    phone: '0918-234-5678',
    email: 'juan.dc@gmail.com',
    address: '45 Mabini Ave, Quezon City',
    notes: '',
    createdAt: '2025-11-15'
  },
  {
    id: 'CUST-003',
    name: 'Green Café',
    nickname: 'Green Cafe',
    gallonCount: 4,
    phone: '0927-345-6789',
    email: 'orders@greencafe.ph',
    address: 'Unit 2, Commercial Bldg, Makati',
    notes: 'Credit account — weekly billing',
    createdAt: '2025-10-20'
  },
  {
    id: 'CUST-004',
    name: 'Barangay Hall',
    nickname: 'Brgy Hall',
    gallonCount: 8,
    phone: '02-8123-4567',
    email: 'barangay.hall@lgov.ph',
    address: 'Barangay Hall Compound, Pasig',
    notes: 'Bulk orders every Friday',
    createdAt: '2025-09-08'
  },
  {
    id: 'CUST-005',
    name: 'Ana Reyes',
    nickname: 'Ana R',
    gallonCount: 2,
    phone: '0919-456-7890',
    email: '',
    address: '78 Luna St, Taguig',
    notes: '',
    createdAt: '2026-01-10'
  }
];

export function createCustomerId() {
  return `CUST-${String(Date.now()).slice(-6)}`;
}
