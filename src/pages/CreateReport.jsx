import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { addDoc, collection, onSnapshot, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { categories, distanceInMeters } from "../utils";
import { LocationPicker } from "../components/ReportMap";

const MAX_PHOTO_DATA_URL_LENGTH = 750_000;

async function getAddress(latitude, longitude) {
  const params = new URLSearchParams({
    format: "jsonv2",
    lat: latitude,
    lon: longitude,
    addressdetails: "1",
    zoom: "18"
  });
  const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params}`);
  if (!response.ok) throw new Error("Address lookup failed.");

  const result = await response.json();
  const address = result.address || {};
  const parts = [
    [address.house_number, address.road].filter(Boolean).join(" "),
    address.suburb || address.neighbourhood,
    address.city || address.town || address.village,
    address.postcode
  ].filter(Boolean);

  return (parts.length ? [...new Set(parts)].join(", ") : result.display_name || "").slice(0, 200);
}

async function compressPhoto(image) {
  const bitmap = await createImageBitmap(image);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Could not prepare the photo.");
  }

  let compressed;
  for (const maxDimension of [1200, 1000, 800, 600]) {
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.7, 0.55, 0.4]) {
      compressed = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (blob) => blob ? resolve(blob) : reject(new Error("Could not compress the photo.")),
          "image/jpeg",
          quality
        );
      });
      if (Math.ceil(compressed.size / 3) * 4 + 23 <= MAX_PHOTO_DATA_URL_LENGTH) break;
    }
    if (Math.ceil(compressed.size / 3) * 4 + 23 <= MAX_PHOTO_DATA_URL_LENGTH) break;
  }
  bitmap.close();

  if (!compressed || Math.ceil(compressed.size / 3) * 4 + 23 > MAX_PHOTO_DATA_URL_LENGTH) {
    throw new Error("This photo is too large to save in Firestore. Choose a smaller image.");
  }

  const imageUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string"
      ? resolve(reader.result)
      : reject(new Error("Could not read the compressed photo."));
    reader.onerror = () => reject(new Error("Could not read the compressed photo."));
    reader.readAsDataURL(compressed);
  });
  return imageUrl;
}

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
  const [findingLocation, setFindingLocation] = useState(false);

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

  async function useMyLocation() {
    setError("");
    if (!navigator.geolocation) {
      setError("Your browser does not support location access.");
      return;
    }

    setFindingLocation(true);
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      const selectedCoordinates = { latitude: coords.latitude, longitude: coords.longitude };
      setCoordinates(selectedCoordinates);
      try {
        const address = await getAddress(coords.latitude, coords.longitude);
        if (address) {
          setLocation(address);
        } else {
          setError("Could not find a street address for this location. You can enter it manually.");
        }
      } catch (lookupError) {
        console.error("Could not find address for location:", lookupError);
        setError("Your location was pinned, but its address could not be found. Enter the address manually.");
      } finally {
        setFindingLocation(false);
      }
    }, (locationError) => {
      console.error("Could not get device location:", locationError);
      setError(locationError.code === locationError.PERMISSION_DENIED
        ? "Allow location access in your browser, then try again."
        : "Could not get your location. You can still pin it on the map.");
      setFindingLocation(false);
    }, { enableHighAccuracy: true, timeout: 15_000 });
  }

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
    setSubmitStage(image ? "Preparing photo..." : "Saving report...");
    try {
      let imageUrl = "";
      if (image) {
        setSubmitStage("Preparing photo...");
        imageUrl = await compressPhoto(image);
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
      navigate("/my-reports");
    } catch (err) {
      console.error("Report submission failed:", err);
      if (err?.code === "permission-denied") {
        setError("Firestore rejected this report. Deploy firestore.rules and confirm your account has a user profile.");
      } else {
        setError(err?.message || `Your report could not be submitted${err?.code ? ` (${err.code})` : ""}. Check Firebase and try again.`);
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
            <button type="button" className="text-button" onClick={useMyLocation} disabled={findingLocation || busy}>
              {findingLocation ? "Finding address..." : "Use my location"}
            </button>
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
