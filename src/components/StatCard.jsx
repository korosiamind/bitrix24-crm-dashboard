export default function StatCard({ title, value, sub, color }) {
  return (
    <div className="stat-card" style={{ "--accent-color": color }}>
      <div className="stat-value">{value}</div>
      <div className="stat-title">{title}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}
