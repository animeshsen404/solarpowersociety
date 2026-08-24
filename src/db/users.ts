import { db } from './index.ts';
import { users, bankingDetails, accounts, transactions, adminPaymentSettings } from './schema.ts';
import { eq, desc, and } from 'drizzle-orm';

export interface SyncUserData {
  uid: string;
  email: string;
  fullName?: string;
  phone?: string;
  avatarUrl?: string;
  sponsorId?: string;
}

export async function getOrCreateUser(data: SyncUserData) {
  const existingUsers = await db.select().from(users).where(eq(users.uid, data.uid));

  if (existingUsers.length > 0) {
    const existing = existingUsers[0];
    // Fetch related banking and accounts
    const [banking] = await db.select().from(bankingDetails).where(eq(bankingDetails.userId, existing.id));
    const [acc] = await db.select().from(accounts).where(eq(accounts.userId, existing.id));
    const txList = await db.select().from(transactions).where(eq(transactions.userId, existing.id)).orderBy(desc(transactions.createdAt));

    return {
      user: existing,
      banking: banking || null,
      account: acc || null,
      transactions: txList,
      isNew: false,
    };
  }

  // Generate unique member ID: SPS-XXXXX
  const randomDigits = Math.floor(10000 + Math.random() * 90000);
  const memberId = `SPS-${randomDigits}`;

  // Insert user (make first user or specific admin emails an admin role)
  const isFirstUser = (await db.select().from(users)).length === 0;
  const role = isFirstUser || data.email.includes('admin') || data.email === 'sharspireanimesh@gmail.com' ? 'admin' : 'user';

  const [newUser] = await db.insert(users).values({
    uid: data.uid,
    memberId: memberId,
    fullName: data.fullName || data.email.split('@')[0] || 'Solar Member',
    email: data.email,
    phone: data.phone || '',
    avatarUrl: data.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.uid}`,
    sponsorId: data.sponsorId || 'SPS-SYSTEM',
    rank: 'Green Solar Member',
    role: role,
  }).returning();

  // Create initial banking details
  const [newBanking] = await db.insert(bankingDetails).values({
    userId: newUser.id,
    accountHolderName: newUser.fullName,
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    accountType: 'Savings',
    branchName: '',
    upiId: '',
    usdtBep20Address: '',
    panNumber: '',
    isVerified: 0,
  }).returning();

  // Create initial account with ₹50 sign-up bonus
  const [newAccount] = await db.insert(accounts).values({
    userId: newUser.id,
    mainBalanceInr: '50.00',
    roiBalanceInr: '0.00',
    referralBalanceInr: '0.00',
    lockedFdBalanceInr: '0.00',
    totalDepositedInr: '0.00',
    totalWithdrawnInr: '0.00',
    totalEarnedInr: '50.00',
  }).returning();

  // Initial welcome signup bonus transaction
  const [initialTx] = await db.insert(transactions).values({
    txId: `tx-bon-${Date.now()}`,
    userId: newUser.id,
    type: 'SIGNUP_BONUS',
    category: 'INCOME',
    amountInr: '50.00',
    amountUsdt: '0.56',
    status: 'Completed',
    description: 'Welcome Sign-up Bonus Credited on Registration (₹50)',
    method: 'Reward',
  }).returning();

  return {
    user: newUser,
    banking: newBanking,
    account: newAccount,
    transactions: [initialTx],
    isNew: true,
  };
}

export async function updateBankingDetails(userId: number, details: {
  accountHolderName: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  accountType: string;
  branchName?: string;
  upiId?: string;
  usdtBep20Address?: string;
  panNumber?: string;
}) {
  const [updated] = await db.insert(bankingDetails)
    .values({
      userId,
      ...details,
      isVerified: 1,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: bankingDetails.userId,
      set: {
        ...details,
        isVerified: 1,
        updatedAt: new Date(),
      },
    })
    .returning();

  return updated;
}

// -------------------------------------------------------------
// ADMIN PAYMENT GATEWAYS SETTINGS
// -------------------------------------------------------------
export async function getAdminPaymentSettings() {
  let settings = await db.select().from(adminPaymentSettings).limit(1);
  if (settings.length === 0) {
    const [initial] = await db.insert(adminPaymentSettings).values({
      upiId: 'solarpowersociety@icici',
      upiHolderName: 'SolarPower Society Clean Energy Escrow',
      bankName: 'ICICI Bank (Clean Energy Division)',
      accountHolderName: 'SolarPower Society Escrow Trust',
      accountNumber: '490201009841',
      ifscCode: 'ICIC0004902',
      branchName: 'Connaught Place, New Delhi',
      accountType: 'Current Account',
      usdtBep20Address: '0x71C2836248bF2d5f3099951f28bAa41235F8E24D',
      usdtTrc20Address: 'TXu58yJk8Bf2d5f3099951f28bAa41235F',
      minDepositInr: '200.00',
      minDepositUsdt: '2.00',
      depositNotice: 'Please transfer amount to the official company bank/UPI/USDT details above and provide your 12-digit UTR/TX Hash for authentication.',
    }).returning();
    return initial;
  }
  return settings[0];
}

export async function updateAdminPaymentSettings(newSettings: Partial<typeof adminPaymentSettings.$inferInsert>) {
  const existing = await getAdminPaymentSettings();
  const [updated] = await db.update(adminPaymentSettings)
    .set({
      ...newSettings,
      updatedAt: new Date(),
    })
    .where(eq(adminPaymentSettings.id, existing.id))
    .returning();
  return updated;
}

// -------------------------------------------------------------
// DEPOSIT REQUESTS & ADMIN AUTHENTICATION
// -------------------------------------------------------------
export async function submitDepositRequest(data: {
  userId: number;
  amountInr: number;
  amountUsdt: number;
  method: string;
  utrNumber: string;
  senderName?: string;
  senderUpi?: string;
  proofNote?: string;
}) {
  const txId = `DEP-${Math.floor(100000 + Math.random() * 900000)}`;

  const [newTx] = await db.insert(transactions).values({
    txId,
    userId: data.userId,
    type: 'DEPOSIT',
    category: 'DEPOSIT',
    amountInr: data.amountInr.toFixed(2),
    amountUsdt: data.amountUsdt.toFixed(2),
    status: 'Pending', // Pending admin verification
    description: `Deposit via ${data.method} (Ref/UTR: ${data.utrNumber}) - Pending Admin Verification`,
    method: data.method,
    txHash: data.utrNumber,
    senderName: data.senderName || '',
    senderUpi: data.senderUpi || '',
    proofNote: data.proofNote || '',
  }).returning();

  return newTx;
}

export async function getAllDepositsForAdmin() {
  const allTxs = await db
    .select({
      tx: transactions,
      user: users,
    })
    .from(transactions)
    .innerJoin(users, eq(transactions.userId, users.id))
    .where(eq(transactions.type, 'DEPOSIT'))
    .orderBy(desc(transactions.createdAt));

  return allTxs.map(item => ({
    ...item.tx,
    userMemberId: item.user.memberId,
    userName: item.user.fullName,
    userEmail: item.user.email,
    userPhone: item.user.phone,
  }));
}

export async function authenticateDeposit(txId: string, action: 'APPROVE' | 'REJECT', adminRemark: string) {
  const txList = await db.select().from(transactions).where(eq(transactions.txId, txId));
  if (txList.length === 0) {
    throw new Error('Deposit transaction not found.');
  }

  const tx = txList[0];
  if (tx.status !== 'Pending') {
    throw new Error(`Deposit already processed with status: ${tx.status}`);
  }

  if (action === 'APPROVE') {
    // 1. Mark transaction Completed
    const [updatedTx] = await db.update(transactions)
      .set({
        status: 'Completed',
        description: `Deposit of ₹${tx.amountInr} via ${tx.method} Authenticated & Approved by Admin`,
        adminRemark: adminRemark || 'Payment verified in bank statement / blockchain ledger.',
        approvedAt: new Date(),
      })
      .where(eq(transactions.id, tx.id))
      .returning();

    // 2. Fetch user's current account balances
    const accList = await db.select().from(accounts).where(eq(accounts.userId, tx.userId));
    if (accList.length > 0) {
      const acc = accList[0];
      const currentMain = parseFloat(acc.mainBalanceInr || '0');
      const currentDeposited = parseFloat(acc.totalDepositedInr || '0');
      const added = parseFloat(tx.amountInr);

      await db.update(accounts)
        .set({
          mainBalanceInr: (currentMain + added).toFixed(2),
          totalDepositedInr: (currentDeposited + added).toFixed(2),
          updatedAt: new Date(),
        })
        .where(eq(accounts.id, acc.id));
    }

    return { tx: updatedTx, status: 'Completed' };
  } else {
    // Action is REJECT
    const [updatedTx] = await db.update(transactions)
      .set({
        status: 'Rejected',
        description: `Deposit Rejected: ${adminRemark || 'Payment could not be verified in bank statement'}`,
        adminRemark: adminRemark || 'Payment reference not found in company account.',
      })
      .where(eq(transactions.id, tx.id))
      .returning();

    return { tx: updatedTx, status: 'Rejected' };
  }
}

// -------------------------------------------------------------
// CLIENT DATABASE MANAGEMENT (ADMIN)
// -------------------------------------------------------------

export async function getAllClientsForAdmin() {
  const allUsers = await db.select().from(users).orderBy(desc(users.createdAt));
  const allBanking = await db.select().from(bankingDetails);
  const allAccounts = await db.select().from(accounts);
  const allTxs = await db.select().from(transactions);

  const bankingMap = new Map(allBanking.map(b => [b.userId, b]));
  const accountMap = new Map(allAccounts.map(a => [a.userId, a]));

  const txCountMap = new Map<number, { count: number; totalDeposit: number; totalWithdraw: number }>();
  allTxs.forEach(tx => {
    const current = txCountMap.get(tx.userId) || { count: 0, totalDeposit: 0, totalWithdraw: 0 };
    current.count += 1;
    if (tx.type === 'DEPOSIT' && tx.status === 'Completed') {
      current.totalDeposit += parseFloat(tx.amountInr || '0');
    }
    if (tx.type === 'WITHDRAWAL' && tx.status === 'Completed') {
      current.totalWithdraw += parseFloat(tx.amountInr || '0');
    }
    txCountMap.set(tx.userId, current);
  });

  return allUsers.map(u => ({
    user: u,
    banking: bankingMap.get(u.id) || null,
    account: accountMap.get(u.id) || null,
    stats: txCountMap.get(u.id) || { count: 0, totalDeposit: 0, totalWithdraw: 0 },
  }));
}

export async function updateClientByAdmin(userId: number, updateData: {
  fullName?: string;
  phone?: string;
  email?: string;
  role?: string;
  rank?: string;
  isActive?: number;
  sponsorId?: string;
  adjustBalanceInr?: number;
  adjustType?: 'CREDIT' | 'DEBIT';
  adjustWallet?: 'main' | 'roi' | 'referral';
  reason?: string;
}) {
  const existing = await db.select().from(users).where(eq(users.id, userId));
  if (existing.length === 0) {
    throw new Error('Client record not found in PostgreSQL.');
  }

  // 1. Update user fields
  const [updatedUser] = await db.update(users)
    .set({
      fullName: updateData.fullName !== undefined ? updateData.fullName : undefined,
      phone: updateData.phone !== undefined ? updateData.phone : undefined,
      email: updateData.email !== undefined ? updateData.email : undefined,
      role: updateData.role !== undefined ? updateData.role : undefined,
      rank: updateData.rank !== undefined ? updateData.rank : undefined,
      isActive: updateData.isActive !== undefined ? updateData.isActive : undefined,
      sponsorId: updateData.sponsorId !== undefined ? updateData.sponsorId : undefined,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId))
    .returning();

  // 2. Adjust Balance if specified
  if (updateData.adjustBalanceInr && updateData.adjustBalanceInr > 0 && updateData.adjustType) {
    const accList = await db.select().from(accounts).where(eq(accounts.userId, userId));
    if (accList.length > 0) {
      const acc = accList[0];
      const targetWallet = updateData.adjustWallet || 'main';
      const change = updateData.adjustType === 'CREDIT' ? updateData.adjustBalanceInr : -updateData.adjustBalanceInr;

      let newMain = parseFloat(acc.mainBalanceInr || '0');
      let newRoi = parseFloat(acc.roiBalanceInr || '0');
      let newRef = parseFloat(acc.referralBalanceInr || '0');
      let newTotalEarned = parseFloat(acc.totalEarnedInr || '0');

      if (targetWallet === 'main') {
        newMain = Math.max(0, newMain + change);
      } else if (targetWallet === 'roi') {
        newRoi = Math.max(0, newRoi + change);
        if (change > 0) newTotalEarned += change;
      } else if (targetWallet === 'referral') {
        newRef = Math.max(0, newRef + change);
        if (change > 0) newTotalEarned += change;
      }

      await db.update(accounts)
        .set({
          mainBalanceInr: newMain.toFixed(2),
          roiBalanceInr: newRoi.toFixed(2),
          referralBalanceInr: newRef.toFixed(2),
          totalEarnedInr: newTotalEarned.toFixed(2),
          updatedAt: new Date(),
        })
        .where(eq(accounts.id, acc.id));

      // Record administrative transaction
      await db.insert(transactions).values({
        txId: `ADM-${Date.now()}`,
        userId: userId,
        type: updateData.adjustType === 'CREDIT' ? 'ADMIN_CREDIT' : 'ADMIN_DEBIT',
        category: 'ADJUSTMENT',
        amountInr: updateData.adjustBalanceInr.toFixed(2),
        amountUsdt: (updateData.adjustBalanceInr / 90).toFixed(2),
        status: 'Completed',
        description: `Admin ${updateData.adjustType}: ₹${updateData.adjustBalanceInr} to ${targetWallet.toUpperCase()} wallet. Reason: ${updateData.reason || 'Manual ledger adjustment'}`,
        method: 'Admin Manual Desk',
        adminRemark: updateData.reason || 'Manual modification by SuperAdmin',
      });
    }
  }

  // 3. Return fresh data
  const [banking] = await db.select().from(bankingDetails).where(eq(bankingDetails.userId, userId));
  const [account] = await db.select().from(accounts).where(eq(accounts.userId, userId));

  return {
    user: updatedUser,
    banking: banking || null,
    account: account || null,
  };
}

export async function createClientByAdmin(data: {
  fullName: string;
  email: string;
  phone?: string;
  sponsorId?: string;
  rank?: string;
  role?: string;
  initialBalanceInr?: number;
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  accountHolderName?: string;
  upiId?: string;
  usdtBep20Address?: string;
  panNumber?: string;
}) {
  const randomDigits = Math.floor(10000 + Math.random() * 90000);
  const memberId = `SPS-${randomDigits}`;
  const customUid = `manual-client-${Date.now()}`;

  const [newUser] = await db.insert(users).values({
    uid: customUid,
    memberId,
    fullName: data.fullName,
    email: data.email,
    phone: data.phone || '',
    avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${memberId}`,
    sponsorId: data.sponsorId || 'SPS-SYSTEM',
    rank: data.rank || 'Green Solar Member',
    role: data.role || 'user',
    isActive: 1,
  }).returning();

  const [newBanking] = await db.insert(bankingDetails).values({
    userId: newUser.id,
    accountHolderName: data.accountHolderName || data.fullName,
    bankName: data.bankName || '',
    accountNumber: data.accountNumber || '',
    ifscCode: data.ifscCode ? data.ifscCode.toUpperCase() : '',
    accountType: 'Savings',
    upiId: data.upiId || '',
    usdtBep20Address: data.usdtBep20Address || '',
    panNumber: data.panNumber ? data.panNumber.toUpperCase() : '',
    isVerified: data.accountNumber ? 1 : 0,
  }).returning();

  const initialBal = data.initialBalanceInr || 50;
  const [newAcc] = await db.insert(accounts).values({
    userId: newUser.id,
    mainBalanceInr: initialBal.toFixed(2),
    roiBalanceInr: '0.00',
    referralBalanceInr: '0.00',
    lockedFdBalanceInr: '0.00',
    totalDepositedInr: initialBal > 50 ? (initialBal - 50).toFixed(2) : '0.00',
    totalWithdrawnInr: '0.00',
    totalEarnedInr: initialBal.toFixed(2),
  }).returning();

  await db.insert(transactions).values({
    txId: `tx-init-${Date.now()}`,
    userId: newUser.id,
    type: 'SIGNUP_BONUS',
    category: 'INCOME',
    amountInr: initialBal.toFixed(2),
    amountUsdt: (initialBal / 90).toFixed(2),
    status: 'Completed',
    description: 'Initial Account Activation & Welcome Credit',
    method: 'Admin Manual Desk',
  });

  return {
    user: newUser,
    banking: newBanking,
    account: newAcc,
  };
}
