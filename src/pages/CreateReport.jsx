import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { addDoc, collection, onSnapshot, serverTimestamp } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { db, storage } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { categories, distanceInMeters } from "../utils";
import { LocationPicker } from "../components/ReportMap";

export default function CreateReport() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [coordinates, setCoordinates] = useState(null);
  const [reports, setReports] = useState([]);
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitStage, setSubmitStage] = useState("");

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "reports"), (snapshot) => {
      setReports(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
    }, (loadError) => {
      console.error("Could not check nearby reports:", loadError);
    });
    return unsubscribe;
  }, []);

  const nearbyReports = useMemo(() => {
    if (!coordinates) return [];
    return reports
      .filter((report) => report.category === category && report.status !== "Resolved")
      .map((report) => ({
        ...report,
        distance: Number.isFinite(report.latitude) && Number.isFinite(report.longitude)
          ? distanceInMeters(coordinates, { latitude: report.latitude, longitude: report.longitude })
          : Infinity
      }))
      .filter((report) => report.distance <= 1000)
      .sort((first, second) => first.distance - second.distance)
      .slice(0, 3);
  }, [reports, coordinates, category]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!title.trim() || !description.trim() || !location.trim() || !coordinates) {
      setError("Please enter the report details and select its location on the map.");
      return;
    }
    if (image && !image.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }
    if (image && image.size > 5 * 1024 * 1024) {
      setError("The image must be smaller than 5 MB.");
      return;
    }

    setBusy(true);
    setError("");
    setSubmitStage(image ? "Uploading photo..." : "Saving report...");
    try {
      let imageUrl = "";
      let photoWarning = "";
      if (image) {
        setSubmitStage("Uploading photo...");
        try {
          const safeFileName = image.name.replace(/[^\w.-]/g, "_");
          const imageRef = ref(storage, `report-images/${user.uid}/${Date.now()}-${safeFileName}`);
          const uploadTask = uploadBytesResumable(imageRef, image);
          let timeoutId;
          let uploadResult;

          try {
            const timeout = new Promise((_, reject) => {
              timeoutId = window.setTimeout(() => {
                uploadTask.cancel();
                reject(Object.assign(new Error("Photo upload timed out."), { code: "storage/timeout" }));
              }, 20_000);
            });
            uploadResult = await Promise.race([uploadTask, timeout]);
          } finally {
            window.clearTimeout(timeoutId);
          }

          imageUrl = await getDownloadURL(uploadResult.ref);
        } catch (uploadError) {
          console.error("Report photo upload failed:", uploadError);
          const code = uploadError?.code;
          if (code === "storage/unauthorized") {
            photoWarning = "Storage rules rejected the photo. Deploy storage.rules and try again.";
          } else if (code === "storage/bucket-not-found") {
            photoWarning = "The configured Firebase Storage bucket was not found. Check the bucket name in Firebase project settings.";
          } else if (code === "storage/timeout") {
            photoWarning = "Photo upload timed out. Check that Storage is enabled and its bucket is configured correctly.";
          } else {
            photoWarning = `Photo upload failed${code ? ` (${code})` : ""}. Check Firebase Storage setup and rules.`;
          }
        }
      }

      setSubmitStage("Saving report...");
      await addDoc(collection(db, "reports"), {
        title: title.trim(),
        category,
        description: description.trim(),
        location: location.trim(),
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        imageUrl,
        userId: user.uid,
        userName: profile?.fullName || user.displayName || "Resident",
        status: "Submitted",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        statusHistory: [{ status: "Submitted", date: new Date().toISOString() }]
      });
      navigate("/my-reports", {
        state: { notice: photoWarning ? `Report submitted without its photo. ${photoWarning}` : "" }
      });
    } catch (err) {
      console.error("Report submission failed:", err);
      if (err?.code === "permission-denied") {
        setError("Firestore rejected this report. Deploy firestore.rules and confirm your account has a user profile.");
      } else {
        setError(`Your report could not be submitted${err?.code ? ` (${err.code})` : ""}. Check Firebase and try again.`);
      }
    } finally {
      setBusy(false);
      setSubmitStage("");
    }
  }

  return (
    <div className="page narrow-page">
      <div className="page-heading"><div><span className="eyebrow">Make a difference</span><h1>Report a problem</h1><p className="muted">Give enough information to help people understand the issue.</p></div></div>
      <form className="form-card" onSubmit={handleSubmit}>
        {error && <div className="alert error">{error}</div>}
        <label>Report title<input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength="80" placeholder="e.g. Large pothole on Main Road" /></label>
        <label>Problem category<select value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Description<textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows="5" maxLength="1000" placeholder="Describe what happened and why it needs attention..." /></label>
        <label>Location<input value={location} onChange={(e) => setLocation(e.target.value)} required maxLength="200" placeholder="Street, suburb or nearby landmark" /></label>
        <div>
          <div className="map-instructions">
            <p>Click the map to pin the report location.</p>
            <button type="button" className="text-button" onClick={() => {
              if (!navigator.geolocation) {
                setError("Your browser does not support location access.");
                return;
              }
              navigator.geolocation.getCurrentPosition(
                ({ coords }) => setCoordinates({ latitude: coords.latitude, longitude: coords.longitude }),
                () => setError("Could not get your location. You can still pin it on the map.")
              );
            }}>Use my location</button>
          </div>
          <LocationPicker location={coordinates} onSelect={setCoordinates} />
          {coordinates && <p className="muted small">Pinned: {coordinates.latitude.toFixed(5)}, {coordinates.longitude.toFixed(5)}</p>}
        </div>
        {nearbyReports.length > 0 && (
          <div className="nearby-reports">
            <strong>Similar reports nearby</strong>
            <p>Check these before submitting another report:</p>
            {nearbyReports.map((report) => (
              <Link key={report.id} to={`/reports/${report.id}`}>
                {report.title} · {Math.round(report.distance)} m away
              </Link>
            ))}
          </div>
        )}
        <label className="upload-box">Photograph <span className="muted small">(optional, maximum 5 MB)</span><input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0] || null)} /></label>
        {image && <div className="file-name">{image.name} <button type="button" className="text-button" onClick={() => setImage(null)} disabled={busy}>Remove photo</button></div>}
        <div className="form-note">Please do not include private information or photographs of people without their permission.</div>
        <div className="form-actions"><button type="button" className="button button-outline" onClick={() => navigate(-1)} disabled={busy}>Cancel</button><button className="button" disabled={busy}>{busy ? submitStage : "Submit report →"}</button></div>
      </form>
    </div>
  );
}
