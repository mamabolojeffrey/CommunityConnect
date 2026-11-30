import { useEffect, useState } from "react";
import { collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { formatDate, statuses } from "../utils";

export default function AdminDashboard() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const unsubscribe = onSnapshot(query(collection(db, "reports"), orderBy("createdAt", "desc")), (snapshot) => {
      setReports(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
      setLoading(false);
    }, () => setLoading(false));
    return unsubscribe;
  }, []);

  async function changeStatus(report, status) {
    try {
      const history = [...(report.statusHistory || []), { status, date: new Date().toISOString() }];
      await updateDoc(doc(db, "reports", report.id), { status, statusHistory: history, updatedAt: serverTimestamp() });
      setMessage("Report status updated.");
    } catch (error) {
      console.error(error);
      setMessage("Could not update this report. Check your Firestore rules.");
    }
  }

  async function removeReport(id) {
    if (!window.confirm("Are you sure you want to delete this report?")) return;
    try {
      await deleteDoc(doc(db, "reports", id));
      setMessage("Report deleted.");
    } catch (error) {
      console.error(error);
      setMessage("Could not delete this report.");
    }
  }

  const count = (status) => reports.filter((report) => report.status === status).length;

  return (
    <div className="page">
      <div className="page-heading"><div><span className="eyebrow">Administration</span><h1>Admin dashboard</h1><p className="muted">Review community submissions and keep statuses up to date.</p></div></div>
      <div className="stats-grid">
        <div className="stat-card"><span>Total reports</span><strong>{reports.length}</strong></div>
        <div className="stat-card"><span>Submitted</span><strong>{count("Submitted")}</strong></div>
        <div className="stat-card"><span>In progress</span><strong>{count("In progress")}</strong></div>
        <div className="stat-card"><span>Resolved</span><strong>{count("Resolved")}</strong></div>
      </div>
      {message && <div className="alert success">{message}</div>}
      <div className="section-title-row"><div><h2>Manage reports</h2><p className="muted">Change a report's status as work progresses.</p></div></div>
      {loading ? <p className="muted">Loading...</p> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Report</th><th>Location</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {reports.map((report) => (
                <tr key={report.id}>
                  <td><strong>{report.title}</strong><small>{report.category} · {report.userName}</small></td>
                  <td>{report.location}</td>
                  <td>{formatDate(report.createdAt)}</td>
                  <td><select value={report.status} onChange={(e) => changeStatus(report, e.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></td>
                  <td><button className="text-button danger-text" onClick={() => removeReport(report.id)}>Delete</button></td>
                </tr>
              ))}
              {!reports.length && <tr><td colSpan="5">No reports have been submitted yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
