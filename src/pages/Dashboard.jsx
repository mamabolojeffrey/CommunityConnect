import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ReportList from "../components/ReportList";

export default function Dashboard() {
  const { profile } = useAuth();

  return (
    <div className="page">
      <div className="page-heading">
        <div><span className="eyebrow">Your community space</span><h1>Hello, {profile?.fullName?.split(" ")[0] || "there"}.</h1><p className="muted">Here is what's happening in your community.</p></div>
        <Link to="/create-report" className="button">+ Report a problem</Link>
      </div>
      <div className="info-banner"><div className="banner-icon">✳</div><div><strong>See something that needs attention?</strong><p>Share the details so others can be aware of the issue too.</p></div><Link to="/create-report" className="text-link">Create report →</Link></div>
      <div className="section-title-row"><div><h2>Recent community reports</h2><p className="muted">Latest issues shared by residents.</p></div><Link to="/reports" className="text-link">View all →</Link></div>
      <ReportList limit={6} />
    </div>
  );
}
