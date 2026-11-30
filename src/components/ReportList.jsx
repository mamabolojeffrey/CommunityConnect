import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../firebase";
import ReportCard from "./ReportCard";

export default function ReportList({ ownOnly = false, userId, limit = 0 }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  if (loading) return <p className="muted">Loading reports...</p>;
  if (error) return <div className="alert error">{error}</div>;
  if (!reports.length) return <div className="empty-state"><div className="empty-icon">⌕</div><h3>No reports yet</h3><p>When community problems are reported, they will appear here.</p></div>;

  return <div className="report-grid">{reports.map((report) => <ReportCard key={report.id} report={report} />)}</div>;
}
