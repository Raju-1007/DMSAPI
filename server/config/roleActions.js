module.exports = {
  ADMIN: ["VIEW_ALL", "APPROVE", "REJECT"],          // Full access
  DEO: ["VIEW_DISTRICT", "APPROVE", "REJECT"],       // Can view documents in their district & approve/reject
  USER: ["UPLOAD", "VIEW_OWN", "RESUBMIT", "DELETE"] // Can upload, see own, resubmit, delete if not approved
};
