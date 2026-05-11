const statusClass = {
  Applied: "status-applied",
  OA: "status-oa",
  Interview: "status-interview",
  Rejected: "status-rejected",
  Offer: "status-offer"
};

const StatusBadge = ({ status }) => (
  <span className={`status-badge ${statusClass[status] || "status-applied"}`}>{status}</span>
);

export default StatusBadge;
