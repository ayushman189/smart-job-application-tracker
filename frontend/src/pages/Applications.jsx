import { Download, Pencil, Plus, Search, Star, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import api from "../api/client.js";
import EmptyState from "../components/EmptyState.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

const emptyForm = {
  companyName: "",
  jobRole: "",
  location: "",
  salary: "",
  jobType: "Internship",
  source: "LinkedIn",
  applicationDate: new Date().toISOString().slice(0, 10),
  deadline: "",
  interviewDate: "",
  status: "Applied",
  notes: "",
  favorite: false
};

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [filters, setFilters] = useState({ search: "", status: "", source: "", sort: "latest" });
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(true);
  const [loading, setLoading] = useState(false);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
    return params.toString();
  }, [filters]);

  const loadApplications = async () => {
    const { data } = await api.get(`/applications?${query}`);
    setApplications(data.applications);
  };

  useEffect(() => {
    loadApplications();
  }, [query]);

  const updateForm = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setFormOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        deadline: form.deadline || null,
        interviewDate: form.interviewDate || null
      };
      if (editingId) {
        await api.put(`/applications/${editingId}`, payload);
      } else {
        await api.post("/applications", payload);
      }
      resetForm();
      await loadApplications();
    } finally {
      setLoading(false);
    }
  };

  const editApplication = (application) => {
    setEditingId(application._id);
    setForm({
      companyName: application.companyName || "",
      jobRole: application.jobRole || "",
      location: application.location || "",
      salary: application.salary || "",
      jobType: application.jobType || "Internship",
      source: application.source || "LinkedIn",
      applicationDate: application.applicationDate?.slice(0, 10) || "",
      deadline: application.deadline?.slice(0, 10) || "",
      interviewDate: application.interviewDate?.slice(0, 10) || "",
      status: application.status || "Applied",
      notes: application.notes || "",
      favorite: Boolean(application.favorite)
    });
    setFormOpen(true);
  };

  const deleteApplication = async (id) => {
    if (!confirm("Delete this application?")) return;
    await api.delete(`/applications/${id}`);
    await loadApplications();
  };

  const toggleFavorite = async (application) => {
    await api.put(`/applications/${application._id}`, {
      ...application,
      favorite: !application.favorite
    });
    await loadApplications();
  };

  const exportCsv = async () => {
    const { data } = await api.get("/applications/export", { responseType: "blob" });
    const url = window.URL.createObjectURL(new Blob([data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "smart-job-applications.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="page-stack">
      <div className="page-title-row">
        <div>
          <span className="eyebrow">Applications</span>
          <h2>Track every opportunity</h2>
        </div>
        <div className="button-row">
          <button className="secondary-button" onClick={exportCsv}>
            <Download size={16} />
            Export CSV
          </button>
          <button className="primary-button" onClick={resetForm}>
            <Plus size={16} />
            Add
          </button>
        </div>
      </div>

      {formOpen && (
        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">{editingId ? "Edit" : "New"}</span>
              <h2>Job application</h2>
            </div>
            <button className="icon-button" onClick={() => setFormOpen(false)} aria-label="Close form">
              <X size={18} />
            </button>
          </div>

          <form className="application-form" onSubmit={submit}>
            <label>
              Company Name
              <input value={form.companyName} onChange={(e) => updateForm("companyName", e.target.value)} required />
            </label>
            <label>
              Job Role
              <input value={form.jobRole} onChange={(e) => updateForm("jobRole", e.target.value)} required />
            </label>
            <label>
              Location
              <input value={form.location} onChange={(e) => updateForm("location", e.target.value)} />
            </label>
            <label>
              Salary / Stipend
              <input value={form.salary} onChange={(e) => updateForm("salary", e.target.value)} />
            </label>
            <label>
              Job Type
              <select value={form.jobType} onChange={(e) => updateForm("jobType", e.target.value)}>
                <option>Internship</option>
                <option>Full-time</option>
                <option>Remote</option>
                <option>Hybrid</option>
              </select>
            </label>
            <label>
              Application Source
              <select value={form.source} onChange={(e) => updateForm("source", e.target.value)}>
                <option>LinkedIn</option>
                <option>Naukri</option>
                <option>Referral</option>
                <option>Company Website</option>
                <option>Other</option>
              </select>
            </label>
            <label>
              Application Date
              <input type="date" value={form.applicationDate} onChange={(e) => updateForm("applicationDate", e.target.value)} required />
            </label>
            <label>
              Deadline
              <input type="date" value={form.deadline} onChange={(e) => updateForm("deadline", e.target.value)} />
            </label>
            <label>
              Interview Date
              <input type="date" value={form.interviewDate} onChange={(e) => updateForm("interviewDate", e.target.value)} />
            </label>
            <label>
              Status
              <select value={form.status} onChange={(e) => updateForm("status", e.target.value)}>
                <option>Applied</option>
                <option>OA</option>
                <option>Interview</option>
                <option>Rejected</option>
                <option>Offer</option>
              </select>
            </label>
            <label className="notes-field">
              Notes
              <textarea value={form.notes} onChange={(e) => updateForm("notes", e.target.value)} rows="4" />
            </label>
            <label className="checkbox-field">
              <input type="checkbox" checked={form.favorite} onChange={(e) => updateForm("favorite", e.target.checked)} />
              Save as favorite company
            </label>
            <div className="form-actions">
              <button type="button" className="secondary-button" onClick={resetForm}>
                Clear
              </button>
              <button className="primary-button" type="submit" disabled={loading}>
                {loading ? "Saving..." : editingId ? "Update application" : "Save application"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="panel">
        <div className="filters-row">
          <label className="search-field">
            <Search size={16} />
            <input placeholder="Search company or role" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
          </label>
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All statuses</option>
            <option>Applied</option>
            <option>OA</option>
            <option>Interview</option>
            <option>Rejected</option>
            <option>Offer</option>
          </select>
          <select value={filters.source} onChange={(e) => setFilters({ ...filters, source: e.target.value })}>
            <option value="">All sources</option>
            <option>LinkedIn</option>
            <option>Naukri</option>
            <option>Referral</option>
            <option>Company Website</option>
            <option>Other</option>
          </select>
          <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
            <option value="latest">Latest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>

        {applications.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Role</th>
                  <th>Source</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((application) => (
                  <tr key={application._id}>
                    <td>
                      <div className="company-cell">
                        <button className={`star-button ${application.favorite ? "active" : ""}`} onClick={() => toggleFavorite(application)} aria-label="Toggle favorite">
                          <Star size={16} />
                        </button>
                        <div>
                          <strong>{application.companyName}</strong>
                          <span>{application.location || "Location not set"}</span>
                        </div>
                      </div>
                    </td>
                    <td>{application.jobRole}</td>
                    <td>{application.source}</td>
                    <td>{new Date(application.applicationDate).toLocaleDateString()}</td>
                    <td>
                      <StatusBadge status={application.status} />
                    </td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-button" onClick={() => editApplication(application)} aria-label="Edit application">
                          <Pencil size={16} />
                        </button>
                        <button className="icon-button danger" onClick={() => deleteApplication(application._id)} aria-label="Delete application">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No applications found" message="Adjust filters or add a new job application." />
        )}
      </section>
    </div>
  );
};

export default Applications;
