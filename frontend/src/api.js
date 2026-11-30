export async function api(path, data) {
  const response = await fetch(
    "/api" + path,
    data === undefined
      ? undefined
      : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
  );
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Requête refusée.");
  return result;
}

export function appendPoint(points, sample) {
  if (!Number.isFinite(sample.temperature)) return points;
  return [...points.slice(-89), sample.temperature];
}
