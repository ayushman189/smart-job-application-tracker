import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import api from "../api/client.js";
import StatCard from "../components/StatCard.jsx";
import { Award, ChartPie, CircleX } from "lucide-react";

const COLORS = ["#2563eb", "#16a34a", "#f59e0b", "#dc2626", "#7c3aed", "#0891b2"];

const Analytics = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/analytics").then((res) => setData(res.data));
  }, []);

  const rates = data?.rates || {};

  return (
    <div className="page-stack">
      <div className="page-title-row">
        <div>
          <span className="eyebrow">Analytics</span>
          <h2>Job search insights</h2>
        </div>
      </div>

      <section className="stats-grid compact">
        <StatCard label="Rejection rate" value={`${rates.rejectionRate || 0}%`} icon={CircleX} tone="red" />
        <StatCard label="Offer rate" value={`${rates.offerRate || 0}%`} icon={Award} tone="green" />
        <StatCard label="Interview rate" value={`${rates.interviewRate || 0}%`} icon={ChartPie} tone="blue" />
      </section>

      <div className="analytics-grid">
        <section className="panel wide">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Volume</span>
              <h2>Applications per month</h2>
            </div>
          </div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.applicationsPerMonth || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="applications" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Sources</span>
              <h2>Source-wise success</h2>
            </div>
          </div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.sourceSuccess || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" unit="%" />
                <YAxis type="category" dataKey="source" width={100} />
                <Tooltip />
                <Bar dataKey="successRate" fill="#16a34a" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Roles</span>
              <h2>Most applied roles</h2>
            </div>
          </div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data?.mostAppliedRoles || []} dataKey="count" nameKey="role" outerRadius={95} label>
                  {(data?.mostAppliedRoles || []).map((entry, index) => (
                    <Cell key={entry.role} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel wide">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Progress</span>
              <h2>Monthly outcomes</h2>
            </div>
          </div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.monthlyProgress || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="applications" stroke="#2563eb" strokeWidth={2} />
                <Line type="monotone" dataKey="interviews" stroke="#16a34a" strokeWidth={2} />
                <Line type="monotone" dataKey="offers" stroke="#f59e0b" strokeWidth={2} />
                <Line type="monotone" dataKey="rejected" stroke="#dc2626" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Analytics;
