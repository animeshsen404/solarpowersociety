import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { requireAuth, AuthRequest } from "./src/middleware/auth.ts";
import {
  getOrCreateUser,
  updateBankingDetails,
  getAdminPaymentSettings,
  updateAdminPaymentSettings,
  submitDepositRequest,
  getAllDepositsForAdmin,
  authenticateDeposit,
  getAllClientsForAdmin,
  updateClientByAdmin,
  createClientByAdmin,
} from "./src/db/users.ts";
import { db } from "./src/db/index.ts";
import { users, bankingDetails, accounts, transactions } from "./src/db/schema.ts";
import { eq, desc } from "drizzle-orm";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // -------------------------------------------------------------
  // PUBLIC / USER: GET ADMIN PAYMENT GATEWAY DETAILS
  // -------------------------------------------------------------
  app.get("/api/payment/gateways", async (req, res) => {
    try {
      const settings = await getAdminPaymentSettings();
      res.json({
        success: true,
        gateways: settings,
      });
    } catch (error: any) {
      console.error("Error fetching payment gateways:", error);
      res.status(500).json({ error: "Failed to load payment gateways" });
    }
  });

  // -------------------------------------------------------------
  // AUTH & USER DATABASE ENDPOINTS
  // -------------------------------------------------------------

  // 1. Sync / Login / Register User
  app.post("/api/auth/sync", requireAuth, async (req: AuthRequest, res) => {
    try {
      const decoded = req.user!;
      const { fullName, phone, sponsorId } = req.body;

      const profile = await getOrCreateUser({
        uid: decoded.uid,
        email: decoded.email || `${decoded.uid}@solarpowersociety.com`,
        fullName: fullName || decoded.name || decoded.email?.split('@')[0] || 'Solar Member',
        phone: phone || '',
        avatarUrl: decoded.picture,
        sponsorId: sponsorId || 'SPS-SYSTEM',
      });

      res.json({
        success: true,
        data: profile,
      });
    } catch (error: any) {
      console.error("Error syncing user profile:", error);
      res.status(500).json({ error: "Failed to authenticate with database", details: error.message });
    }
  });

  // 2. Get Current Authenticated User Profile & Banking Info
  app.get("/api/user/profile", requireAuth, async (req: AuthRequest, res) => {
    try {
      const decoded = req.user!;
      const userList = await db.select().from(users).where(eq(users.uid, decoded.uid));

      if (userList.length === 0) {
        return res.status(404).json({ error: "User not registered in database" });
      }

      const currentUser = userList[0];
      const [banking] = await db.select().from(bankingDetails).where(eq(bankingDetails.userId, currentUser.id));
      const [acc] = await db.select().from(accounts).where(eq(accounts.userId, currentUser.id));
      const txs = await db.select().from(transactions).where(eq(transactions.userId, currentUser.id)).orderBy(desc(transactions.createdAt));

      res.json({
        success: true,
        user: currentUser,
        banking: banking || null,
        account: acc || null,
        transactions: txs,
      });
    } catch (error: any) {
      console.error("Error fetching user profile:", error);
      res.status(500).json({ error: "Failed to load user profile", details: error.message });
    }
  });

  // 3. Save / Update Client Banking Details
  app.post("/api/user/banking", requireAuth, async (req: AuthRequest, res) => {
    try {
      const decoded = req.user!;
      const userList = await db.select().from(users).where(eq(users.uid, decoded.uid));

      if (userList.length === 0) {
        return res.status(404).json({ error: "User profile not found in database" });
      }

      const currentUser = userList[0];
      const {
        accountHolderName,
        bankName,
        accountNumber,
        ifscCode,
        accountType,
        branchName,
        upiId,
        usdtBep20Address,
        panNumber,
      } = req.body;

      if (!accountHolderName || !accountNumber || !ifscCode || !bankName) {
        return res.status(400).json({
          error: "Account holder name, bank name, account number, and IFSC code are required.",
        });
      }

      const savedBanking = await updateBankingDetails(currentUser.id, {
        accountHolderName,
        bankName,
        accountNumber,
        ifscCode: ifscCode.toUpperCase(),
        accountType: accountType || 'Savings',
        branchName: branchName || '',
        upiId: upiId || '',
        usdtBep20Address: usdtBep20Address || '',
        panNumber: panNumber ? panNumber.toUpperCase() : '',
      });

      res.json({
        success: true,
        message: "Banking details verified and saved to database successfully.",
        banking: savedBanking,
      });
    } catch (error: any) {
      console.error("Error saving banking details:", error);
      res.status(500).json({ error: "Failed to save banking details to database", details: error.message });
    }
  });

  // 4. Client Submits Deposit Request with UTR Proof
  app.post("/api/deposit/submit", async (req, res) => {
    try {
      const {
        amountInr,
        amountUsdt,
        method,
        utrNumber,
        senderName,
        senderUpi,
        proofNote,
        userEmail,
        userId: customUserId,
      } = req.body;

      if (!amountInr || amountInr <= 0 || !utrNumber) {
        return res.status(400).json({ error: "Amount and Transaction Reference / UTR are required." });
      }

      // Find user by ID or by email or fallback to first registered user
      let targetUserId = customUserId;
      if (!targetUserId && userEmail) {
        const found = await db.select().from(users).where(eq(users.email, userEmail));
        if (found.length > 0) targetUserId = found[0].id;
      }
      if (!targetUserId) {
        const allUsers = await db.select().from(users).limit(1);
        if (allUsers.length > 0) {
          targetUserId = allUsers[0].id;
        } else {
          // create a default member
          const profile = await getOrCreateUser({
            uid: 'client-guest-uid',
            email: userEmail || 'investor@solarpowersociety.com',
            fullName: senderName || 'Solar Investor',
          });
          targetUserId = profile.user.id;
        }
      }

      const newTx = await submitDepositRequest({
        userId: targetUserId,
        amountInr: parseFloat(amountInr),
        amountUsdt: parseFloat(amountUsdt || (amountInr / 90).toFixed(2)),
        method: method || 'UPI',
        utrNumber: utrNumber.trim(),
        senderName,
        senderUpi,
        proofNote,
      });

      res.json({
        success: true,
        message: "Deposit request submitted successfully! Pending Admin verification.",
        transaction: newTx,
      });
    } catch (error: any) {
      console.error("Error submitting deposit:", error);
      res.status(500).json({ error: "Failed to submit deposit request", details: error.message });
    }
  });

  // -------------------------------------------------------------
  // ADMIN PANEL ENDPOINTS
  // -------------------------------------------------------------

  // 1. Get All Deposits for Admin Review
  app.get("/api/admin/deposits", async (req, res) => {
    try {
      const deposits = await getAllDepositsForAdmin();
      res.json({
        success: true,
        deposits,
      });
    } catch (error: any) {
      console.error("Error fetching deposits for admin:", error);
      res.status(500).json({ error: "Failed to fetch deposit requests" });
    }
  });

  // 2. Authenticate / Verify Deposit (Approve / Reject)
  app.post("/api/admin/deposits/verify", async (req, res) => {
    try {
      const { txId, action, adminRemark } = req.body;

      if (!txId || !action || (action !== 'APPROVE' && action !== 'REJECT')) {
        return res.status(400).json({ error: "txId and valid action (APPROVE/REJECT) are required." });
      }

      const result = await authenticateDeposit(txId, action, adminRemark || '');

      res.json({
        success: true,
        message: action === 'APPROVE'
          ? "Deposit authenticated! User balance has been credited in PostgreSQL."
          : "Deposit rejected.",
        data: result,
      });
    } catch (error: any) {
      console.error("Error verifying deposit:", error);
      res.status(500).json({ error: error.message || "Failed to authenticate deposit" });
    }
  });

  // 3. Update Admin Payment Gateway Settings (UPI ID, Bank, USDT Address, etc.)
  app.post("/api/admin/payment-settings", async (req, res) => {
    try {
      const {
        upiId,
        upiHolderName,
        upiQrUrl,
        bankName,
        accountHolderName,
        accountNumber,
        ifscCode,
        branchName,
        accountType,
        usdtBep20Address,
        usdtTrc20Address,
        minDepositInr,
        minDepositUsdt,
        depositNotice,
      } = req.body;

      const updated = await updateAdminPaymentSettings({
        upiId,
        upiHolderName,
        upiQrUrl,
        bankName,
        accountHolderName,
        accountNumber,
        ifscCode: ifscCode ? ifscCode.toUpperCase() : undefined,
        branchName,
        accountType,
        usdtBep20Address,
        usdtTrc20Address,
        minDepositInr: minDepositInr ? String(minDepositInr) : undefined,
        minDepositUsdt: minDepositUsdt ? String(minDepositUsdt) : undefined,
        depositNotice,
      });

      res.json({
        success: true,
        message: "Admin payment gateway details updated successfully. Clients will now pay directly to these accounts.",
        gateways: updated,
      });
    } catch (error: any) {
      console.error("Error updating admin payment settings:", error);
      res.status(500).json({ error: "Failed to update payment settings" });
    }
  });

  // 4. Get All Clients Database Records for Admin
  app.get("/api/admin/users", async (req, res) => {
    try {
      const clients = await getAllClientsForAdmin();
      res.json({
        success: true,
        count: clients.length,
        clients,
      });
    } catch (error: any) {
      console.error("Error fetching client database:", error);
      res.status(500).json({ error: "Failed to retrieve client records from PostgreSQL", details: error.message });
    }
  });

  // 5. Update Client Details / Adjust Balances (Admin)
  app.post("/api/admin/users/update", async (req, res) => {
    try {
      const {
        userId,
        fullName,
        phone,
        email,
        role,
        rank,
        isActive,
        sponsorId,
        adjustBalanceInr,
        adjustType,
        adjustWallet,
        reason,
      } = req.body;

      if (!userId) {
        return res.status(400).json({ error: "userId is required." });
      }

      const updated = await updateClientByAdmin(Number(userId), {
        fullName,
        phone,
        email,
        role,
        rank,
        isActive: isActive !== undefined ? Number(isActive) : undefined,
        sponsorId,
        adjustBalanceInr: adjustBalanceInr ? parseFloat(adjustBalanceInr) : undefined,
        adjustType,
        adjustWallet,
        reason,
      });

      res.json({
        success: true,
        message: "Client database record updated successfully.",
        client: updated,
      });
    } catch (error: any) {
      console.error("Error updating client:", error);
      res.status(500).json({ error: error.message || "Failed to update client in database" });
    }
  });

  // 6. Manually Register / Add New Client to Database (Admin)
  app.post("/api/admin/users/create", async (req, res) => {
    try {
      const {
        fullName,
        email,
        phone,
        sponsorId,
        rank,
        role,
        initialBalanceInr,
        bankName,
        accountNumber,
        ifscCode,
        accountHolderName,
        upiId,
        usdtBep20Address,
        panNumber,
      } = req.body;

      if (!fullName || !email) {
        return res.status(400).json({ error: "Full Name and Email are required to register a client." });
      }

      const newClient = await createClientByAdmin({
        fullName,
        email,
        phone,
        sponsorId,
        rank,
        role,
        initialBalanceInr: initialBalanceInr ? parseFloat(initialBalanceInr) : 50,
        bankName,
        accountNumber,
        ifscCode,
        accountHolderName,
        upiId,
        usdtBep20Address,
        panNumber,
      });

      res.json({
        success: true,
        message: `Client ${fullName} (${newClient.user.memberId}) registered in PostgreSQL successfully.`,
        client: newClient,
      });
    } catch (error: any) {
      console.error("Error creating client in database:", error);
      res.status(500).json({ error: error.message || "Failed to create client record" });
    }
  });

  // 7. Export Client Database as CSV (Admin)
  app.get("/api/admin/users/export", async (req, res) => {
    try {
      const clients = await getAllClientsForAdmin();
      
      // Header row
      const headers = [
        "Member ID",
        "Full Name",
        "Email",
        "Phone",
        "Sponsor ID",
        "Rank",
        "Role",
        "Status",
        "Main Balance (INR)",
        "ROI Balance (INR)",
        "Referral Balance (INR)",
        "Locked FD (INR)",
        "Total Deposited (INR)",
        "Total Withdrawn (INR)",
        "Total Earned (INR)",
        "Bank Name",
        "Account Number",
        "IFSC Code",
        "UPI ID",
        "USDT (BEP-20)",
        "PAN Number",
        "KYC Verified",
        "Created At",
      ];

      const rows = clients.map((c) => [
        `"${c.user.memberId}"`,
        `"${c.user.fullName}"`,
        `"${c.user.email}"`,
        `"${c.user.phone || ''}"`,
        `"${c.user.sponsorId || ''}"`,
        `"${c.user.rank}"`,
        `"${c.user.role}"`,
        `"${c.user.isActive ? 'Active' : 'Suspended'}"`,
        `"${c.account?.mainBalanceInr || '0.00'}"`,
        `"${c.account?.roiBalanceInr || '0.00'}"`,
        `"${c.account?.referralBalanceInr || '0.00'}"`,
        `"${c.account?.lockedFdBalanceInr || '0.00'}"`,
        `"${c.account?.totalDepositedInr || '0.00'}"`,
        `"${c.account?.totalWithdrawnInr || '0.00'}"`,
        `"${c.account?.totalEarnedInr || '0.00'}"`,
        `"${c.banking?.bankName || ''}"`,
        `"${c.banking?.accountNumber ? `'${c.banking.accountNumber}'` : ''}"`,
        `"${c.banking?.ifscCode || ''}"`,
        `"${c.banking?.upiId || ''}"`,
        `"${c.banking?.usdtBep20Address || ''}"`,
        `"${c.banking?.panNumber || ''}"`,
        `"${c.banking?.isVerified ? 'Yes' : 'No'}"`,
        `"${new Date(c.user.createdAt || '').toISOString()}"`,
      ]);

      const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");

      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename=SolarPower_Clients_Export_${Date.now()}.csv`);
      res.send(csvContent);
    } catch (error: any) {
      console.error("Error exporting clients CSV:", error);
      res.status(500).json({ error: "Failed to export client database CSV" });
    }
  });

  // -------------------------------------------------------------
  // AI ADVISOR ENDPOINT
  // -------------------------------------------------------------
  app.post("/api/advisor", async (req, res) => {
    try {
      const { message } = req.body;

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.json({
          reply: "SolarPower Society AI Assistant is active! You can ask about our 5% Daily ROI, 150/240-day Fixed Deposit plans (300%-600% returns), 12-level referral commissions (5% direct, 1% team), or how to deposit via UPI/USDT (BEP-20) with 0% TDS.",
        });
      }

      const ai = new GoogleGenAI({ apiKey });

      const systemInstruction = `You are the Official SolarPower Society Clean Energy & Investment Advisor (www.solarpowersociety.com).
Your purpose is to assist Indian and global investors with understanding solar clean energy power generation, compounding returns, and investment rules based on the official company brochure:
- Core Mission: Clean Energy for a Brighter Society. Empowering homes, farms, and businesses across India.
- 5% Daily ROI: Offers 5% daily return with compounding benchmarks (25 days ~2x, 50 days ~8x, 100 days ~64x).
- Fixed Deposit Plans (FD 1 to FD 8, ₹1,000 to ₹1,00,000):
  - 150 Days Tenure: 300% total returns (e.g. ₹1,000 gives ₹3,000 at ₹20/day).
  - 240 Days Tenure: 600% total returns (e.g. ₹1,000 gives ₹6,000 at ₹25/day).
- 12-Level Referral Income:
  - Level 1: 5% Direct Sponsor Commission.
  - Levels 2 to 12: 1% each on team deposit volumes.
- 8 Income Streams: Signup Bonus (₹50), Product ROI, Fixed Deposit, Referral (5%), Team (12 Levels), Monthly Royalty, P2P Fund Transfer, Deposit & Withdrawal.
- Terms & Conditions:
  - Min withdrawal: ₹300 / 3 USDT (BEP-20), Max: ₹5 Lakh ($5,000).
  - Withdrawal processing window: 11:00 AM – 2:00 PM IST daily.
  - Zero TDS and Zero Admin charges. 100% payout to bank / crypto.
  - No direct referral condition required for withdrawal.
  - P2P internal transfer with 0% deduction.
Be helpful, professional, polite, and explain math clearly.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          { role: "user", parts: [{ text: `${systemInstruction}\n\nUser Question: ${message}` }] },
        ],
      });

      const reply = response.text || "SolarPower Society offers clean energy investments with 5% daily ROI and 12-level referral bonuses.";
      res.json({ reply });
    } catch (error: any) {
      console.error("AI Advisor error:", error);
      res.status(500).json({
        reply: "SolarPower Society provides sustainable clean energy investments with 5% daily ROI, 150/240-day Fixed Deposits (300%-600%), and 12-level referral commissions. How can I help you choose a plan today?",
      });
    }
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", app: "SolarPower Society", database: "Cloud SQL (PostgreSQL)" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SolarPower Society server running on http://localhost:${PORT}`);
  });
}

startServer();
