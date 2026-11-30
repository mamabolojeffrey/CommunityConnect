import { useEffect, useState } from "react";
import { collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { formatDate, statuses } from "../utils";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [userError, setUserError] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState("");

  useEffect(() => {
    const unsubscribe = onSnapshot(query(collection(db, "reports"), orderBy("createdAt", "desc")), (snapshot) => {
      setReports(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
      setLoading(false);
    }, (loadError) => {
      console.error("Could not load reports:", loadError);
      setLoading(false);
      setError("Could not load reports. Check your Firestore rules and connection.");
    });
    const unsubscribeUsers = onSnapshot(collection(db, "users"), (snapshot) => {
      setUsers(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
      setUsersLoading(false);
    }, (loadError) => {
      console.error("Could not load users:", loadError);
      setUsersLoading(false);
      setUserError("Could not load users. Check that the admin user-read rule is published.");
    });
    return () => {
      unsubscribe();
      unsubscribeUsers();
    };
  }, []);

  async function changeStatus(report, status) {
    try {
      const history = [...(report.statusHistory || []), { status, date: new Date().toISOString() }];
      await updateDoc(doc(db, "reports", report.id), { status, statusHistory: history, updatedAt: serverTimestamp() });
      setMessage("Report status updated.");
    } catch (error) {
      console.error(error);
      setError("Could not update this report. Check your Firestore rules.");
    }
  }

  async function changeUserRole(account, role) {
    if (account.id === user.uid || account.role === role) return;
    const action = role === "admin" ? "make this user an admin" : "remove this user's admin role";
    if (!window.confirm(`Are you sure you want to ${action}?`)) return;

    setUpdatingUserId(account.id);
    setUserError("");
    setMessage("");
    try {
      await updateDoc(doc(db, "users", account.id), { role });
      setMessage(`${account.fullName || account.email || "User"} is now ${role === "admin" ? "an admin" : "a resident"}.`);
    } catch (updateError) {
      console.error("Could not change user role:", updateError);
      setUserError("Could not change this user's role. Check your Firestore rules and try again.");
    } finally {
      setUpdatingUserId("");
    }
  }

  async function removeReport(id) {
    if (!window.confirm("Are you sure you want to delete this report?")) return;
    try {
      await deleteDoc(doc(db, "reports", id));
      setMessage("Report deleted.");
    } catch (error) {
      console.error(error);
      setError("Could not delete this report.");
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
      {error && <div className="alert error" role="alert">{error}</div>}
      <div className="section-title-row"><div><h2>Manage users</h2><p className="muted">Assign admin access to registered users. You cannot change your own role here.</p></div></div>
      {userError && <div className="alert error" role="alert">{userError}</div>}
      {usersLoading ? <p className="muted">Loading users...</p> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Access</th></tr></thead>
            <tbody>
              {users.map((account) => (
                <tr key={account.id}>
                  <td><strong>{account.fullName || "Unnamed user"}</strong>{account.id === user.uid && <small>You</small>}</td>
                  <td>{account.email || "—"}</td>
                  <td>{account.role === "admin" ? "Admin" : "Resident"}</td>
                  <td>
                    {account.id === user.uid ? <span className="muted small">Your account</span> : (
                      <select
                        aria-label={`Role for ${account.fullName || account.email || "user"}`}
                        value={account.role === "admin" ? "admin" : "resident"}
                        disabled={updatingUserId === account.id}
                        onChange={(event) => changeUserRole(account, event.target.value)}
                      >
                        <option value="resident">Resident</option>
                        <option value="admin">Admin</option>
                      </select>
                    )}
                  </td>
                </tr>
              ))}
              {!users.length && <tr><td colSpan="4">No users found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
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
