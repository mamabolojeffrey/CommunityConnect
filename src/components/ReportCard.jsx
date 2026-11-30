import { Link } from "react-router-dom";
import { formatDate } from "../utils";

export default function ReportCard({ report, onDelete, deleting = false, isOwnReport = false }) {
  return (
    <article className="report-card">
      {report.imageUrl ? (
        <img className="report-image" src={report.imageUrl} alt={report.title} />
      ) : (
        <div className="report-placeholder">Community report</div>
      )}
      <div className="report-card-content">
        <div className="card-topline">
          <span className="category-tag">{report.category}</span>
          {isOwnReport && <span className="own-report-tag">Your report</span>}
          <span className={`status status-${(report.status || "Submitted").toLowerCase().replaceAll(" ", "-")}`}>
            {report.status || "Submitted"}
          </span>
        </div>
        <h3>{report.title}</h3>
        <p className="muted clamp">{report.description}</p>
        <p className="location-line">⌖ {report.location}</p>
        <div className="card-bottom">
          <span className="muted small">{formatDate(report.createdAt)}</span>
          <Link to={`/reports/${report.id}`} className="text-link">View details →</Link>
        </div>
        {onDelete && (
          <button
            type="button"
            className="text-button danger-text"
            onClick={onDelete}
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete report"}
          </button>
        )}
      </div>
    </article>
  );
}
