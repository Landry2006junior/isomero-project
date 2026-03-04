const ROLE_POLICY = {
  user: {
    loanPeriodDays: 14,
    borrowLimit: 3,
    maxRenewals: 1,
    holdPickupWindowDays: 2,
  },
  admin: {
    loanPeriodDays: 28,
    borrowLimit: 10,
    maxRenewals: 3,
    holdPickupWindowDays: 3,
  },
};

const getRolePolicy = (role) => ROLE_POLICY[role] || ROLE_POLICY.user;

module.exports = {
  ROLE_POLICY,
  getRolePolicy,
};
