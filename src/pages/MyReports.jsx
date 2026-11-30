import { useAuth } from "../context/AuthContext";
import ReportList from "../components/ReportList";
import { useLocation } from "react-router-dom";

export default function MyReports() {
  const { user } = useAuth();
  const { state } = useLocation();
  return (
    <div className="page">
      <div className="page-heading"><div><span className="eyebrow">Your submissions</span><h1>My reports</h1><p className="muted">Follow the progress of problems you have reported.</p></div></div>
      {state?.notice && <div className="alert error" role="status">{state.notice}</div>}
      <ReportList ownOnly userId={user.uid} />
    </div>
  );
}
