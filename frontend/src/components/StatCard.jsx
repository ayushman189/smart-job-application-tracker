const StatCard = ({ label, value, icon: Icon, tone = "blue" }) => (
  <section className={`stat-card tone-${tone}`}>
    <div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
    {Icon && (
      <div className="stat-icon">
        <Icon size={22} />
      </div>
    )}
  </section>
);

export default StatCard;
