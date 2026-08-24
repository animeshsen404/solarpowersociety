import { pgTable, serial, text, timestamp, numeric, integer } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Users Table
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  memberId: text('member_id').notNull().unique(), // SPS-XXXXX
  fullName: text('full_name').notNull(),
  email: text('email').notNull().unique(),
  phone: text('phone').notNull().default(''),
  avatarUrl: text('avatar_url'),
  sponsorId: text('sponsor_id').default('SPS-SYSTEM'),
  rank: text('rank').notNull().default('Green Solar Member'),
  role: text('role').notNull().default('user'), // user, admin
  isActive: integer('is_active').notNull().default(1),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Client Banking Details Table
export const bankingDetails = pgTable('banking_details', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  accountHolderName: text('account_holder_name').notNull().default(''),
  bankName: text('bank_name').notNull().default(''),
  accountNumber: text('account_number').notNull().default(''),
  ifscCode: text('ifsc_code').notNull().default(''),
  accountType: text('account_type').notNull().default('Savings'),
  branchName: text('branch_name').default(''),
  upiId: text('upi_id').default(''),
  usdtBep20Address: text('usdt_bep20_address').default(''),
  panNumber: text('pan_number').default(''),
  isVerified: integer('is_verified').notNull().default(1),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Financial Accounts & Balances Table
export const accounts = pgTable('accounts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  mainBalanceInr: numeric('main_balance_inr', { precision: 12, scale: 2 }).notNull().default('50.00'),
  roiBalanceInr: numeric('roi_balance_inr', { precision: 12, scale: 2 }).notNull().default('0.00'),
  referralBalanceInr: numeric('referral_balance_inr', { precision: 12, scale: 2 }).notNull().default('0.00'),
  lockedFdBalanceInr: numeric('locked_fd_balance_inr', { precision: 12, scale: 2 }).notNull().default('0.00'),
  totalDepositedInr: numeric('total_deposited_inr', { precision: 12, scale: 2 }).notNull().default('0.00'),
  totalWithdrawnInr: numeric('total_withdrawn_inr', { precision: 12, scale: 2 }).notNull().default('0.00'),
  totalEarnedInr: numeric('total_earned_inr', { precision: 12, scale: 2 }).notNull().default('0.00'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Transactions Table
export const transactions = pgTable('transactions', {
  id: serial('id').primaryKey(),
  txId: text('tx_id').notNull().unique(), // e.g. tx-101
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  type: text('type').notNull(), // DEPOSIT, WITHDRAWAL, P2P_SENT, P2P_RECEIVED, DAILY_ROI, SIGNUP_BONUS, etc.
  category: text('category').notNull().default('GENERAL'), // DEPOSIT, WITHDRAWAL, TRANSFER, INCOME, INVESTMENT
  amountInr: numeric('amount_inr', { precision: 12, scale: 2 }).notNull(),
  amountUsdt: numeric('amount_usdt', { precision: 12, scale: 2 }).notNull(),
  status: text('status').notNull().default('Completed'), // Completed, Pending, Rejected, Failed
  description: text('description').notNull(),
  method: text('method').default('UPI'), // UPI, Bank Transfer, USDT (BEP-20)
  txHash: text('tx_hash'), // UTR / TX hash
  senderName: text('sender_name'),
  senderUpi: text('sender_upi'),
  proofNote: text('proof_note'),
  adminRemark: text('admin_remark'),
  approvedAt: timestamp('approved_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Admin Payment Gateway Settings
export const adminPaymentSettings = pgTable('admin_payment_settings', {
  id: serial('id').primaryKey(),
  upiId: text('upi_id').notNull().default('solarpowersociety@icici'),
  upiHolderName: text('upi_holder_name').notNull().default('SolarPower Society Pvt Ltd'),
  upiQrUrl: text('upi_qr_url').default(''),
  bankName: text('bank_name').notNull().default('ICICI Bank (Clean Energy Division)'),
  accountHolderName: text('account_holder_name').notNull().default('SolarPower Society Escrow Trust'),
  accountNumber: text('account_number').notNull().default('490201009841'),
  ifscCode: text('ifsc_code').notNull().default('ICIC0004902'),
  branchName: text('branch_name').notNull().default('Connaught Place, New Delhi'),
  accountType: text('account_type').notNull().default('Current Account'),
  usdtBep20Address: text('usdt_bep20_address').notNull().default('0x71C2836248bF2d5f3099951f28bAa41235F8E24D'),
  usdtTrc20Address: text('usdt_trc20_address').default('TXu58yJk8Bf2d5f3099951f28bAa41235F'),
  minDepositInr: numeric('min_deposit_inr', { precision: 12, scale: 2 }).notNull().default('200.00'),
  minDepositUsdt: numeric('min_deposit_usdt', { precision: 12, scale: 2 }).notNull().default('2.00'),
  depositNotice: text('deposit_notice').default('Please submit the 12-digit UTR / Reference ID after payment for instant admin authentication.'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  banking: one(bankingDetails, {
    fields: [users.id],
    references: [bankingDetails.userId],
  }),
  account: one(accounts, {
    fields: [users.id],
    references: [accounts.userId],
  }),
  transactions: many(transactions),
}));

export const bankingDetailsRelations = relations(bankingDetails, ({ one }) => ({
  user: one(users, {
    fields: [bankingDetails.userId],
    references: [users.id],
  }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  user: one(users, {
    fields: [transactions.userId],
    references: [users.id],
  }),
}));
