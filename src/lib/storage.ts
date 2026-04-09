// Backend integration point: Replace all localStorage calls with API calls to your backend

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'driver';
  company?: string;
  truckType?: string;
  licenseNumber?: string;
  createdAt: string;
}

export interface Load {
  id: string;
  bookingId: string;
  customerId: string;
  driverId?: string;
  pickupLocation: string;
  dropLocation: string;
  cargoType: string;
  truckType: string;
  weightKg: number;
  estimatedValueINR: number;
  priceINR: number;
  status: 'Posted' | 'Pending' | 'Accepted' | 'In Transit' | 'Completed' | 'Rejected';
  postedDate: string;
  acceptedDate?: string;
  completedDate?: string;
}

const USERS_KEY = 'slm_users';
const LOADS_KEY = 'slm_loads';
const SESSION_KEY = 'slm_session';

export const DEMO_USERS: User[] = [
  {
    id: 'user-cust-001',
    name: 'Rahul Sharma',
    email: 'rahul@sailogistics.in',
    phone: '9876543210',
    role: 'customer',
    company: 'Sai Logistics',
    createdAt: '01/01/2026',
  },
  {
    id: 'user-drv-001',
    name: 'Arjun Reddy',
    email: 'arjun@truckpro.in',
    phone: '9845012345',
    role: 'driver',
    company: 'Bharat Transport',
    truckType: 'Container Truck',
    licenseNumber: 'AP09AB1234',
    createdAt: '15/01/2026',
  },
];

export const DEMO_LOADS: Load[] = [
  {
    id: 'load-001',
    bookingId: 'BK-2026-001',
    customerId: 'user-cust-001',
    driverId: 'user-drv-001',
    pickupLocation: 'Hyderabad',
    dropLocation: 'Bangalore',
    cargoType: 'Electronics',
    truckType: 'Container Truck',
    weightKg: 4500,
    estimatedValueINR: 850000,
    priceINR: 38500,
    status: 'In Transit',
    postedDate: '02/04/2026',
    acceptedDate: '03/04/2026',
  },
  {
    id: 'load-002',
    bookingId: 'BK-2026-002',
    customerId: 'user-cust-001',
    pickupLocation: 'Mumbai',
    dropLocation: 'Pune',
    cargoType: 'Furniture',
    truckType: 'Mini Truck',
    weightKg: 1200,
    estimatedValueINR: 120000,
    priceINR: 8500,
    status: 'Pending',
    postedDate: '04/04/2026',
  },
  {
    id: 'load-003',
    bookingId: 'BK-2026-003',
    customerId: 'user-cust-001',
    driverId: 'user-drv-001',
    pickupLocation: 'Delhi',
    dropLocation: 'Jaipur',
    cargoType: 'Rice Bags',
    truckType: 'Lorry',
    weightKg: 8000,
    estimatedValueINR: 320000,
    priceINR: 22000,
    status: 'Completed',
    postedDate: '25/03/2026',
    acceptedDate: '26/03/2026',
    completedDate: '28/03/2026',
  },
  {
    id: 'load-004',
    bookingId: 'BK-2026-004',
    customerId: 'user-cust-001',
    driverId: 'user-drv-001',
    pickupLocation: 'Chennai',
    dropLocation: 'Coimbatore',
    cargoType: 'Cement',
    truckType: 'Lorry',
    weightKg: 12000,
    estimatedValueINR: 180000,
    priceINR: 18000,
    status: 'Completed',
    postedDate: '18/03/2026',
    acceptedDate: '19/03/2026',
    completedDate: '21/03/2026',
  },
  {
    id: 'load-005',
    bookingId: 'BK-2026-005',
    customerId: 'user-cust-001',
    pickupLocation: 'Hyderabad',
    dropLocation: 'Mumbai',
    cargoType: 'Steel',
    truckType: 'Container Truck',
    weightKg: 18000,
    estimatedValueINR: 2200000,
    priceINR: 47500,
    status: 'Accepted',
    postedDate: '05/04/2026',
    acceptedDate: '06/04/2026',
  },
  {
    id: 'load-006',
    bookingId: 'BK-2026-006',
    customerId: 'user-cust-001',
    pickupLocation: 'Bangalore',
    dropLocation: 'Chennai',
    cargoType: 'Electronics',
    truckType: 'Mini Truck',
    weightKg: 800,
    estimatedValueINR: 650000,
    priceINR: 12000,
    status: 'Rejected',
    postedDate: '01/04/2026',
  },
  {
    id: 'load-007',
    bookingId: 'BK-2026-007',
    customerId: 'user-cust-001',
    driverId: 'user-drv-001',
    pickupLocation: 'Pune',
    dropLocation: 'Nagpur',
    cargoType: 'Rice Bags',
    truckType: 'Lorry',
    weightKg: 9500,
    estimatedValueINR: 285000,
    priceINR: 19500,
    status: 'Completed',
    postedDate: '10/03/2026',
    acceptedDate: '11/03/2026',
    completedDate: '13/03/2026',
  },
  {
    id: 'load-008',
    bookingId: 'BK-2026-008',
    customerId: 'user-cust-001',
    pickupLocation: 'Kolkata',
    dropLocation: 'Bhubaneswar',
    cargoType: 'Steel',
    truckType: 'Container Truck',
    weightKg: 22000,
    estimatedValueINR: 3100000,
    priceINR: 42000,
    status: 'Posted',
    postedDate: '07/04/2026',
  },
];

// Available loads for driver (not from this customer, simulated additional loads)
export const AVAILABLE_LOADS: Load[] = [
  {
    id: 'load-avl-001',
    bookingId: 'BK-2026-009',
    customerId: 'user-cust-002',
    pickupLocation: 'Hyderabad',
    dropLocation: 'Visakhapatnam',
    cargoType: 'Steel',
    truckType: 'Container Truck',
    weightKg: 15000,
    estimatedValueINR: 1800000,
    priceINR: 35000,
    status: 'Posted',
    postedDate: '07/04/2026',
  },
  {
    id: 'load-avl-002',
    bookingId: 'BK-2026-010',
    customerId: 'user-cust-003',
    pickupLocation: 'Mumbai',
    dropLocation: 'Ahmedabad',
    cargoType: 'Furniture',
    truckType: 'Lorry',
    weightKg: 5500,
    estimatedValueINR: 420000,
    priceINR: 16500,
    status: 'Posted',
    postedDate: '06/04/2026',
  },
  {
    id: 'load-avl-003',
    bookingId: 'BK-2026-011',
    customerId: 'user-cust-004',
    pickupLocation: 'Delhi',
    dropLocation: 'Chandigarh',
    cargoType: 'Rice Bags',
    truckType: 'Lorry',
    weightKg: 7000,
    estimatedValueINR: 210000,
    priceINR: 11000,
    status: 'Posted',
    postedDate: '07/04/2026',
  },
  {
    id: 'load-avl-004',
    bookingId: 'BK-2026-012',
    customerId: 'user-cust-005',
    pickupLocation: 'Chennai',
    dropLocation: 'Bangalore',
    cargoType: 'Electronics',
    truckType: 'Mini Truck',
    weightKg: 950,
    estimatedValueINR: 780000,
    priceINR: 9500,
    status: 'Posted',
    postedDate: '07/04/2026',
  },
  {
    id: 'load-avl-005',
    bookingId: 'BK-2026-013',
    customerId: 'user-cust-006',
    pickupLocation: 'Jaipur',
    dropLocation: 'Delhi',
    cargoType: 'Cement',
    truckType: 'Container Truck',
    weightKg: 20000,
    estimatedValueINR: 280000,
    priceINR: 28000,
    status: 'Posted',
    postedDate: '06/04/2026',
  },
];

export function initializeStorage(): void {
  if (typeof window === 'undefined') return;
  const existingUsers = localStorage.getItem(USERS_KEY);
  if (!existingUsers) {
    localStorage.setItem(USERS_KEY, JSON.stringify(DEMO_USERS));
  }
  const existingLoads = localStorage.getItem(LOADS_KEY);
  if (!existingLoads) {
    localStorage.setItem(LOADS_KEY, JSON.stringify(DEMO_LOADS));
  }
}

export function getUsers(): User[] {
  if (typeof window === 'undefined') return DEMO_USERS;
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : DEMO_USERS;
}

export function saveUsers(users: User[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getLoads(): Load[] {
  if (typeof window === 'undefined') return DEMO_LOADS;
  const data = localStorage.getItem(LOADS_KEY);
  return data ? JSON.parse(data) : DEMO_LOADS;
}

export function saveLoads(loads: Load[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LOADS_KEY, JSON.stringify(loads));
}

export function getSession(): User | null {
  if (typeof window === 'undefined') return null;
  const data = localStorage.getItem(SESSION_KEY);
  return data ? JSON.parse(data) : null;
}

export function saveSession(user: User): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SESSION_KEY);
}

export function getUserByPhone(phone: string): User | undefined {
  const users = getUsers();
  return users.find((u) => u.phone === phone);
}

export function getUserByEmail(email: string): User | undefined {
  const users = getUsers();
  return users.find((u) => u.email === email);
}

export function addUser(user: User): void {
  const users = getUsers();
  users.push(user);
  saveUsers(users);
}

export function addLoad(load: Load): void {
  const loads = getLoads();
  loads.push(load);
  saveLoads(loads);
}

export function updateUser(updatedUser: User): void {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === updatedUser.id);
  if (idx !== -1) {
    users[idx] = updatedUser;
    saveUsers(users);
  }
  // Also update session if it's the same user
  const session = getSession();
  if (session && session.id === updatedUser.id) {
    saveSession(updatedUser);
  }
}

export function updateLoadStatus(loadId: string, status: Load['status'], driverId?: string): void {
  const loads = getLoads();
  const idx = loads.findIndex((l) => l.id === loadId);
  if (idx !== -1) {
    loads[idx].status = status;
    if (driverId) loads[idx].driverId = driverId;
    if (status === 'Accepted') loads[idx].acceptedDate = new Date().toLocaleDateString('en-IN');
    if (status === 'Completed') loads[idx].completedDate = new Date().toLocaleDateString('en-IN');
    saveLoads(loads);
  }
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}