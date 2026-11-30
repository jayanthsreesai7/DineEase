const SalesChart = ({ dailySales = [] }) => {
  if (!dailySales || dailySales.length === 0) {
    return (
      <div className="chart-empty">
        <p>No completed sales data recorded for the past 7 days yet.</p>
      </div>
    );
  }

  const maxRevenue = Math.max(...dailySales.map((d) => d.revenue), 100);

  return (
    <div className="sales-chart">
      <div className="sales-bars">
        {dailySales.map((day) => {
          const heightPct = Math.max(8, Math.round((day.revenue / maxRevenue) * 100));
          const shortDate = day._id.slice(5); // MM-DD
          return (
            <div key={day._id} className="sales-bar-col">
              <span className="sales-value">₹{day.revenue}</span>
              <div className="sales-bar-track">
                <div
                  className="sales-bar-fill"
                  style={{ height: `${heightPct}%` }}
                  title={`${day._id}: ₹${day.revenue} (${day.orders} orders)`}
                />
              </div>
              <span className="sales-date">{shortDate}</span>
              <span className="sales-orders">{day.orders} ord</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SalesChart;
