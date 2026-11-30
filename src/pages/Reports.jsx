import { useMemo, useState } from "react";
import ReportList from "../components/ReportList";
import { categories, statuses } from "../utils";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { useEffect } from "react";
import { db } from "../firebase";
import ReportCard from "../components/ReportCard";
import ReportMap from "../components/ReportMap";
import { useAuth } from "../context/AuthContext";

export default function Reports() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [status, setStatus] = useState("All statuses");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(query(collection(db, "reports"), orderBy("createdAt", "desc")), (snapshot) => {
      setReports(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
      setLoading(false);
    }, () => setLoading(false));
    return unsubscribe;
  }, []);

  const filtered = useMemo(() => reports.filter((report) => {
    const text = `${report.title} ${report.description} ${report.location}`.toLowerCase();
    return text.includes(search.toLowerCase())
      && (category === "All categories" || report.category === category)
      && (status === "All statuses" || report.status === status);
  }), [reports, search, category, status]);

  return (
    <div className="page">
      <div className="page-heading"><div><span className="eyebrow">See what's happening</span><h1>Community reports</h1><p className="muted">Browse problems shared by residents.</p></div></div>
      <div className="filters">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search reports or locations..." />
        <select value={category} onChange={(e) => setCategory(e.target.value)}><option>All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}><option>All statuses</option>{statuses.map((item) => <option key={item}>{item}</option>)}</select>
      </div>
      {loading ? <p className="muted">Loading reports...</p> : (
        <>
          <h2 className="map-heading">Reports on the map</h2>
          <ReportMap reports={filtered} />
          {filtered.length ? <div className="report-grid">{filtered.map((report) => <ReportCard key={report.id} report={report} isOwnReport={report.userId === user?.uid} />)}</div> : <div className="empty-state"><h3>No matching reports</h3><p>Try changing your search or filters.</p></div>}
        </>
      )}
    </div>
  );
}
