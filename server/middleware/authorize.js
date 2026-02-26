const ROLE_ACTIONS = require("../config/roleActions");

module.exports = (requiredActions = []) => {
  return (req, res, next) => {
    const role = req.user.role;
    const allowedActions = ROLE_ACTIONS[role] || [];

    const hasAccess = requiredActions.every(action =>
      allowedActions.includes(action)
    );

    if (!hasAccess) {
      return res.status(403).json({ message: "Access denied" });
    }

    next();
  };
};
