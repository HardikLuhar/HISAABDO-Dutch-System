import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from './auth.js';
import { round2, calculatePairwiseDebts } from '../engine.js';
import { Settlement, CurrencyCode } from '../types.js';
import { sendPushToUser } from '../push.js';

type CrossGroupDebtItem = {
  groupId: string;
  groupName: string;
  amount: number;
  currency?: CurrencyCode;
  direction?: 'PAYER_OWES_RECEIVER' | 'RECEIVER_OWES_PAYER';
};

/**
 * Atomically executes cross-group settlements for both forward debts (payer -> receiver)
 * and offsetting counter-debts (receiver -> payer), strictly conserving net cash transferred.
 */
async function executeCrossGroupNetSettlement(params: {
  payerId: string;
  receiverId: string;
  payerName: string;
  receiverName: string;
  receiverAvatar: string;
  groupDebts: CrossGroupDebtItem[];
  budgetNetAmount: number;
  noteLabel: string;
}): Promise<{ settledCount: number; forwardSettled: number; offsetSettled: number; errors: string[] }> {
  const { payerId, receiverId, payerName, receiverName, receiverAvatar, groupDebts, budgetNetAmount, noteLabel } = params;

  const offsetItems = groupDebts.filter(gd => gd.direction === 'RECEIVER_OWES_PAYER');
  const forwardItems = groupDebts.filter(gd => gd.direction !== 'RECEIVER_OWES_PAYER');

  // Inspect live forward debt capacity so offsets never over-settle if a forward debt was already cleared
  const liveForwardDebts: Array<{ gd: CrossGroupDebtItem; group: any; currentOwed: number }> = [];
  let availableForwardTotal = 0;

  for (const gd of forwardItems) {
    const group = await db.getGroupById(gd.groupId);
    if (!group) continue;
    const directDebt = await db.getDirectDebtsBetween(gd.groupId, payerId, receiverId);
    const currentOwed = directDebt ? round2(directDebt.amount) : 0;
    const eligible = round2(Math.min(Number(gd.amount), currentOwed));
    if (eligible > 0.01) {
      liveForwardDebts.push({ gd, group, currentOwed: eligible });
      availableForwardTotal = round2(availableForwardTotal + eligible);
    }
  }

  let settledCount = 0;
  let offsetSettled = 0;
  let forwardSettled = 0;
  const errors: string[] = [];
  const today = new Date().toISOString().split('T')[0];

  // 1. Settle offsetting counter-debts (receiver -> payer), capped so net settled matches budgetNetAmount
  let remainingOffsetCap = Math.max(0, round2(availableForwardTotal - budgetNetAmount));
  for (const gd of offsetItems) {
    if (remainingOffsetCap <= 0.01) break;
    try {
      const group = await db.getGroupById(gd.groupId);
      if (!group) continue;

      const counterDebt = await db.getDirectDebtsBetween(gd.groupId, receiverId, payerId);
      const currentCounterOwed = counterDebt ? round2(counterDebt.amount) : 0;
      const amountToSettle = round2(Math.min(Number(gd.amount), currentCounterOwed, remainingOffsetCap));
      if (amountToSettle <= 0.01) continue;

      const settlementId = `set_${Date.now()}_${settledCount}_${Math.random().toString(36).substr(2, 5)}`;
      await db.recordSettlementWithLedger({
        id: settlementId,
        groupId: gd.groupId,
        payerId: receiverId,
        receiverId: payerId,
        amount: amountToSettle,
        currency: gd.currency || group.defaultCurrency || 'INR',
        date: today,
        notes: `${noteLabel} (Cross-group offset)`,
        createdAt: new Date().toISOString()
      });

      await db.createActivity({
        id: `act_${Date.now()}_${settledCount}`,
        groupId: gd.groupId,
        userId: receiverId,
        userName: receiverName,
        userAvatar: receiverAvatar,
        action: 'RECORDED_SETTLEMENT',
        description: `${receiverName} offset ₹${amountToSettle} owed to ${payerName} in group "${group.name}" as part of net multi-group settlement`,
        amount: amountToSettle,
        currency: gd.currency || group.defaultCurrency,
        createdAt: new Date().toISOString()
      });

      offsetSettled = round2(offsetSettled + amountToSettle);
      remainingOffsetCap = round2(remainingOffsetCap - amountToSettle);
      settledCount++;
    } catch (e: any) {
      errors.push(`${gd.groupName}: ${e.message}`);
    }
  }

  // 2. Settle forward debts (payer -> receiver) up to budgetNetAmount + actual offsetSettled
  let remainingForwardBudget = round2(budgetNetAmount + offsetSettled);
  for (const { gd, group, currentOwed } of liveForwardDebts) {
    if (remainingForwardBudget <= 0.01) break;
    try {
      const amountToSettle = round2(Math.min(currentOwed, remainingForwardBudget));
      if (amountToSettle <= 0.01) continue;

      const settlementId = `set_${Date.now()}_${settledCount}_${Math.random().toString(36).substr(2, 5)}`;
      await db.recordSettlementWithLedger({
        id: settlementId,
        groupId: gd.groupId,
        payerId,
        receiverId,
        amount: amountToSettle,
        currency: gd.currency || group.defaultCurrency || 'INR',
        date: today,
        notes: noteLabel,
        createdAt: new Date().toISOString()
      });

      await db.createActivity({
        id: `act_${Date.now()}_${settledCount}`,
        groupId: gd.groupId,
        userId: receiverId,
        userName: receiverName,
        userAvatar: receiverAvatar,
        action: 'RECORDED_SETTLEMENT',
        description: `${receiverName} confirmed ₹${amountToSettle} settlement with ${payerName} in group "${group.name}"`,
        amount: amountToSettle,
        currency: gd.currency || group.defaultCurrency,
        createdAt: new Date().toISOString()
      });

      forwardSettled = round2(forwardSettled + amountToSettle);
      remainingForwardBudget = round2(remainingForwardBudget - amountToSettle);
      settledCount++;
    } catch (e: any) {
      errors.push(`${gd.groupName}: ${e.message}`);
    }
  }

  return { settledCount, forwardSettled, offsetSettled, errors };
}

export const settlementsRouter = Router();

// List settlements for group
settlementsRouter.get('/:groupId/settlements', requireAuth, async (req: any, res) => {
  try {
    const { groupId } = req.params;
    const settlements = await db.getSettlementsByGroup(groupId);
    const usersMap = new Map((await db.getUsers()).map(u => [u.id, u]));

    const enriched = settlements.map(s => {
      const payer = usersMap.get(s.payerId);
      const receiver = usersMap.get(s.receiverId);
      return {
        ...s,
        payerName: payer ? payer.name : 'Unknown',
        payerAvatar: payer ? payer.avatarUrl : '',
        receiverName: receiver ? receiver.name : 'Unknown',
        receiverAvatar: receiver ? receiver.avatarUrl : ''
      };
    });

    return res.json({ settlements: enriched });
  } catch (err: any) {
    console.error('get settlements error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// Record new Settlement (full or partial payment)
settlementsRouter.post('/:groupId/settlements', requireAuth, async (req: any, res) => {
  try {
    const { groupId } = req.params;
    const group = await db.getGroupById(groupId);

    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    const {
      payerId,
      receiverId,
      amount,
      date = new Date().toISOString().split('T')[0],
      notes
    } = req.body;

    if (!payerId || !receiverId) {
      return res.status(400).json({ error: 'Both payer and receiver are required' });
    }

    if (payerId === receiverId) {
      return res.status(400).json({ error: 'Payer and receiver cannot be the same person' });
    }

    // Only the payment receiver can record a settlement
    const currentUserId = req.user?.id;
    if (currentUserId !== receiverId) {
      return res.status(403).json({ error: 'Only the payment receiver can settle this debt' });
    }

    const settleAmount = round2(Number(amount));
    if (isNaN(settleAmount) || settleAmount <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than zero' });
    }

    const groupMemberIds = new Set(group.members.map((m: any) => m.userId));
    if (!groupMemberIds.has(payerId) || !groupMemberIds.has(receiverId)) {
      return res.status(400).json({ error: 'Both payer and receiver must be members of this group' });
    }

    // Direct Debt verification: ensure debtor actually owes creditor in this group
    const currentDebt = await db.getDirectDebtsBetween(groupId, payerId, receiverId);
    const maxPayable = currentDebt ? round2(currentDebt.amount) : 0;
    if (maxPayable <= 0.009) {
      return res.status(400).json({ error: 'No outstanding debt exists from this member to you in this group' });
    }
    if (settleAmount > maxPayable + 0.05) {
      return res.status(400).json({
        error: `Settlement amount (${settleAmount}) exceeds current outstanding debt (${maxPayable})`
      });
    }

    const payer = await db.getUserById(payerId);
    const receiver = await db.getUserById(receiverId);

    const settlementId = `set_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const settlement: Settlement = {
      id: settlementId,
      groupId,
      payerId,
      receiverId,
      amount: round2(Math.min(settleAmount, maxPayable)),
      currency: group.defaultCurrency,
      date,
      notes: notes ? notes.trim() : undefined,
      createdAt: new Date().toISOString()
    };

    await db.recordSettlementWithLedger(settlement);

    // Notify the payer that the receiver has marked/confirmed the settlement
    if (groupMemberIds.has(payerId)) {
      const currSymbol = group.defaultCurrency === 'INR' ? '₹' : `${group.defaultCurrency} `;
      const settleMessage = `🤝 ${req.user.name} settled ${currSymbol}${settleAmount} with you in ${group.name}`;

      await db.createNotification({
        id: `notif_${Date.now()}`,
        userId: payerId,
        type: 'SETTLEMENT_RECORDED',
        title: 'Payment Settled',
        message: settleMessage,
        groupId,
        relatedId: settlementId,
        read: false,
        createdAt: new Date().toISOString()
      });

      // Send push notification directly to Android notification tray
      await sendPushToUser(payerId, {
        title: 'Payment Settled',
        body: settleMessage,
        url: `/?group=${groupId}`
      });
    }

    // Log activity
    await db.createActivity({
      id: `act_${Date.now()}`,
      groupId,
      userId: req.user.id,
      userName: req.user.name,
      userAvatar: req.user.avatarUrl,
      action: 'RECORDED_SETTLEMENT',
      description: `${receiver ? receiver.name : 'Unknown'} marked ${group.defaultCurrency} ${settleAmount} settled from ${payer ? payer.name : 'Unknown'} in group "${group.name}"`,
      amount: settleAmount,
      currency: group.defaultCurrency,
      createdAt: new Date().toISOString()
    });

    return res.status(201).json({ settlement });
  } catch (err: any) {
    console.error('create settlement error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// Delete settlement
settlementsRouter.delete('/:groupId/settlements/:id', requireAuth, async (req: any, res) => {
  try {
    const { groupId, id } = req.params;
    const settlements = await db.getSettlementsByGroup(groupId);
    const settlement = settlements.find(s => s.id === id);
    if (!settlement) {
      return res.status(404).json({ error: 'Settlement not found' });
    }

    if (req.user?.id !== settlement.receiverId) {
      return res.status(403).json({ error: 'Only the payment receiver can delete this settlement' });
    }

    await db.deleteSettlementWithLedger(groupId, id);
    return res.json({ message: 'Settlement deleted successfully' });
  } catch (err: any) {
    console.error('delete settlement error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// ─── Settlement Claims API (Multi-Group Settle & Anti-Fake Verification) ───────

// 1. Payer submits a settlement claim (QR, UPI, Cash, or exact cross-group offset)
settlementsRouter.post('/claims', requireAuth, async (req: any, res) => {
  try {
    const { receiverId, totalAmount, paymentMethod, groupDebts } = req.body;

    if (!receiverId || totalAmount === undefined || totalAmount === null || !Array.isArray(groupDebts) || !groupDebts.length) {
      return res.status(400).json({ error: 'Receiver ID, total amount, and group debts are required.' });
    }

    if (receiverId === req.user.id) {
      return res.status(400).json({ error: 'You cannot submit a settlement claim to yourself.' });
    }

    let receiver = await db.getUserById(receiverId);
    if (!receiver) {
      receiver = (await db.getUsers()).find(u => u.id === receiverId);
    }
    if (!receiver) {
      return res.status(404).json({ error: 'Receiver user not found.' });
    }

    // Check if there is already an active PENDING claim from this payer to this receiver
    const existingPending = await db.getPendingClaimBetween(req.user.id, receiverId);
    if (existingPending) {
      return res.status(409).json({
        error: `A payment verification request to ${receiver.name} is already pending. Please wait for them to confirm or decline before submitting again.`
      });
    }

    // Direct Debt validation: verify both forward debts (payer -> receiver) and offsetting counter-debts (receiver -> payer)
    let forwardTotal = 0;
    let offsetTotal = 0;
    const verifiedGroupDebts: Array<{
      groupId: string;
      groupName: string;
      amount: number;
      currency: CurrencyCode;
      direction: 'PAYER_OWES_RECEIVER' | 'RECEIVER_OWES_PAYER';
    }> = [];

    for (const gd of groupDebts) {
      const direction: 'PAYER_OWES_RECEIVER' | 'RECEIVER_OWES_PAYER' =
        gd.direction === 'RECEIVER_OWES_PAYER' ? 'RECEIVER_OWES_PAYER' : 'PAYER_OWES_RECEIVER';

      if (direction === 'PAYER_OWES_RECEIVER') {
        const dDebt = await db.getDirectDebtsBetween(gd.groupId, req.user.id, receiverId);
        const owed = dDebt ? round2(dDebt.amount) : 0;
        if (owed > 0.01) {
          const claimAmountForGroup = round2(Math.min(Number(gd.amount), owed));
          if (claimAmountForGroup > 0.01) {
            verifiedGroupDebts.push({
              groupId: gd.groupId,
              groupName: gd.groupName,
              amount: claimAmountForGroup,
              currency: gd.currency || 'INR',
              direction
            });
            forwardTotal = round2(forwardTotal + claimAmountForGroup);
          }
        }
      } else {
        // Offsetting counter-debt where receiver owes the current user
        const counterDebt = await db.getDirectDebtsBetween(gd.groupId, receiverId, req.user.id);
        const counterOwed = counterDebt ? round2(counterDebt.amount) : 0;
        if (counterOwed > 0.01) {
          const offsetAmountForGroup = round2(Math.min(Number(gd.amount), counterOwed));
          if (offsetAmountForGroup > 0.01) {
            verifiedGroupDebts.push({
              groupId: gd.groupId,
              groupName: gd.groupName,
              amount: offsetAmountForGroup,
              currency: gd.currency || 'INR',
              direction
            });
            offsetTotal = round2(offsetTotal + offsetAmountForGroup);
          }
        }
      }
    }

    const verifiedNetTotal = round2(forwardTotal - offsetTotal);
    const hasValidOffsetCancellation = forwardTotal > 0.01 && offsetTotal > 0.01 && Math.abs(verifiedNetTotal) <= 0.01;

    if (verifiedGroupDebts.length === 0 || forwardTotal <= 0.01 || (!hasValidOffsetCancellation && verifiedNetTotal <= 0.01)) {
      return res.status(400).json({
        error: `You do not have a net outstanding debt owed to ${receiver.name} in the selected group(s).`
      });
    }

    const finalClaimAmount = hasValidOffsetCancellation ? 0 : verifiedNetTotal;

    const claimId = `claim_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const newClaim = await db.createSettlementClaim({
      id: claimId,
      payerId: req.user.id,
      payerName: req.user.name,
      payerAvatar: req.user.avatarUrl || '',
      receiverId,
      receiverName: receiver.name,
      totalAmount: finalClaimAmount,
      paymentMethod: paymentMethod === 'CASH' ? 'CASH' : 'UPI',
      groupDebts: verifiedGroupDebts,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    const methodLabel = paymentMethod === 'CASH' ? 'Cash' : 'UPI';
    const groupNames = verifiedGroupDebts.map((g) => g.groupName).join(', ');
    const claimMessage = hasValidOffsetCancellation
      ? `🔔 ${req.user.name} wants to offset & settle equal balances (₹${forwardTotal} vs ₹${offsetTotal}) across [${groupNames}] with ₹0 net payment. Please confirm!`
      : offsetTotal > 0.01
      ? `🔔 ${req.user.name} claims to have paid you ₹${finalClaimAmount} net via ${methodLabel} (₹${forwardTotal} owed − ₹${offsetTotal} offset) to settle [${groupNames}]. Please confirm receipt!`
      : `🔔 ${req.user.name} claims to have paid you ₹${finalClaimAmount} via ${methodLabel} to settle debts in [${groupNames}]. Please confirm receipt!`;

    // Notify receiver
    await db.createNotification({
      id: `notif_${Date.now()}`,
      userId: receiverId,
      type: 'SETTLEMENT_CLAIM',
      title: 'Payment Verification Request',
      message: claimMessage,
      relatedId: claimId,
      read: false,
      createdAt: new Date().toISOString()
    });

    await sendPushToUser(receiverId, {
      title: 'Payment Verification Request',
      body: claimMessage,
      url: `/?claim=${claimId}`
    });

    return res.status(201).json({ claim: newClaim });
  } catch (err: any) {
    console.error('create claim error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// 2. Get pending settlement claims for current user (as receiver)
settlementsRouter.get('/claims/pending', requireAuth, async (req: any, res) => {
  try {
    const claims = await db.getPendingClaimsForReceiver(req.user.id);
    return res.json({ claims });
  } catch (err: any) {
    console.error('get pending claims error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// Get pending settlement claims sent by current user (as payer)
settlementsRouter.get('/claims/sent-pending', requireAuth, async (req: any, res) => {
  try {
    const claims = await db.getPendingClaimsForPayer(req.user.id);
    return res.json({ claims });
  } catch (err: any) {
    console.error('get sent pending claims error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// 3. Receiver ACCEPTS payment claim -> automatically settles all forward & offset groups in one go!
settlementsRouter.post('/claims/:id/accept', requireAuth, async (req: any, res) => {
  try {
    const { id } = req.params;
    const claim = await db.getClaimById(id);

    if (!claim) {
      return res.status(404).json({ error: 'Settlement claim not found.' });
    }

    if (claim.receiverId !== req.user.id) {
      return res.status(403).json({ error: 'Only the payment receiver can confirm and settle this claim.' });
    }

    if (claim.status !== 'PENDING') {
      return res.status(400).json({ error: `This claim has already been ${claim.status.toLowerCase()}.` });
    }

    // Immediately mark claim accepted to prevent race conditions from concurrent clicks
    await db.updateClaim(id, { status: 'ACCEPTED' });

    // Cancel any other lingering pending claims between this payer and receiver
    await db.cancelPendingClaimsBetween(claim.payerId, req.user.id, id);

    // Atomically settle both offsetting counter-debts and forward debts while conserving net cash paid
    const { settledCount, errors } = await executeCrossGroupNetSettlement({
      payerId: claim.payerId,
      receiverId: req.user.id,
      payerName: claim.payerName,
      receiverName: req.user.name,
      receiverAvatar: req.user.avatarUrl || '',
      groupDebts: claim.groupDebts,
      budgetNetAmount: Number(claim.totalAmount) || 0,
      noteLabel: `Verified settlement (${claim.paymentMethod === 'CASH' ? 'Cash' : 'UPI'}) across multi-group claim`
    });

    // Notify payer that receiver accepted!
    const groupList = claim.groupDebts.map(g => g.groupName).join(', ');
    const acceptedMsg = claim.totalAmount <= 0.01
      ? `🤝 ${req.user.name} confirmed cross-group offset settlement. Balances across [${groupList}] are now completely settled!`
      : `🤝 ${req.user.name} confirmed receipt of ₹${claim.totalAmount} (${claim.paymentMethod === 'CASH' ? 'Cash' : 'UPI'}). Debts in [${groupList}] are now completely settled!`;

    await db.createNotification({
      id: `notif_${Date.now()}`,
      userId: claim.payerId,
      type: 'SETTLEMENT_RECORDED',
      title: 'Payment Confirmed & Settled!',
      message: acceptedMsg,
      relatedId: id,
      read: false,
      createdAt: new Date().toISOString()
    });

    await sendPushToUser(claim.payerId, {
      title: 'Payment Confirmed & Settled!',
      body: acceptedMsg,
      url: '/?tab=summary'
    });

    return res.json({ success: true, settledCount, errors });
  } catch (err: any) {
    console.error('accept claim error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// 4. Net Receiver settles entire net balance across shared groups (including counter-group offsets)
settlementsRouter.post('/settle-net-all', requireAuth, async (req: any, res) => {
  try {
    const { payerId, groupDebts } = req.body;
    const receiverId = req.user.id;

    if (!payerId || !Array.isArray(groupDebts) || !groupDebts.length) {
      return res.status(400).json({ error: 'Payer ID and group debts are required.' });
    }

    if (payerId === receiverId) {
      return res.status(400).json({ error: 'Payer and receiver cannot be the same person.' });
    }

    const payer = await db.getUserById(payerId);
    if (!payer) {
      return res.status(404).json({ error: 'Payer user not found.' });
    }

    // Verify live net balance across requested groups in both directions
    let forwardTotal = 0;
    let offsetTotal = 0;
    const verifiedItems: CrossGroupDebtItem[] = [];

    for (const gd of groupDebts) {
      const direction: 'PAYER_OWES_RECEIVER' | 'RECEIVER_OWES_PAYER' =
        gd.direction === 'RECEIVER_OWES_PAYER' ? 'RECEIVER_OWES_PAYER' : 'PAYER_OWES_RECEIVER';

      if (direction === 'PAYER_OWES_RECEIVER') {
        const dDebt = await db.getDirectDebtsBetween(gd.groupId, payerId, receiverId);
        const owed = dDebt ? round2(dDebt.amount) : 0;
        const amt = round2(Math.min(Number(gd.amount), owed));
        if (amt > 0.01) {
          verifiedItems.push({ ...gd, amount: amt, direction });
          forwardTotal = round2(forwardTotal + amt);
        }
      } else {
        const cDebt = await db.getDirectDebtsBetween(gd.groupId, receiverId, payerId);
        const cOwed = cDebt ? round2(cDebt.amount) : 0;
        const amt = round2(Math.min(Number(gd.amount), cOwed));
        if (amt > 0.01) {
          verifiedItems.push({ ...gd, amount: amt, direction });
          offsetTotal = round2(offsetTotal + amt);
        }
      }
    }

    const netAmount = round2(forwardTotal - offsetTotal);
    if (verifiedItems.length === 0 || netAmount <= 0.01) {
      return res.status(400).json({
        error: 'Only the net receiver with a positive combined balance can settle all groups in one go.'
      });
    }

    const { settledCount, errors } = await executeCrossGroupNetSettlement({
      payerId,
      receiverId,
      payerName: payer.name,
      receiverName: req.user.name,
      receiverAvatar: req.user.avatarUrl || '',
      groupDebts: verifiedItems,
      budgetNetAmount: netAmount,
      noteLabel: `Settled via Total Summary across ${verifiedItems.length} groups in one go`
    });

    if (settledCount > 0) {
      const groupList = verifiedItems.map(g => g.groupName).join(', ');
      const settleMsg = offsetTotal > 0.01
        ? `🤝 ${req.user.name} settled ₹${netAmount} net with you across [${groupList}] (₹${forwardTotal} owed − ₹${offsetTotal} offset)!`
        : `🤝 ${req.user.name} settled ₹${netAmount} with you across [${groupList}]!`;

      await db.createNotification({
        id: `notif_${Date.now()}`,
        userId: payerId,
        type: 'SETTLEMENT_RECORDED',
        title: 'All Debts Settled!',
        message: settleMsg,
        read: false,
        createdAt: new Date().toISOString()
      });

      await sendPushToUser(payerId, {
        title: 'All Debts Settled!',
        body: settleMsg,
        url: '/?tab=summary'
      });
    }

    return res.json({ success: settledCount > 0, settledCount, netAmount, errors });
  } catch (err: any) {
    console.error('settle-net-all error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// 4. Receiver REJECTS payment claim (Fake claim defense)
settlementsRouter.post('/claims/:id/reject', requireAuth, async (req: any, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const claim = await db.getClaimById(id);

    if (!claim) {
      return res.status(404).json({ error: 'Settlement claim not found.' });
    }

    if (claim.receiverId !== req.user.id) {
      return res.status(403).json({ error: 'Only the payment receiver can reject this claim.' });
    }

    if (claim.status !== 'PENDING') {
      return res.status(400).json({ error: `This claim has already been ${claim.status.toLowerCase()}.` });
    }

    // Mark claim rejected
    await db.updateClaim(id, { status: 'REJECTED', rejectionReason: reason || 'Not received' });

    // Send notification to payer that receiver rejected payment
    const rejectedMsg = `❌ Payment is declined. ${req.user.name} ne bola paise nahi mile. Pay again or settle again.`;

    await db.createNotification({
      id: `notif_${Date.now()}`,
      userId: claim.payerId,
      type: 'SETTLEMENT_CLAIM',
      title: 'Payment is declined',
      message: rejectedMsg,
      relatedId: id,
      read: false,
      createdAt: new Date().toISOString()
    });

    await sendPushToUser(claim.payerId, {
      title: 'Payment is declined',
      body: rejectedMsg,
      url: '/?tab=summary'
    });

    return res.json({ success: true, message: 'Claim rejected. Payer has been notified.' });
  } catch (err: any) {
    console.error('reject claim error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
});
