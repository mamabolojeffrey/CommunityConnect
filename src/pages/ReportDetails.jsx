import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { formatDate, statuses } from "../utils";
import ReportMap from "../components/ReportMap";
import ReportDiscussion from "../components/ReportDiscussion";

export default function ReportDetails() {
  const { id } = useParams();
  const { user, profile } = useAuth();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, "reports", id), (snapshot) => {
      setReport(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null);
      setLoading(false);
    }, () => setLoading(false));
    return unsubscribe;
  }, [id]);

  if (loading) return <div className="page-loading">Loading report...</div>;
  if (!report) return <div className="page"><div className="empty-state"><h2>Report not found</h2><Link to="/reports" className="text-link">Back to reports</Link></div></div>;

  const currentIndex = statuses.indexOf(report.status);
  return (
    <div className="page narrow-page">
      <Link to="/reports" className="back-link">← Back to community reports</Link>
      <article className="detail-card">
        {report.imageUrl && <img className="detail-image" src={report.imageUrl} alt={report.title} />}
        <div className="detail-content">
          <div className="card-topline"><span className="category-tag">{report.category}</span><span className={`status status-${report.status.toLowerCase().replaceAll(" ", "-")}`}>{report.status}</span></div>
          <h1>{report.title}</h1>
          <p className="muted small">Reported by {report.userName || "Resident"} · {formatDate(report.createdAt)}</p>
          <p className="detail-description">{report.description}</p>
          <div className="detail-location"><strong>Location</strong><p>⌖ {report.location}</p></div>
          {Number.isFinite(report.latitude) && Number.isFinite(report.longitude) && (
            <ReportMap reports={[report]} />
          )}
          <h3>Report progress</h3>
          <div className="progress-list">
            {statuses.map((status, index) => <div className={`progress-step ${index <= currentIndex ? "completed" : ""}`} key={status}><span className="progress-dot">{index < currentIndex ? "✓" : index + 1}</span><span>{status}</span></div>)}
          </div>
          <ReportDiscussion reportId={id} user={user} profile={profile} />
        </div>
      </article>
    </div>
  );
}
