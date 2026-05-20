function calculateShares(expense, memberIds) {
  const { amount, split_type, shares: inputShares } = expense;
  const n = memberIds.length;

  if (split_type === 'equal') {
    const base = Math.round((amount / n) * 100) / 100;
    const total = Math.round(base * (n - 1) * 100) / 100;
    const last = Math.round((amount - total) * 100) / 100;

    return memberIds.map((member_id, i) => ({
      member_id,
      amount: i === n - 1 ? last : base,
    }));
  }

  if (split_type === 'exact') {
    if (!inputShares || inputShares.length !== memberIds.length) {
      throw new Error('Exact split requires a value for every member');
    }
    const sum = inputShares.reduce((acc, s) => acc + s.value, 0);
    if (Math.round(sum * 100) !== Math.round(amount * 100)) {
      throw new Error(`Exact share values sum to ${sum} but expense amount is ${amount}`);
    }
    return inputShares.map(({ member_id, value }) => ({ member_id, amount: value }));
  }

  if (split_type === 'percentage') {
    if (!inputShares || inputShares.length !== memberIds.length) {
      throw new Error('Percentage split requires a value for every member');
    }
    const sum = inputShares.reduce((acc, s) => acc + s.value, 0);
    if (Math.round(sum * 100) !== 10000) {
      throw new Error(`Percentages sum to ${sum} but must equal 100`);
    }
    const results = inputShares.map(({ member_id, value }) => ({
      member_id,
      amount: Math.round(amount * (value / 100) * 100) / 100,
    }));
    const computedSum = results.reduce((acc, r) => acc + r.amount, 0);
    const diff = Math.round((amount - computedSum) * 100) / 100;
    if (diff !== 0) {
      results[results.length - 1].amount = Math.round((results[results.length - 1].amount + diff) * 100) / 100;
    }
    return results;
  }

  if (split_type === 'shares') {
    if (!inputShares || inputShares.length !== memberIds.length) {
      throw new Error('Shares split requires a value for every member');
    }
    const totalUnits = inputShares.reduce((acc, s) => acc + s.value, 0);
    if (totalUnits <= 0) {
      throw new Error('Total share units must be greater than zero');
    }
    const results = inputShares.map(({ member_id, value }) => ({
      member_id,
      amount: Math.round(amount * (value / totalUnits) * 100) / 100,
    }));
    const computedSum = results.reduce((acc, r) => acc + r.amount, 0);
    const diff = Math.round((amount - computedSum) * 100) / 100;
    if (diff !== 0) {
      results[results.length - 1].amount = Math.round((results[results.length - 1].amount + diff) * 100) / 100;
    }
    return results;
  }

  throw new Error(`Unknown split_type: ${split_type}`);
}

module.exports = { calculateShares };
