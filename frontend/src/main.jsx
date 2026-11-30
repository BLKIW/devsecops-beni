import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { api, appendPoint } from "./api.js";
import "./styles.css";

const fields = [
  ["setpoint", "Consigne (°C)", 20, 70],
  ["power", "Puissance manuelle (%)", 0, 100],
  ["kp", "Kp", 0, 50],
  ["ki", "Ki", 0, 10],
  ["kd", "Kd", 0, 20],
];

const format = (value, suffix = "") =>
  Number.isFinite(value) ? value.toFixed(1).replace(".", ",") + suffix : "—";

function Chart({ points }) {
  const min = Math.min(20, ...points);
  const max = Math.max(75, ...points);
  const line = points
    .map((value, i) =>
      [
        i * (560 / Math.max(1, points.length - 1)),
        150 - ((value - min) / (max - min)) * 130,
      ].join(","),
    )
    .join(" ");
  return (
    <figure>
      <svg
        viewBox="0 0 560 165"
        role="img"
        aria-label="Courbe des dernières températures en degrés Celsius"
      >
        {[20, 63, 106, 150].map((y) => (
          <line key={y} x1="0" y1={y} x2="560" y2={y} />
        ))}
        <polyline points={line} />
      </svg>
      <figcaption>
        {format(min, " °C")} à {format(max, " °C")} · {points.length} mesures
      </figcaption>
    </figure>
  );
}

function App() {
  const [state, setState] = useState(null);
  const [points, setPoints] = useState([]);
  const [live, setLive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [ports, setPorts] = useState(null);
  const [selected, setSelected] = useState(null);

  async function refresh() {
    const [experiments, notices] = await Promise.all([
      api("/experiments"),
      api("/alerts"),
    ]);
    setHistory(experiments);
    setAlerts(notices);
  }

  useEffect(() => {
    const source = new EventSource("/api/stream");
    source.onmessage = (event) => {
      const sample = JSON.parse(event.data);
      setState(sample);
      setLive(true);
      setPoints((current) => appendPoint(current, sample));
    };
    source.onerror = () => setLive(false);
    refresh().catch((failure) => setError(failure.message));
    return () => source.close();
  }, []);

  async function perform(operation) {
    setBusy(true);
    setError("");
    try {
      await operation();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  const canControl = live && state?.available && !busy;
  const simulated = state?.device_mode === "simulation";

  return (
    <main>
      <header>
        <div>
          <span className="eyebrow">DEVSECOPS BENI</span>
          <h1>Supervision thermique</h1>
        </div>
        <p className="status" role="status">
          {!live
            ? "Flux indisponible"
            : simulated
              ? "Simulation active"
              : "Matériel en lecture seule"}
        </p>
      </header>
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
      {state?.fault && (
        <p className="notice" role="alert">
          Défaut simulateur · {state.fault}
        </p>
      )}
      <section className="monitor" aria-labelledby="measurements">
        <h2 id="measurements">Mesures en direct</h2>
        <dl className="metrics">
          <div>
            <dt>Température</dt>
            <dd>{format(state?.temperature, " °C")}</dd>
          </div>
          <div>
            <dt>Consigne</dt>
            <dd>{format(state?.setpoint, " °C")}</dd>
          </div>
          <div>
            <dt>Puissance</dt>
            <dd>{format(state?.output, " %")}</dd>
          </div>
          <div>
            <dt>Erreur</dt>
            <dd>{format(state?.error, " °C")}</dd>
          </div>
        </dl>
        <Chart points={points} />
      </section>
      <div className="grid">
        <section aria-labelledby="controls">
          <h2 id="controls">Réglages</h2>
          {simulated && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                const payload = Object.fromEntries(
                  fields.map(([name]) => [name, Number(data.get(name))]),
                );
                payload.mode = data.get("mode");
                perform(() => api("/commands/configure", payload));
              }}
            >
              <fieldset disabled={!canControl}>
                <label>
                  Régulation
                  <select name="mode" defaultValue={state.mode}>
                    <option value="automatic">Automatique</option>
                    <option value="manual">Manuelle</option>
                  </select>
                </label>
                {fields.map(([name, label, min, max]) => (
                  <label key={name}>
                    {label}
                    <input
                      name={name}
                      type="number"
                      min={min}
                      max={max}
                      step="any"
                      defaultValue={state[name]}
                      required
                    />
                  </label>
                ))}
                <button>Appliquer</button>
              </fieldset>
            </form>
          )}
          <div className="actions">
            <button
              disabled={!canControl || state.running || Boolean(state.fault)}
              onClick={() => perform(() => api("/commands/start", {}))}
            >
              Démarrer
            </button>
            <button
              className="secondary"
              disabled={!canControl || !state.running}
              onClick={() => perform(() => api("/commands/stop", {}))}
            >
              Arrêter
            </button>
          </div>
        </section>
        <section aria-labelledby="experiments">
          <h2 id="experiments">Expérimentations</h2>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const name = new FormData(event.currentTarget).get("name");
              perform(async () => {
                await api("/experiments", { name });
                await refresh();
              });
            }}
          >
            <label>
              Nom
              <input name="name" required maxLength={80} />
            </label>
            <div className="actions">
              <button disabled={!canControl || state.experiment_id != null}>
                Enregistrer
              </button>
              <button
                type="button"
                className="secondary"
                disabled={!canControl || state.experiment_id == null}
                onClick={() =>
                  perform(async () => {
                    await api("/experiments/finish", {});
                    await refresh();
                  })
                }
              >
                Terminer
              </button>
            </div>
          </form>
          <ul>
            {history.map(({ id, name, finished_at }) => (
              <li key={id}>
                <span>
                  {name}
                  {finished_at == null ? " · en cours" : ""}
                </span>
                <button
                  className="secondary"
                  onClick={() =>
                    perform(async () =>
                      setSelected(
                        await api("/experiments/" + id + "/measurements"),
                      ),
                    )
                  }
                >
                  Mesures
                </button>
                <a href={"/api/experiments/" + id + "/export"}>CSV</a>
              </li>
            ))}
          </ul>
          {selected && (
            <p role="status">
              {selected.length} mesures chargées. Dernière température ·{" "}
              {format(selected.at(-1)?.temperature, " °C")}
            </p>
          )}
          {alerts.length > 0 && (
            <ul aria-label="Alertes">
              {alerts.map((alert) => (
                <li key={alert.id}>{alert.code}</li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <section aria-labelledby="devices">
        <h2 id="devices">Périphériques USB-série</h2>
        <button
          className="secondary"
          disabled={busy}
          onClick={() => perform(async () => setPorts(await api("/devices")))}
        >
          Détecter les ports
        </button>
        {ports && (
          <p role="status">
            {ports.ambiguous
              ? "Plusieurs candidats USB."
              : ports.candidate
                ? "Candidat USB détecté. Protocole à vérifier."
                : "Aucun EDUKIT identifié."}
          </p>
        )}
        {ports && (
          <ul>
            {ports.ports.map((port) => (
              <li key={port.port}>
                {port.port} · {port.vid}:{port.pid} · {port.description}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
