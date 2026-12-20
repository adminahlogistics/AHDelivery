export const RIDER_HUBS = [
  { id: "yaba", label: "Yaba" },
  { id: "oshodi", label: "Oshodi" },
  { id: "island", label: "Island" },
];

export function getRiderHub(zone) {
  if (typeof zone === "string") return zone;
  if (zone && typeof zone.hub === "string") return zone.hub;
  return "";
}

export function getRiderHubLabel(zone) {
  const hub = getRiderHub(zone);
  return RIDER_HUBS.find((item) => item.id === hub)?.label || (hub || "Not assigned");
}
