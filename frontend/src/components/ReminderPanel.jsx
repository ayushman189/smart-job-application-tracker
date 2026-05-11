import { format } from "date-fns";
import { CalendarClock } from "lucide-react";

const ReminderPanel = ({ reminders }) => {
  const interviews = reminders?.interviews || [];
  const deadlines = reminders?.deadlines || [];
  const empty = !interviews.length && !deadlines.length;

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Next 7 days</span>
          <h2>Reminders</h2>
        </div>
        <CalendarClock size={20} />
      </div>

      {empty ? (
        <p className="muted">No interviews or deadlines due this week.</p>
      ) : (
        <div className="reminder-list">
          {interviews.map((item) => (
            <article key={`interview-${item._id}`} className="reminder-item accent-green">
              <strong>{item.companyName}</strong>
              <span>Interview for {item.jobRole}</span>
              <time>{format(new Date(item.interviewDate), "dd MMM yyyy")}</time>
            </article>
          ))}
          {deadlines.map((item) => (
            <article key={`deadline-${item._id}`} className="reminder-item accent-amber">
              <strong>{item.companyName}</strong>
              <span>Deadline for {item.jobRole}</span>
              <time>{format(new Date(item.deadline), "dd MMM yyyy")}</time>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default ReminderPanel;
