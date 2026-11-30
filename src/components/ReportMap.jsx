import { useEffect } from "react";
import L from "leaflet";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";

const defaultCenter = [-26.2041, 28.0473];

function MapClick({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect({ latitude: event.latlng.lat, longitude: event.latlng.lng });
    }
  });
  return null;
}

function MoveToLocation({ location }) {
  const map = useMap();

  useEffect(() => {
    if (location) map.setView([location.latitude, location.longitude], Math.max(map.getZoom(), 14));
  }, [location, map]);

  return null;
}

function FitReports({ reports }) {
  const map = useMap();

  useEffect(() => {
    if (reports.length > 1) {
      map.fitBounds(L.latLngBounds(reports.map((report) => [report.latitude, report.longitude])), { padding: [24, 24] });
    }
  }, [map, reports]);

  return null;
}

export function LocationPicker({ location, onSelect }) {
  return (
    <MapContainer className="report-map location-picker" center={defaultCenter} zoom={12} scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapClick onSelect={onSelect} />
      <MoveToLocation location={location} />
      {location && (
        <CircleMarker center={[location.latitude, location.longitude]} radius={9} pathOptions={{ color: "#1c5142" }}>
          <Popup>Selected report location</Popup>
        </CircleMarker>
      )}
    </MapContainer>
  );
}

export default function ReportMap({ reports }) {
  const mappedReports = reports.filter(
    (report) => Number.isFinite(report.latitude) && Number.isFinite(report.longitude)
  );
  const firstReport = mappedReports[0];
  const center = firstReport ? [firstReport.latitude, firstReport.longitude] : defaultCenter;

  return (
    <MapContainer className="report-map" center={center} zoom={firstReport ? 13 : 11} scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {mappedReports.map((report) => (
        <CircleMarker
          key={report.id}
          center={[report.latitude, report.longitude]}
          radius={9}
          pathOptions={{ color: "#1c5142" }}
        >
          <Popup>
            <strong>{report.title}</strong>
            <br />
            {report.category} · {report.status}
            <br />
            <a href={`/reports/${report.id}`}>View report</a>
          </Popup>
        </CircleMarker>
      ))}
      <FitReports reports={mappedReports} />
    </MapContainer>
  );
}
