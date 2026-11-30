import { useEffect, useState } from "react";
import { collection, deleteDoc, doc, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../firebase";
import ReportCard from "./ReportCard";

export default function ReportList({ ownOnly = false, userId, limit = 0 }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deletingId, setDeletingId] = useState("");

  useEffect(() => {
    const reportsQuery = query(collection(db, "reports"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(reportsQuery, (snapshot) => {
      let items = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
      if (ownOnly) items = items.filter((item) => item.userId === userId);
      if (limit) items = items.slice(0, limit);
      setReports(items);
      setLoading(false);
    }, (err) => {
      console.error(err);
      setError("Could not load reports. Check your Firebase setup and security rules.");
      setLoading(false);
    });

    return unsubscribe;
  }, [ownOnly, userId, limit]);

  async function deleteReport(report) {
    if (!window.confirm(`Delete "${report.title}"? This cannot be undone.`)) return;

    setDeletingId(report.id);
    setError("");
    setNotice("");
    try {
      await deleteDoc(doc(db, "reports", report.id));
      setNotice("Report deleted.");
    } catch (deleteError) {
      console.error("Could not delete report:", deleteError);
      setError(deleteError.code === "permission-denied"
        ? "You cannot delete this report yet. Deploy the updated Firestore rules, then try again."
        : "Could not delete this report. Please try again.");
    } finally {
      setDeletingId("");
    }
  }

  if (loading) return <p className="muted">Loading reports...</p>;
  if (error && !reports.length) return <div className="alert error">{error}</div>;

  return (
    <>
      {notice && <div className="alert success" role="status">{notice}</div>}
      {error && <div className="alert error" role="alert">{error}</div>}
      {reports.length ? (
        <div className="report-grid">
          {reports.map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              onDelete={ownOnly ? () => deleteReport(report) : undefined}
              deleting={deletingId === report.id}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state"><div className="empty-icon">⌕</div><h3>No reports yet</h3><p>When community problems are reported, they will appear here.</p></div>
      )}
    </>
  );
}
