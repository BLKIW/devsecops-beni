import {
  Calculator,
  ChartColumn,
  ChartLine,
  Download,
  Flame,
  FlaskConical,
  Gauge,
  Minus,
  Pause,
  Play,
  Plus,
  ScrollText,
  Settings,
  SlidersHorizontal,
  Target,
  Thermometer,
  Usb,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { api } from "./api.js";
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

function Trends({ points }) {
  const [windowSize, setWindowSize] = useState(300);
  const [paused, setPaused] = useState(null);
  const samples = paused ?? points;
  const end = samples.at(-1)?.time ?? 0;
  const visible = samples.filter((p) => end - p.time <= windowSize * 1000);
  const temps = visible.map((p) => p.temperature);
  const traces = [
    ["temperature", "Température", "var(--temp)"],
    ["setpoint", "Consigne", "var(--sp)"],
    ["output", "Chauffage (%)", "var(--heat)"],
  ];
  function download() {
    const csv = [
      "date,temperature,consigne,puissance",
      ...visible.map((p) =>
        [
          new Date(p.time).toISOString(),
          p.temperature,
          p.setpoint,
          p.output,
        ].join(","),
      ),
    ].join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = "mesures-simulation.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }
  return (
    <div className="card">
      <div className="chart-head">
        <h2>
          <ChartLine size={16} aria-hidden="true" /> Évolution temps réel
        </h2>
        <div className="spacer" />
        <div className="seg">
          {[60, 300, 900].map((w) => (
            <button
              className={w === windowSize ? "on" : ""}
              key={w}
              onClick={() => setWindowSize(w)}
            >
              {w / 60} min
            </button>
          ))}
        </div>
        <button
          className="btn ghost sm"
          onClick={() => setPaused(paused ? null : points)}
        >
          {paused ? (
            <Play size={15} aria-hidden="true" />
          ) : (
            <Pause size={15} aria-hidden="true" />
          )}
          {paused ? "Reprendre" : "Pause"}
        </button>
        <button
          className="btn ghost sm"
          disabled={!visible.length}
          onClick={download}
        >
          <Download size={16} aria-hidden="true" /> CSV
        </button>
      </div>
      <div className="legend">
        {traces.map(([key, label, color]) => (
          <span key={key}>
            <i style={{ background: color }} />
            {label}
          </span>
        ))}
      </div>
      <div className="chart-wrap">
        <svg
          viewBox="0 0 550 330"
          role="img"
          aria-label="Température, consigne et puissance en fonction du temps"
        >
          {[0, 20, 40, 60, 80, 100].map((n) => (
            <g key={n} transform={`translate(0 ${295 - n * 2.7})`}>
              <text y="4">{n}°</text>
              <line x1="40" x2="502" stroke="var(--line)" />
              <text x="510" y="4">
                {n}%
              </text>
            </g>
          ))}
          {[0, 0.25, 0.5, 0.75, 1].map((f) => (
            <g key={f} transform={`translate(${40 + 462 * f} 0)`}>
              <line y1="25" y2="295" stroke="var(--line)" />
              <text textAnchor="middle" y="317">
                {f === 1 ? "0 s" : `−${(1 - f) * windowSize} s`}
              </text>
            </g>
          ))}
          {traces.map(([key, , color]) => (
            <g key={key}>
              <polyline
                fill="none"
                stroke={color}
                strokeWidth="2.4"
                strokeDasharray={key === "setpoint" ? "6 4" : undefined}
                points={visible
                  .map((p) =>
                    [
                      502 - ((end - p.time) * 462) / (windowSize * 1000),
                      295 - p[key] * 2.7,
                    ].join(","),
                  )
                  .join(" ")}
              />
              {visible.length > 0 && (
                <circle
                  cx="502"
                  cy={295 - visible.at(-1)[key] * 2.7}
                  r="3"
                  fill={color}
                />
              )}
            </g>
          ))}
        </svg>
      </div>
      <div className="legend">
        {temps.length > 0 && (
          <>
            Min. {format(Math.min(...temps))} °C · Max.{" "}
            {format(Math.max(...temps))} °C
          </>
        )}
      </div>
    </div>
  );
}
function App() {
  const [draft, setDraft] = useState(null);
  const [events, setEvents] = useState([]);
  function log(message) {
    setEvents((old) =>
      [new Date().toLocaleTimeString("fr-FR") + "  " + message, ...old].slice(
        0,
        60,
      ),
    );
  }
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
      if (sample.available) {
        const point = { ...sample, time: Date.now() };
        setPoints((current) => [...current.slice(-899), point]);
      } else setPoints([]);
    };
    source.onopen = () => log("Flux connecté");
    source.onerror = () => {
      setLive(false);
      log("Flux interrompu");
    };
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
  const target = draft ?? state?.setpoint ?? "";
  function adjust(delta) {
    setDraft(Math.min(70, Math.max(20, Number(target) + delta)));
  }
  function command(action, payload, message) {
    perform(async () => {
      const result = await api("/commands/" + action, payload);
      setState(result);
      log(message);
      if ("setpoint" in payload) setDraft(null);
    });
  }
  const active = state?.running;
  const temperatures = points.map((p) => p.temperature);
  return (
    <>
      <header>
        <div className="brand">
          <div className="logo">
            <Thermometer aria-hidden="true" strokeWidth={2.2} />
          </div>
          <div>
            <h1>EDUKIT200 · Chauffage intelligent</h1>
            <small role="heading" aria-level="2">
              Supervision thermique
            </small>
          </div>
        </div>
        <div className="spacer" />
        <span className="pill" role="status">
          <i className={live ? "dot ok" : "dot bad"} />
          {!live
            ? "Flux indisponible"
            : simulated
              ? "Simulation active"
              : "Matériel en lecture seule"}
        </span>
        <span className="pill mono">
          {new Date().toLocaleTimeString("fr-FR")}
        </span>
      </header>
      <main>
        {(error || state?.fault) && (
          <div id="fault" className="show" role="alert">
            {error || state.fault}
          </div>
        )}
        <section className="kpis">
          <div className="card kpi t">
            <h2>
              <Thermometer size={16} aria-hidden="true" /> Température mesurée
            </h2>
            <div className="val">
              {format(state?.temperature)}
              <small> °C</small>
            </div>
            <div className="sub">
              {simulated ? "Capteur simulé" : "Mesure indisponible"}
            </div>
          </div>
          <div className="card kpi s">
            <h2>
              <Target size={16} aria-hidden="true" /> Consigne active
            </h2>
            <div className="val">{format(state?.setpoint, " °C")}</div>
            <div className="sub">Erreur · {format(state?.error, " °C")}</div>
          </div>
          <div className="card kpi h">
            <h2>
              <Flame size={16} aria-hidden="true" /> Puissance chauffage
            </h2>
            <div className="val">
              {format(state?.output)}
              <small> %</small>
            </div>
            <div className="bar">
              <i style={{ width: (state?.output ?? 0) + "%" }} />
            </div>
          </div>
          <div className="card kpi">
            <h2>
              <Settings size={16} aria-hidden="true" /> État du système
            </h2>
            <div className="state-badge">
              <span className={active && live ? "dot ok" : "dot"} />
              {!live || !simulated
                ? "Indisponible"
                : state.fault
                  ? "Défaut"
                  : active
                    ? "En marche"
                    : "À l’arrêt"}
            </div>
            <div className="sub">
              {simulated &&
                (state.mode === "automatic"
                  ? "Régulation automatique · PID"
                  : "Régulation manuelle")}
            </div>
          </div>
        </section>
        <section className="grid">
          <div className="col">
            <div className="card">
              <h2>
                <SlidersHorizontal size={16} aria-hidden="true" /> Commande{" "}
                <span className="tag">plage 20 – 70 °C</span>
              </h2>
              <fieldset disabled={!canControl}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    command(
                      "configure",
                      { setpoint: Number(target) },
                      "Consigne appliquée · " + target + " °C",
                    );
                  }}
                >
                  <div className="sp-ctl">
                    <button
                      type="button"
                      className="round"
                      aria-label="Diminuer la consigne"
                      onClick={() => adjust(-0.5)}
                    >
                      <Minus size={20} aria-hidden="true" />
                    </button>
                    <input
                      className="big"
                      type="number"
                      required
                      min="20"
                      max="70"
                      step="any"
                      aria-label="Consigne (°C)"
                      value={target}
                      onChange={(e) => setDraft(e.target.value)}
                    />
                    <button
                      type="button"
                      className="round"
                      aria-label="Augmenter la consigne"
                      onClick={() => adjust(0.5)}
                    >
                      <Plus size={20} aria-hidden="true" />
                    </button>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="70"
                    step=".5"
                    value={target}
                    aria-label="Curseur de consigne"
                    onChange={(e) => setDraft(e.target.value)}
                  />
                  <div className="presets">
                    {[30, 40, 50, 60, 70].map((n) => (
                      <button
                        type="button"
                        className="chip"
                        key={n}
                        onClick={() => setDraft(n)}
                      >
                        {n}°
                      </button>
                    ))}
                  </div>
                  <button className="btn primary" aria-label="Appliquer">
                    Appliquer la consigne
                  </button>
                </form>
                <div className="sep" />
                <div className="row">
                  <label>Chauffage</label>
                  <button
                    className={active ? "switch on" : "switch"}
                    disabled={!!state?.fault && !active}
                    aria-pressed={!!active}
                    aria-label={active ? "Arrêter" : "Démarrer"}
                    onClick={() =>
                      command(
                        active ? "stop" : "start",
                        {},
                        active ? "Chauffage arrêté" : "Chauffage démarré",
                      )
                    }
                  />
                </div>
                <div className="row">
                  <label>Régulation</label>
                  <div className="seg">
                    {["automatic", "manual"].map((mode) => (
                      <button
                        key={mode}
                        className={state?.mode === mode ? "on" : ""}
                        onClick={() =>
                          command("configure", { mode }, "Régulation modifiée")
                        }
                      >
                        {mode === "automatic" ? "Auto · PID" : "Manuel"}
                      </button>
                    ))}
                  </div>
                </div>
                {state?.mode === "manual" && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      command(
                        "configure",
                        { power: Number(e.target.elements.power.value) },
                        "Puissance appliquée",
                      );
                    }}
                  >
                    <label>
                      Puissance manuelle (%)
                      <input
                        type="number"
                        name="power"
                        min="0"
                        max="100"
                        step="any"
                        required
                        defaultValue={state.power}
                      />
                    </label>
                    <button className="btn ghost">
                      Appliquer la puissance
                    </button>
                  </form>
                )}
              </fieldset>
            </div>
            {simulated && (
              <div className="card gauge">
                <h2>
                  <Gauge size={16} aria-hidden="true" /> Jauge thermique
                </h2>
                <svg viewBox="0 0 200 126" aria-hidden="true">
                  <defs>
                    <linearGradient
                      id="gGrad"
                      gradientUnits="userSpaceOnUse"
                      x1="20"
                      y1="0"
                      x2="180"
                      y2="0"
                    >
                      <stop offset="0" stopColor="#38bdf8" />
                      <stop offset=".5" stopColor="#fbbf24" />
                      <stop offset="1" stopColor="#ef4444" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M20 100 A80 80 0 0 1 180 100"
                    fill="none"
                    stroke="#0b1428"
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                  <path
                    id="gFg"
                    d="M20 100 A80 80 0 0 1 180 100"
                    fill="none"
                    stroke="url(#gGrad)"
                    strokeWidth="14"
                    strokeLinecap="round"
                    strokeDasharray="251.33"
                    strokeDashoffset={
                      251.33 * (1 - (state?.temperature ?? 0) / 100)
                    }
                  />
                  <line
                    id="gSp"
                    x1="10"
                    y1="100"
                    x2="30"
                    y2="100"
                    transform={`rotate(${state.setpoint * 1.8} 100 100)`}
                    stroke="#fff"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <text
                    x="20"
                    y="120"
                    fill="#5d6f93"
                    fontSize="9"
                    textAnchor="middle"
                  >
                    0°
                  </text>
                  <text
                    x="180"
                    y="120"
                    fill="#5d6f93"
                    fontSize="9"
                    textAnchor="middle"
                  >
                    100°
                  </text>
                  <text
                    id="gTxt"
                    x="100"
                    y="92"
                    fill="#e8eefb"
                    fontSize="28"
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    {format(state.temperature)}
                  </text>
                  <text
                    x="100"
                    y="108"
                    fill="#8fa1c4"
                    fontSize="9"
                    textAnchor="middle"
                  >
                    °C · trait blanc = consigne
                  </text>
                </svg>
              </div>
            )}
          </div>
          <div className="col">
            <Trends points={points} />
            <div className="card">
              <h2>
                <ScrollText size={16} aria-hidden="true" /> Journal d’événements
                <span className="tag">
                  <button
                    className="btn ghost sm"
                    onClick={() => setEvents([])}
                  >
                    Vider
                  </button>
                </span>
              </h2>
              <div id="log">
                {events.map((message, i) => (
                  <div key={i}>{message}</div>
                ))}
              </div>
            </div>
            <section className="card records" aria-labelledby="experiments">
              <h2 id="experiments">
                <FlaskConical size={16} aria-hidden="true" /> Expérimentations
              </h2>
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
                  <button
                    className="btn primary sm"
                    disabled={!canControl || state.experiment_id != null}
                  >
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
          <div className="col">
            <div className="card">
              <h2>
                <Calculator size={16} aria-hidden="true" /> Régulateur PID
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  command(
                    "configure",
                    Object.fromEntries(
                      [...new FormData(e.currentTarget)].map(([k, v]) => [
                        k,
                        Number(v),
                      ]),
                    ),
                    "Gains PID appliqués",
                  );
                }}
              >
                <fieldset disabled={!canControl} key={String(simulated)}>
                  <div className="fields">
                    {fields.slice(2).map(([name, label, min, max]) => (
                      <div key={name}>
                        <label htmlFor={name}>{label}</label>
                        <input
                          id={name}
                          name={name}
                          type="number"
                          min={min}
                          max={max}
                          required
                          step="any"
                          defaultValue={state?.[name]}
                        />
                      </div>
                    ))}
                  </div>
                  <button className="btn ghost" style={{ marginTop: 10 }}>
                    Envoyer les gains
                  </button>
                </fieldset>
              </form>
            </div>
            <div className="card">
              <h2>
                <ChartColumn size={16} aria-hidden="true" /> Performance
              </h2>
              <div className="stats">
                {[
                  ["T° min", Math.min(...temperatures)],
                  ["T° max", Math.max(...temperatures)],
                  ["Ambiante", state?.ambient],
                  ["Écart", state?.error],
                ].map(([label, value]) => (
                  <div key={label} className="stat">
                    <span>{label}</span>
                    <b>{format(value, " °C")}</b>
                  </div>
                ))}
              </div>
            </div>
            <section className="card records" aria-labelledby="devices">
              <h2 id="devices">
                <Usb size={16} aria-hidden="true" /> Périphériques USB-série
              </h2>
              <button
                className="btn primary"
                disabled={busy}
                onClick={() =>
                  perform(async () => setPorts(await api("/devices")))
                }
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
          </div>
        </section>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
