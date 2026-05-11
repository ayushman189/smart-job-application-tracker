import { FileText, Upload } from "lucide-react";
import { useState } from "react";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

const Profile = () => {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    preferredRole: user?.preferredRole || ""
  });
  const [resume, setResume] = useState(null);
  const [message, setMessage] = useState("");

  const updateProfile = async (event) => {
    event.preventDefault();
    const { data } = await api.put("/profile", form);
    setUser(data.user);
    setMessage("Profile updated");
  };

  const uploadResume = async (event) => {
    event.preventDefault();
    if (!resume) return;
    const formData = new FormData();
    formData.append("resume", resume);
    const { data } = await api.post("/profile/resume", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    setUser(data.user);
    setMessage("Resume uploaded");
  };

  return (
    <div className="page-stack">
      <div className="page-title-row">
        <div>
          <span className="eyebrow">Profile</span>
          <h2>Your career profile</h2>
        </div>
      </div>

      <div className="profile-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Account</span>
              <h2>Personal details</h2>
            </div>
          </div>
          <form className="form-stack" onSubmit={updateProfile}>
            <label>
              Name
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label>
              Email
              <input value={user?.email || ""} disabled />
            </label>
            <label>
              Preferred role
              <input value={form.preferredRole} onChange={(e) => setForm({ ...form, preferredRole: e.target.value })} />
            </label>
            <button className="primary-button" type="submit">
              Save profile
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Resume</span>
              <h2>Upload document</h2>
            </div>
            <FileText size={20} />
          </div>
          <form className="form-stack" onSubmit={uploadResume}>
            <label className="file-drop">
              <Upload size={24} />
              <span>{resume ? resume.name : "Choose PDF or Word resume"}</span>
              <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setResume(e.target.files[0])} />
            </label>
            {user?.resumeUrl && <p className="muted">Current resume: {user.resumeUrl}</p>}
            <button className="primary-button" type="submit" disabled={!resume}>
              Upload resume
            </button>
          </form>
          {message && <p className="success-message">{message}</p>}
        </section>

        <section className="panel wide">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">AI Suggestions</span>
              <h2>Improve your job search</h2>
            </div>
          </div>
          <div className="suggestion-grid">
            <article>
              <strong>Tighten your role targeting</strong>
              <p>Keep 2-3 preferred roles and tailor resume keywords for each role family.</p>
            </article>
            <article>
              <strong>Review source quality</strong>
              <p>Double down on sources that convert to interviews, not just sources with high volume.</p>
            </article>
            <article>
              <strong>Follow up with context</strong>
              <p>For referrals and recruiter conversations, add company-specific notes before following up.</p>
            </article>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Profile;
