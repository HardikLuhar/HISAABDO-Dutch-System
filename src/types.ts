export type SplitType = 'EQUAL' | 'EXACT' | 'PERCENTAGE' | 'SHARES';

export type GroupCategory = 'Trip' | 'Roommates' | 'Friends' | 'Family' | 'Office' | 'Event' | 'Other';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export interface User {
  id: string;
  name: string;
  avatarUrl: string;
  phone?: string;
  preferredCurrency: CurrencyCode;
  securityQuestionsSet?: boolean;
  qrCodeUrl?: string;
  upiId?: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface GroupMemberInfo {
  userId: string;
  name: string;
  avatarUrl: string;
  role: 'admin' | 'member';
  memberPasscode?: string;
  qrCodeUrl?: string;
  upiId?: string;
}

export interface GroupItem {
  id: string;
  name: string;
  description: string;
  category: GroupCategory;
  defaultCurrency: CurrencyCode;
  inviteCode: string;
  createdAt: string;
  membersCount: number;
  members: GroupMemberInfo[];
  userBalance: number;
  expensesCount: number;
  lastActivity: string;
}

export interface GroupDetail {
  id: string;
  name: string;
  description: string;
  category: GroupCategory;
  defaultCurrency: CurrencyCode;
  createdBy: string;
  createdAt: string;
  inviteCode: string;
  members: Array<{ userId: string; role: 'admin' | 'member'; joinedAt: string; memberPasscode?: string }>;
}

export interface ExpensePayerDetail {
  userId: string;
  amount: number;
  userName: string;
  userAvatar: string;
}

export interface ExpenseSplitDetail {
  userId: string;
  amount: number;
  percentage?: number;
  shares?: number;
  userName: string;
  userAvatar: string;
}

export interface ReceiptLineItem {
  name: string;
  price: number | null;
}

export interface ReceiptValidationInfo {
  isValidReceipt: boolean;
  mathMatches: boolean | null;
  mathDifference: number | null;
  missingFields: string[];
  warnings: string[];
}

export interface ReceiptData {
  merchant?: string | null;
  transactionDate?: string | null;
  date?: string | null;
  subtotal?: number | null;
  taxAmount?: number | null;
  totalAmount?: number | null;
  total?: number | null;
  currency?: string | null;
  category?: string | null;
  items?: ReceiptLineItem[];
  validation?: ReceiptValidationInfo;
}

export interface ExpenseItem {
  id: string;
  groupId: string;
  description: string;
  amount: number;
  currency: CurrencyCode;
  category: string;
  date: string;
  notes?: string;
  receiptUrl?: string;
  receiptData?: ReceiptData;
  paidBy: ExpensePayerDetail[];
  splitType: SplitType;
  splits: ExpenseSplitDetail[];
  createdBy: string;
  createdByName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SettlementItem {
  id: string;
  groupId: string;
  payerId: string;
  payerName: string;
  payerAvatar: string;
  receiverId: string;
  receiverName: string;
  receiverAvatar: string;
  amount: number;
  currency: CurrencyCode;
  date: string;
  notes?: string;
  createdAt: string;
}

export interface MemberBalance {
  userId: string;
  name: string;
  avatarUrl: string;
  paid: number;
  share: number;
  net: number;
}

export interface DebtTransaction {
  fromUserId: string;
  fromName: string;
  fromAvatar: string;
  toUserId: string;
  toName: string;
  toAvatar: string;
  amount: number;
}

export interface GroupCalculationData {
  group: GroupDetail;
  totalSpending: number;
  balances: MemberBalance[];
  myNet: number;
  myDebtsOwed: DebtTransaction[];
  myDebtsDueToMe: DebtTransaction[];
  directDebts: DebtTransaction[];
  debtSimplification: {
    unsimplified: DebtTransaction[];
    simplified: DebtTransaction[];
    unsimplifiedCount: number;
    simplifiedCount: number;
    transactionsSaved: number;
  };
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: 'EXPENSE_ADDED' | 'EXPENSE_EDITED' | 'SETTLEMENT_RECORDED' | 'GROUP_INVITE' | 'PAYMENT_REMINDER' | 'SETTLEMENT_CLAIM';
  title: string;
  message: string;
  groupId?: string;
  relatedId?: string;
  read: boolean;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  groupId?: string;
  userId: string;
  userName: string;
  userAvatar: string;
  action: 'CREATED_EXPENSE' | 'UPDATED_EXPENSE' | 'DELETED_EXPENSE' | 'RECORDED_SETTLEMENT' | 'JOINED_GROUP' | 'SENT_REMINDER';
  description: string;
  amount?: number;
  currency?: CurrencyCode;
  createdAt: string;
}

export interface AnalyticsData {
  totalSpending: number;
  expenseCount: number;
  averageExpense: number;
  currency: CurrencyCode;
  categoryData: Array<{ category: string; amount: number; percentage: number }>;
  memberData: Array<{ userId: string; name: string; avatarUrl: string; paid: number; percentage: number }>;
  monthlyData: Array<{ monthKey: string; monthLabel: string; amount: number }>;
  mostExpensiveCategory: { category: string; amount: number; percentage: number } | null;
  highestSpender: { userId: string; name: string; paid: number; percentage: number } | null;
  insights: string[];
}

export interface ChatMessageItem {
  id: string;
  groupId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  message: string;
  createdAt: string;
}

export interface SettlementClaim {
  id: string;
  payerId: string;
  payerName: string;
  payerAvatar: string;
  receiverId: string;
  receiverName: string;
  totalAmount: number;
  paymentMethod: 'UPI' | 'QR' | 'CASH';
  groupDebts: Array<{
    groupId: string;
    groupName: string;
    amount: number;
    currency: CurrencyCode;
    direction?: 'PAYER_OWES_RECEIVER' | 'RECEIVER_OWES_PAYER';
  }>;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Admin Panel Types ────────────────────────────────────────────────────────

export interface UserLoginRecord {
  id: string;
  userId: string;
  userName: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

export interface AdminNotice {
  id: string;
  title: string;
  message: string;
  priority: 'normal' | 'urgent' | 'info';
  createdBy?: string;
  createdByName?: string;
  createdAt: string;
  isActive: boolean;
  acknowledgedCount?: number;
  totalUsersCount?: number;
}

export interface AdminDashboardStats {
  totalUsers: number;
  newUsersToday: number;
  newUsersThisWeek: number;
  totalGroups: number;
  totalExpenses: number;
  totalSettlements: number;
  activeNoticesCount: number;
  performance: {
    uptimeSeconds: number;
    uptimeFormatted: string;
    memoryUsageMb: number;
    databaseLatencyMs: number;
    status: 'healthy' | 'degraded';
    nodeVersion: string;
    platform: string;
    timestamp: string;
  };
}

export interface AdminUserListItem extends User {
  groupCount: number;
  expenseCount: number;
  settlementCount: number;
  totalLogins: number;
  lastLoginAt?: string;
}

export interface AdminUserDetailResponse {
  user: User;
  stats: {
    groupCount: number;
    expenseCount: number;
    settlementCount: number;
    totalLogins: number;
  };
  groups: Array<{
    id: string;
    name: string;
    category: GroupCategory;
    role: 'admin' | 'member';
    joinedAt: string;
  }>;
  recentLogins: UserLoginRecord[];
  recentActivities: ActivityItem[];
}

