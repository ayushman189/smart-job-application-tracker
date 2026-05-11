import { Award, BriefcaseBusiness, CalendarCheck, CircleX, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import api from "../api/client.js";
import EmptyState from "../components/EmptyState.jsx";
import ReminderPanel from "../components/ReminderPanel.jsx";
import StatCard from "../components/StatCard.jsx";

const Dashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [reminders, setReminders] = useState(null);
  const [activity, setActivity] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get("/analytics"),
      api.get("/applications/reminders"),
      api.get("/applications/activity/recent")
    ]).then(([analyticsRes, remindersRes, activityRes]) => {
      setAnalytics(analyticsRes.data);
      setReminders(remindersRes.data);
      setActivity(activityRes.data.activities);
    });
  }, []);

  const stats = analytics?.stats || {};

  return (
    <div className="page-stack">
      <div className="page-title-row">
        <div>
          <span className="eyebrow">Dashboard</span>
          <h2>Your application pipeline</h2>
        </div>
        <Link className="primary-button" to="/applications">
          Add application
        </Link>
      </div>

      <section className="stats-grid">
        <StatCard label="Total applications" value={stats.totalApplications || 0} icon={BriefcaseBusiness} tone="blue" />
        <StatCard label="Applied jobs" value={stats.applied || 0} icon={Send} tone="violet" />
        <StatCard label="Interviews" value={stats.interviews || 0} icon={CalendarCheck} tone="green" />
        <StatCard label="Rejected" value={stats.rejected || 0} icon={CircleX} tone="red" />
        <StatCard label="Offers" value={stats.offers || 0} icon={Award} tone="amber" />
      </section>

      <div className="dashboard-grid">
        <section className="panel wide">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Monthly progress</span>
              <h2>Applications over time</h2>
            </div>
          </div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics?.monthlyProgress || []}>
                <defs>
                  <linearGradient id="progress" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Area type="monotone" dataKey="applications" stroke="#2563eb" fill="url(#progress)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <ReminderPanel reminders={reminders} />
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">Recent activity</span>
            <h2>Latest changes</h2>
          </div>
        </div>
        {activity.length ? (
          <div className="activity-list">
            {activity.map((item) => (
              <article key={item._id} className="activity-item">
                <strong>{item.details}</strong>
                <span>{new Date(item.createdAt).toLocaleString()}</span>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="No activity yet" message="Add your first application to start building history." />
        )}
      </section>
    </div>
  );
};

export default Dashboard;
