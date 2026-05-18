import { useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, BarChart, Bar, Legend
} from "recharts";

const C = {
  bg: "#0f1117", sidebar: "#13151c", card: "#1a1d27", border: "#2a2d3a",
  teal: "#00d4aa", green: "#22c55e", red: "#ef4444", orange: "#f97316",
  yellow: "#eab308", blue: "#3b82f6", purple: "#a855f7", muted: "#6b7280",
  text: "#e2e8f0", sub: "#94a3b8",
};

// ─── MOCK DATA ────────────────────────────────────────────────────────────────

const ALL_EVENTS = [
  { id: "evt_01HB...KJ2", type: "invoice.paid", source: "Stripe", endpoint: "/billing/webhook", status: "Recovered", attempts: 3, time: "2m ago", size: "1.2KB" },
  { id: "evt_01HB...KJ3", type: "customer.created", source: "Auth0", endpoint: "/crm/sync", status: "Failed", attempts: 5, time: "5m ago", size: "0.8KB" },
  { id: "evt_01HB...KJ4", type: "invoice.payment_failed", source: "Stripe", endpoint: "/billing/webhook", status: "Failed", attempts: 4, time: "7m ago", size: "1.5KB" },
  { id: "evt_01HB...KJ5", type: "subscription.updated", source: "Stripe", endpoint: "/billing/webhook", status: "Success", attempts: 2, time: "10m ago", size: "0.9KB" },
  { id: "evt_01HB...KJ6", type: "customer.updated", source: "Auth0", endpoint: "/crm/sync", status: "Recovered", attempts: 3, time: "12m ago", size: "1.1KB" },
  { id: "evt_01HB...KJ7", type: "payment.succeeded", source: "Stripe", endpoint: "/payments/hook", status: "Success", attempts: 1, time: "15m ago", size: "1.3KB" },
  { id: "evt_01HB...KJ8", type: "subscription.canceled", source: "Stripe", endpoint: "/billing/webhook", status: "Failed", attempts: 4, time: "20m ago", size: "0.7KB" },
  { id: "evt_01HB...KJ9", type: "user.signup", source: "Auth0", endpoint: "/crm/sync", status: "Success", attempts: 1, time: "25m ago", size: "0.6KB" },
  { id: "evt_01HB...KA1", type: "payment.refunded", source: "Stripe", endpoint: "/payments/hook", status: "Success", attempts: 1, time: "30m ago", size: "1.0KB" },
  { id: "evt_01HB...KA2", type: "invoice.created", source: "Stripe", endpoint: "/billing/webhook", status: "Success", attempts: 1, time: "35m ago", size: "0.8KB" },
  { id: "evt_01HB...KA3", type: "track.pageview", source: "Analytics", endpoint: "/analytics/track", status: "Failed", attempts: 3, time: "40m ago", size: "0.4KB" },
  { id: "evt_01HB...KA4", type: "email.sent", source: "SendGrid", endpoint: "/email/notify", status: "Failed", attempts: 5, time: "45m ago", size: "0.5KB" },
];

const ALL_DELIVERIES = [
  { id: "del_001", event: "invoice.paid", endpoint: "/billing/webhook", attempt: 1, status: "Timeout", duration: "30s", code: "-", time: "12:45:02" },
  { id: "del_002", event: "invoice.paid", endpoint: "/billing/webhook", attempt: 2, status: "Timeout", duration: "30s", code: "-", time: "12:45:35" },
  { id: "del_003", event: "invoice.paid", endpoint: "/billing/webhook", attempt: 3, status: "Success", duration: "1.2s", code: "200", time: "12:46:10" },
  { id: "del_004", event: "customer.created", endpoint: "/crm/sync", attempt: 1, status: "Failed", duration: "0.8s", code: "500", time: "12:44:10" },
  { id: "del_005", event: "customer.created", endpoint: "/crm/sync", attempt: 2, status: "Failed", duration: "0.9s", code: "500", time: "12:44:40" },
  { id: "del_006", event: "customer.created", endpoint: "/crm/sync", attempt: 3, status: "Timeout", duration: "30s", code: "-", time: "12:45:15" },
  { id: "del_007", event: "customer.created", endpoint: "/crm/sync", attempt: 4, status: "Timeout", duration: "30s", code: "-", time: "12:45:50" },
  { id: "del_008", event: "customer.created", endpoint: "/crm/sync", attempt: 5, status: "Failed", duration: "0.7s", code: "503", time: "12:46:25" },
  { id: "del_009", event: "payment.succeeded", endpoint: "/payments/hook", attempt: 1, status: "Success", duration: "0.4s", code: "200", time: "12:43:00" },
  { id: "del_010", event: "subscription.updated", endpoint: "/billing/webhook", attempt: 1, status: "Timeout", duration: "30s", code: "-", time: "12:42:00" },
  { id: "del_011", event: "subscription.updated", endpoint: "/billing/webhook", attempt: 2, status: "Success", duration: "0.9s", code: "200", time: "12:42:35" },
  { id: "del_012", event: "email.sent", endpoint: "/email/notify", attempt: 1, status: "Failed", duration: "0.3s", code: "401", time: "12:41:00" },
];

const REPLAY_QUEUE = [
  { id: "rpl_001", event: "customer.created", eventId: "evt_01HB...KJ3", endpoint: "/crm/sync", failures: 5, risk: "Safe", riskColor: C.blue, reason: "Endpoint recovered — CRM back online", queued: "3m ago" },
  { id: "rpl_002", event: "invoice.payment_failed", eventId: "evt_01HB...KJ4", endpoint: "/billing/webhook", failures: 4, risk: "Safe", riskColor: C.blue, reason: "Transient timeout — safe to retry", queued: "5m ago" },
  { id: "rpl_003", event: "track.pageview", eventId: "evt_01HB...KA3", endpoint: "/analytics/track", failures: 3, risk: "Safe", riskColor: C.blue, reason: "Analytics endpoint restored", queued: "8m ago" },
  { id: "rpl_004", event: "email.sent", eventId: "evt_01HB...KA4", endpoint: "/email/notify", failures: 5, risk: "Unsafe", riskColor: C.red, reason: "Auth error — fix credentials first", queued: "12m ago" },
  { id: "rpl_005", event: "subscription.canceled", eventId: "evt_01HB...KJ8", endpoint: "/billing/webhook", failures: 4, risk: "Unsafe", riskColor: C.red, reason: "4xx error — idempotency risk", queued: "18m ago" },
  { id: "rpl_006", event: "user.signup", eventId: "evt_01HB...KJ9", endpoint: "/crm/sync", failures: 2, risk: "Safe", riskColor: C.blue, reason: "Retry window valid", queued: "22m ago" },
  { id: "rpl_007", event: "invoice.created", eventId: "evt_01HB...KA2", endpoint: "/billing/webhook", failures: 3, risk: "Safe", riskColor: C.blue, reason: "Billing webhook stable now", queued: "28m ago" },
];

const ENDPOINTS_FULL = [
  { name: "/billing/webhook", sub: "Stripe Billing", health: 98, status: "Healthy", color: C.green, p50: "120ms", p99: "450ms", total: 4821, failed: 97, uptime: "99.9%" },
  { name: "/crm/sync", sub: "CRM Sync", health: 72, status: "Degraded", color: C.orange, p50: "890ms", p99: "4200ms", total: 3102, failed: 868, uptime: "94.2%" },
  { name: "/payments/hook", sub: "Payments Service", health: 96, status: "Healthy", color: C.green, p50: "95ms", p99: "380ms", total: 2910, failed: 116, uptime: "99.1%" },
  { name: "/email/notify", sub: "Email Service", health: 42, status: "Unhealthy", color: C.red, p50: "2100ms", p99: "9800ms", total: 1048, failed: 608, uptime: "72.3%" },
  { name: "/analytics/track", sub: "Analytics", health: 68, status: "Degraded", color: C.yellow, p50: "430ms", p99: "2100ms", total: 600, failed: 192, uptime: "88.7%" },
];

const retryData = [
  { attempt: "1", rate: 38 }, { attempt: "2", rate: 62 },
  { attempt: "3", rate: 81 }, { attempt: "4", rate: 92 }, { attempt: "5+", rate: 96 },
];
const failureData = [
  { name: "Timeout", value: 42.1, color: C.blue },
  { name: "5xx Errors", value: 28.7, color: C.red },
  { name: "DNS Errors", value: 12.2, color: C.orange },
  { name: "Auth Errors", value: 8.1, color: C.yellow },
  { name: "Rate Limited", value: 5.6, color: C.purple },
  { name: "Other", value: 3.3, color: C.muted },
];
const timeData = [
  { date: "May 8", success: 1200, failed: 320 }, { date: "May 9", success: 1450, failed: 280 },
  { date: "May 10", success: 1380, failed: 410 }, { date: "May 11", success: 1600, failed: 290 },
  { date: "May 12", success: 1520, failed: 360 }, { date: "May 13", success: 1750, failed: 310 },
  { date: "May 14", success: 1680, failed: 380 },
];
const hourlyData = [
  { hour: "00:00", events: 120 }, { hour: "02:00", events: 80 }, { hour: "04:00", events: 60 },
  { hour: "06:00", events: 200 }, { hour: "08:00", events: 480 }, { hour: "10:00", events: 620 },
  { hour: "12:00", events: 590 }, { hour: "14:00", events: 710 }, { hour: "16:00", events: 680 },
  { hour: "18:00", events: 540 }, { hour: "20:00", events: 390 }, { hour: "22:00", events: 250 },
];
const replayCards = [
  { event: "invoice.paid", id: "evt_01HB...KJ2", desc: "Recovered after 3 attempts", risk: "Low", riskColor: C.green, action: "No replay needed", btn: "none" },
  { event: "customer.created", id: "evt_01HB...KJ3", desc: "Failed after 5 attempts", risk: "Safe", riskColor: C.blue, action: "Queue replay", btn: "queue" },
  { event: "invoice.payment_failed", id: "evt_01HB...KJ4", desc: "Failed after 4 attempts", risk: "Safe", riskColor: C.blue, action: "Queue replay", btn: "queue" },
  { event: "subscription.canceled", id: "evt_01HB...KJ8", desc: "Permanent failure (4xx)", risk: "Unsafe", riskColor: C.red, action: "Do not replay", btn: "danger" },
];
const liveFeedInit = [
  { time: "12:45:08", event: "invoice.paid", attempt: 3, code: "200 OK", status: "Success" },
  { time: "12:45:05", event: "invoice.paid", attempt: 2, code: "Timeout", status: "Retrying" },
  { time: "12:45:02", event: "invoice.paid", attempt: 1, code: "Timeout", status: "Retrying" },
  { time: "12:44:59", event: "customer.created", attempt: 5, code: "500 Error", status: "Failed" },
  { time: "12:44:56", event: "customer.created", attempt: 4, code: "Timeout", status: "Retrying" },
  { time: "12:44:53", event: "customer.created", attempt: 3, code: "Timeout", status: "Retrying" },
  { time: "12:44:50", event: "customer.created", attempt: 2, code: "Timeout", status: "Retrying" },
];

// ─── REUSABLE COMPONENTS ──────────────────────────────────────────────────────

function Badge({ status }) {
  const map = {
    Success: { bg: "#14532d", color: "#4ade80" },
    Failed: { bg: "#450a0a", color: "#f87171" },
    Recovered: { bg: "#1e3a5f", color: "#60a5fa" },
    Retrying: { bg: "#422006", color: "#fb923c" },
    Timeout: { bg: "#422006", color: "#fb923c" },
    Healthy: { bg: "#14532d", color: "#4ade80" },
    Degraded: { bg: "#422006", color: "#fb923c" },
    Unhealthy: { bg: "#450a0a", color: "#f87171" },
    Pending: { bg: "#1e3a5f", color: "#60a5fa" },
    Replayed: { bg: "#2d1b69", color: "#a78bfa" },
  };
  const s = map[status] || { bg: "#1f2937", color: "#9ca3af" };
  return <span style={{ background: s.bg, color: s.color, padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600 }}>{status}</span>;
}

function Dots({ n }) {
  return (
    <span style={{ display: "flex", gap: 3, alignItems: "center" }}>
      {[...Array(Math.min(n, 5))].map((_, i) => (
        <span key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: i < n - 1 ? C.orange : C.green, display: "inline-block" }} />
      ))}
    </span>
  );
}

function StatCard({ label, value, sub, subColor, icon }) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: "18px 22px", flex: 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ color: C.sub, fontSize: 13, marginBottom: 6 }}>{label}</div>
          <div style={{ color: C.text, fontSize: 28, fontWeight: 700 }}>{value}</div>
          <div style={{ color: subColor || C.green, fontSize: 12, marginTop: 6 }}>{sub}</div>
        </div>
        <div style={{ fontSize: 22 }}>{icon}</div>
      </div>
    </div>
  );
}

function SectionHead({ title, right }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
      <span style={{ fontWeight: 600, fontSize: 15 }}>{title}</span>
      {right}
    </div>
  );
}

function Input({ placeholder, value, onChange, style }) {
  return (
    <input placeholder={placeholder} value={value} onChange={onChange}
      style={{ background: "#1f2937", border: `1px solid ${C.border}`, color: C.text, borderRadius: 6, padding: "7px 12px", fontSize: 13, outline: "none", ...style }} />
  );
}

function Select({ value, onChange, options, style }) {
  return (
    <select value={value} onChange={onChange}
      style={{ background: "#1f2937", border: `1px solid ${C.border}`, color: C.text, borderRadius: 6, padding: "7px 12px", fontSize: 13, cursor: "pointer", outline: "none", ...style }}>
      {options.map(o => <option key={o}>{o}</option>)}
    </select>
  );
}

function Btn({ children, onClick, variant = "primary", style }) {
  const variants = {
    primary: { background: C.teal, color: "#000", border: "none" },
    danger: { background: "transparent", color: C.red, border: `1px solid ${C.red}` },
    ghost: { background: "#ffffff10", color: C.text, border: `1px solid ${C.border}` },
    teal: { background: "transparent", color: C.teal, border: `1px solid ${C.teal}` },
  };
  return (
    <button onClick={onClick} style={{ borderRadius: 6, padding: "7px 14px", fontSize: 13, fontWeight: 600, cursor: "pointer", ...variants[variant], ...style }}>
      {children}
    </button>
  );
}

// ─── MODAL ────────────────────────────────────────────────────────────────────

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "#000000aa", zIndex: 999, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={onClose}>
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 28, minWidth: 460, maxWidth: 560 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <span style={{ fontWeight: 700, fontSize: 16 }}>{title}</span>
          <span onClick={onClose} style={{ cursor: "pointer", color: C.muted, fontSize: 20, lineHeight: 1 }}>✕</span>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── SIMULATE EVENT MODAL ─────────────────────────────────────────────────────

function SimulateModal({ onClose, onSimulate }) {
  const [eventType, setEventType] = useState("invoice.paid");
  const [endpoint, setEndpoint] = useState("/billing/webhook");
  const [failRate, setFailRate] = useState("30");
  const [maxRetries, setMaxRetries] = useState("3");
  const [result, setResult] = useState(null);

  function run() {
    const attempts = Math.floor(Math.random() * parseInt(maxRetries)) + 1;
    const success = Math.random() * 100 > parseInt(failRate);
    const res = {
      eventId: `evt_${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
      type: eventType, endpoint, attempts,
      status: success ? "Success" : attempts >= parseInt(maxRetries) ? "Failed" : "Recovered",
      replay: success ? "No replay needed" : "Safe to replay",
    };
    setResult(res);
    onSimulate(res);
  }

  return (
    <Modal title="⚡ Simulate Webhook Event" onClose={onClose}>
      {!result ? (
        <>
          <div style={{ display: "grid", gap: 14, marginBottom: 20 }}>
            <div>
              <div style={{ color: C.sub, fontSize: 12, marginBottom: 6 }}>Event Type</div>
              <Select value={eventType} onChange={e => setEventType(e.target.value)} style={{ width: "100%" }}
                options={["invoice.paid", "invoice.payment_failed", "customer.created", "customer.updated", "subscription.updated", "subscription.canceled", "payment.succeeded", "payment.refunded", "user.signup"]} />
            </div>
            <div>
              <div style={{ color: C.sub, fontSize: 12, marginBottom: 6 }}>Target Endpoint</div>
              <Select value={endpoint} onChange={e => setEndpoint(e.target.value)} style={{ width: "100%" }}
                options={["/billing/webhook", "/crm/sync", "/payments/hook", "/email/notify", "/analytics/track"]} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <div style={{ color: C.sub, fontSize: 12, marginBottom: 6 }}>Failure Rate %</div>
                <Input value={failRate} onChange={e => setFailRate(e.target.value)} style={{ width: "100%" }} />
              </div>
              <div>
                <div style={{ color: C.sub, fontSize: 12, marginBottom: 6 }}>Max Retries</div>
                <Input value={maxRetries} onChange={e => setMaxRetries(e.target.value)} style={{ width: "100%" }} />
              </div>
            </div>
          </div>
          <Btn onClick={run} style={{ width: "100%", padding: "10px 0", fontSize: 14 }}>▷ Run Simulation</Btn>
        </>
      ) : (
        <>
          <div style={{ background: "#ffffff06", border: `1px solid ${C.border}`, borderRadius: 8, padding: 16, marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontWeight: 600 }}>{result.type}</span>
              <Badge status={result.status} />
            </div>
            <div style={{ display: "grid", gap: 8, fontSize: 13 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: C.sub }}>Event ID</span>
                <span style={{ fontFamily: "monospace", color: C.teal }}>{result.eventId}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: C.sub }}>Endpoint</span>
                <span>{result.endpoint}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: C.sub }}>Attempts</span>
                <Dots n={result.attempts} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: C.sub }}>Replay Recommendation</span>
                <span style={{ color: result.replay === "No replay needed" ? C.muted : C.green }}>{result.replay}</span>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Btn onClick={() => setResult(null)} variant="ghost" style={{ flex: 1 }}>Run Another</Btn>
            <Btn onClick={onClose} style={{ flex: 1 }}>Done</Btn>
          </div>
        </>
      )}
    </Modal>
  );
}

// ─── EVENT DETAIL MODAL ───────────────────────────────────────────────────────

function EventDetailModal({ event, onClose }) {
  return (
    <Modal title="Event Details" onClose={onClose}>
      <div style={{ display: "grid", gap: 12, fontSize: 13 }}>
        {[
          ["Event ID", event.id], ["Type", event.type], ["Source", event.source],
          ["Endpoint", event.endpoint], ["Attempts", event.attempts],
          ["Status", null], ["Payload Size", event.size], ["Time", event.time],
        ].map(([k, v]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${C.border}30` }}>
            <span style={{ color: C.sub }}>{k}</span>
            {k === "Status" ? <Badge status={event.status} /> : <span style={{ fontFamily: k === "Event ID" ? "monospace" : "inherit", color: k === "Event ID" ? C.teal : C.text }}>{v}</span>}
          </div>
        ))}
        <div style={{ background: "#ffffff06", borderRadius: 8, padding: 12, fontFamily: "monospace", fontSize: 12, color: C.teal, marginTop: 4 }}>
          {`{\n  "id": "${event.id}",\n  "type": "${event.type}",\n  "data": { "object": { ... } },\n  "created": ${Math.floor(Date.now() / 1000)}\n}`}
        </div>
      </div>
    </Modal>
  );
}

// ─── PROFILE MODAL ────────────────────────────────────────────────────────────

function ProfileModal({ onClose }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("Deepu K.");
  const [email, setEmail] = useState("deepu@hookwatch.io");
  const [role, setRole] = useState("Full Stack Developer");
  const [org, setOrg] = useState("Acme Inc.");

  return (
    <Modal title="My Profile" onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 24 }}>
        <div style={{ width: 72, height: 72, borderRadius: "50%", background: `linear-gradient(135deg, ${C.teal}, ${C.blue})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 700, marginBottom: 12 }}>D</div>
        {!editing ? (
          <>
            <div style={{ fontWeight: 700, fontSize: 18 }}>{name}</div>
            <div style={{ color: C.sub, fontSize: 13 }}>{role} · {org}</div>
            <div style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>{email}</div>
          </>
        ) : (
          <div style={{ display: "grid", gap: 10, width: "100%", marginTop: 8 }}>
            {[["Name", name, setName], ["Email", email, setEmail], ["Role", role, setRole], ["Organization", org, setOrg]].map(([label, val, setter]) => (
              <div key={label}>
                <div style={{ color: C.sub, fontSize: 12, marginBottom: 4 }}>{label}</div>
                <Input value={val} onChange={e => setter(e.target.value)} style={{ width: "100%" }} />
              </div>
            ))}
          </div>
        )}
      </div>
      <div style={{ background: "#ffffff06", borderRadius: 8, padding: 12, marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: C.sub, marginBottom: 8 }}>Account Stats</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, textAlign: "center" }}>
          {[["12,481", "Total Events"], ["328", "Failures"], ["92.4%", "Recovery"]].map(([v, l]) => (
            <div key={l}><div style={{ fontWeight: 700, fontSize: 18, color: C.teal }}>{v}</div><div style={{ fontSize: 11, color: C.muted }}>{l}</div></div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <Btn onClick={() => setEditing(e => !e)} variant="ghost" style={{ flex: 1 }}>{editing ? "Cancel" : "✏ Edit Profile"}</Btn>
        {editing && <Btn onClick={() => setEditing(false)} style={{ flex: 1 }}>Save Changes</Btn>}
      </div>
    </Modal>
  );
}

// ─── PAGES ────────────────────────────────────────────────────────────────────

function DashboardPage({ feed, onQueueReplay }) {
  return (
    <div style={{ padding: 24 }}>
      <h1 style={{ fontSize: 20, fontWeight: 700, margin: "0 0 20px 0" }}>
        HookWatch Dashboard <span style={{ color: C.sub, fontWeight: 400, fontSize: 15 }}>– Webhook Reliability & Replay Intelligence</span>
      </h1>
      <div style={{ display: "flex", gap: 16, marginBottom: 20 }}>
        <StatCard label="Total Webhooks" value="12,481" sub="↑ 12.5% vs last 7 days" subColor={C.green} icon="📈" />
        <StatCard label="Failed Deliveries" value="328" sub="↓ 18.3% vs last 7 days" subColor={C.red} icon="🛡️" />
        <StatCard label="Recovery Rate" value="92.4%" sub="↑ 6.7% vs last 7 days" subColor={C.green} icon="✅" />
        <StatCard label="Replay Queue" value="14" sub="Pending replay" subColor={C.muted} icon="🕐" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16, marginBottom: 20 }}>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}>
          <SectionHead title="Recent Deliveries" right={<span style={{ color: C.teal, fontSize: 12 }}>View all</span>} />
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead><tr>{["Event", "Endpoint", "Attempts", "Status", "Replay Recommendation", "Time"].map(h => <th key={h} style={{ textAlign: "left", padding: "6px 8px", color: C.muted, fontWeight: 500, borderBottom: `1px solid ${C.border}` }}>{h}</th>)}</tr></thead>
            <tbody>
              {ALL_EVENTS.slice(0, 6).map((d, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${C.border}30` }}>
                  <td style={{ padding: "9px 8px" }}><div style={{ fontWeight: 500 }}>{d.type}</div><div style={{ color: C.muted, fontSize: 10 }}>{d.id}</div></td>
                  <td style={{ padding: "9px 8px", color: C.sub }}>{d.endpoint}</td>
                  <td style={{ padding: "9px 8px" }}><Dots n={d.attempts} /></td>
                  <td style={{ padding: "9px 8px" }}><Badge status={d.status} /></td>
                  <td style={{ padding: "9px 8px", color: d.status === "Failed" ? C.green : C.muted, fontSize: 12 }}>{d.status === "Failed" ? "Safe to replay" : "No replay needed"}</td>
                  <td style={{ padding: "9px 8px", color: C.muted }}>{d.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}>
          <SectionHead title="Endpoint Health" right={<span style={{ color: C.teal, fontSize: 12 }}>View all</span>} />
          {ENDPOINTS_FULL.map((ep, i) => (
            <div key={i} style={{ marginBottom: 14, paddingBottom: 14, borderBottom: i < ENDPOINTS_FULL.length - 1 ? `1px solid ${C.border}30` : "none" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <div><div style={{ fontSize: 12, fontWeight: 500 }}>{ep.name}</div><div style={{ fontSize: 10, color: C.muted }}>{ep.sub}</div></div>
                <div style={{ textAlign: "right" }}><div style={{ fontSize: 12, fontWeight: 600 }}>{ep.health}%</div><div style={{ fontSize: 11, color: ep.color }}>{ep.status}</div></div>
              </div>
              <div style={{ height: 5, background: "#ffffff15", borderRadius: 3 }}>
                <div style={{ width: `${ep.health}%`, height: "100%", background: ep.color, borderRadius: 3 }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1.2fr", gap: 16, marginBottom: 20 }}>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>Retry Success Rate by Attempt</div>
          <div style={{ fontSize: 11, color: C.muted, marginBottom: 10 }}>Last 7 days</div>
          <ResponsiveContainer width="100%" height={190}>
            <LineChart data={retryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="attempt" tick={{ fill: C.muted, fontSize: 10 }} />
              <YAxis tick={{ fill: C.muted, fontSize: 10 }} domain={[0, 100]} tickFormatter={v => `${v}%`} />
              <Tooltip contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8 }} labelStyle={{ color: C.sub }} itemStyle={{ color: C.teal }} />
              <Line type="monotone" dataKey="rate" stroke={C.teal} strokeWidth={2.5} dot={{ fill: C.teal, r: 4 }} label={{ position: "top", fill: C.text, fontSize: 10, formatter: v => `${v}%` }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>Failure Classification</div>
          <div style={{ fontSize: 11, color: C.muted, marginBottom: 4 }}>Last 7 days</div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <ResponsiveContainer width={150} height={200}>
              <PieChart>
                <Pie data={failureData} cx={65} cy={90} innerRadius={50} outerRadius={68} dataKey="value" startAngle={90} endAngle={-270}>
                  {failureData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <text x={67} y={86} textAnchor="middle" fill={C.text} fontSize={20} fontWeight={700}>328</text>
                <text x={67} y={102} textAnchor="middle" fill={C.muted} fontSize={10}>Failures</text>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1 }}>
              {failureData.map((d, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: d.color, flexShrink: 0 }} />
                  <span style={{ color: C.sub, fontSize: 11, flex: 1 }}>{d.name}</span>
                  <span style={{ color: C.text, fontSize: 11, fontWeight: 500 }}>{d.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>Events Over Time</div>
          <div style={{ display: "flex", gap: 14, marginBottom: 8 }}>
            <span style={{ color: C.green, fontSize: 11 }}>● Success</span>
            <span style={{ color: C.red, fontSize: 11 }}>● Failed</span>
          </div>
          <ResponsiveContainer width="100%" height={190}>
            <AreaChart data={timeData}>
              <defs>
                <linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.green} stopOpacity={0.3} /><stop offset="95%" stopColor={C.green} stopOpacity={0} /></linearGradient>
                <linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.red} stopOpacity={0.3} /><stop offset="95%" stopColor={C.red} stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="date" tick={{ fill: C.muted, fontSize: 10 }} />
              <YAxis tick={{ fill: C.muted, fontSize: 10 }} />
              <Tooltip contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8 }} labelStyle={{ color: C.sub }} />
              <Area type="monotone" dataKey="success" stroke={C.green} fill="url(#gs)" strokeWidth={2} dot={{ r: 3, fill: C.green }} />
              <Area type="monotone" dataKey="failed" stroke={C.red} fill="url(#gf)" strokeWidth={2} dot={{ r: 3, fill: C.red }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}>
          <SectionHead title="Replay Intelligence" right={<span style={{ color: C.teal, fontSize: 12 }}>View all</span>} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {replayCards.map((card, i) => (
              <div key={i} style={{ background: "#ffffff06", border: `1px solid ${C.border}`, borderRadius: 8, padding: 14 }}>
                <div style={{ fontWeight: 600, fontSize: 12, marginBottom: 2 }}>{card.event}</div>
                <div style={{ color: C.muted, fontSize: 10, marginBottom: 8 }}>{card.id}</div>
                <div style={{ color: C.sub, fontSize: 11, marginBottom: 8 }}>{card.desc}</div>
                <div style={{ fontSize: 11, marginBottom: 6 }}><span style={{ color: C.muted }}>● Replay Risk: </span><span style={{ color: card.riskColor, fontWeight: 600 }}>{card.risk}</span></div>
                <div style={{ color: C.muted, fontSize: 11, marginBottom: 10 }}>Action: {card.action}</div>
                {card.btn === "queue" && <Btn onClick={() => onQueueReplay(card)} variant="teal" style={{ width: "100%", fontSize: 12 }}>Queue Replay</Btn>}
                {card.btn === "danger" && <Btn variant="danger" style={{ width: "100%", fontSize: 12 }}>Do Not Replay</Btn>}
                {card.btn === "none" && <Btn variant="ghost" style={{ width: "100%", fontSize: 12, cursor: "default" }}>No Action</Btn>}
              </div>
            ))}
          </div>
        </div>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}>
          <SectionHead title="Live Event Feed" right={<span style={{ color: C.teal, fontSize: 12 }}>View all</span>} />
          {feed.map((e, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 0", borderBottom: `1px solid ${C.border}20`, fontSize: 12, fontFamily: "monospace" }}>
              <span style={{ color: C.muted, fontSize: 11, minWidth: 58 }}>{e.time}</span>
              <span style={{ fontWeight: 500, minWidth: 110 }}>{e.event}</span>
              <span style={{ color: C.sub }}>→ Attempt {e.attempt} →</span>
              <span style={{ color: e.code === "200 OK" ? C.green : e.code.includes("500") ? C.red : C.orange, fontSize: 11 }}>{e.code}</span>
              <div style={{ marginLeft: "auto" }}><Badge status={e.status} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function EventsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const filtered = ALL_EVENTS.filter(e =>
    (statusFilter === "All" || e.status === statusFilter) &&
    (e.type.includes(search) || e.id.includes(search) || e.endpoint.includes(search))
  );

  return (
    <div style={{ padding: 24 }}>
      <SectionHead title="Events" right={
        <div style={{ display: "flex", gap: 10 }}>
          <Input placeholder="Search events..." value={search} onChange={e => setSearch(e.target.value)} />
          <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} options={["All", "Success", "Failed", "Recovered"]} />
        </div>
      } />
      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        {[["Total", ALL_EVENTS.length, C.teal], ["Success", ALL_EVENTS.filter(e => e.status === "Success").length, C.green], ["Failed", ALL_EVENTS.filter(e => e.status === "Failed").length, C.red], ["Recovered", ALL_EVENTS.filter(e => e.status === "Recovered").length, C.blue]].map(([label, count, color]) => (
          <div key={label} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, padding: "12px 20px", flex: 1, textAlign: "center" }}>
            <div style={{ color, fontSize: 22, fontWeight: 700 }}>{count}</div>
            <div style={{ color: C.sub, fontSize: 12 }}>{label}</div>
          </div>
        ))}
      </div>
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr>{["Event Type", "Event ID", "Source", "Endpoint", "Attempts", "Status", "Size", "Time", ""].map(h => <th key={h} style={{ textAlign: "left", padding: "8px 10px", color: C.muted, fontWeight: 500, borderBottom: `1px solid ${C.border}` }}>{h}</th>)}</tr></thead>
          <tbody>
            {filtered.map((e, i) => (
              <tr key={i} style={{ borderBottom: `1px solid ${C.border}20`, cursor: "pointer" }} onClick={() => setSelected(e)}>
                <td style={{ padding: "10px 10px", fontWeight: 600 }}>{e.type}</td>
                <td style={{ padding: "10px 10px", color: C.teal, fontFamily: "monospace", fontSize: 12 }}>{e.id}</td>
                <td style={{ padding: "10px 10px", color: C.sub }}>{e.source}</td>
                <td style={{ padding: "10px 10px", color: C.sub }}>{e.endpoint}</td>
                <td style={{ padding: "10px 10px" }}><Dots n={e.attempts} /></td>
                <td style={{ padding: "10px 10px" }}><Badge status={e.status} /></td>
                <td style={{ padding: "10px 10px", color: C.muted }}>{e.size}</td>
                <td style={{ padding: "10px 10px", color: C.muted }}>{e.time}</td>
                <td style={{ padding: "10px 10px" }}><span style={{ color: C.teal, fontSize: 12 }}>View →</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div style={{ textAlign: "center", padding: 40, color: C.muted }}>No events match your filters.</div>}
      </div>
      {selected && <EventDetailModal event={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function DeliveriesPage() {
  const [statusFilter, setStatusFilter] = useState("All");
  const filtered = ALL_DELIVERIES.filter(d => statusFilter === "All" || d.status === statusFilter);

  return (
    <div style={{ padding: 24 }}>
      <SectionHead title="Deliveries" right={
        <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} options={["All", "Success", "Failed", "Timeout"]} />
      } />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 16, marginBottom: 20 }}>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>Delivery Summary</div>
          {[["Total Deliveries", ALL_DELIVERIES.length, C.text], ["Successful", ALL_DELIVERIES.filter(d => d.status === "Success").length, C.green], ["Failed", ALL_DELIVERIES.filter(d => d.status === "Failed").length, C.red], ["Timeouts", ALL_DELIVERIES.filter(d => d.status === "Timeout").length, C.orange]].map(([l, v, color]) => (
            <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${C.border}20` }}>
              <span style={{ color: C.sub, fontSize: 13 }}>{l}</span>
              <span style={{ color, fontWeight: 600 }}>{v}</span>
            </div>
          ))}
        </div>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>Hourly Volume</div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={hourlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="hour" tick={{ fill: C.muted, fontSize: 10 }} />
              <YAxis tick={{ fill: C.muted, fontSize: 10 }} />
              <Tooltip contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8 }} labelStyle={{ color: C.sub }} itemStyle={{ color: C.teal }} />
              <Bar dataKey="events" fill={C.teal} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr>{["Delivery ID", "Event", "Endpoint", "Attempt", "Status", "Duration", "Code", "Time"].map(h => <th key={h} style={{ textAlign: "left", padding: "8px 10px", color: C.muted, fontWeight: 500, borderBottom: `1px solid ${C.border}` }}>{h}</th>)}</tr></thead>
          <tbody>
            {filtered.map((d, i) => (
              <tr key={i} style={{ borderBottom: `1px solid ${C.border}20` }}>
                <td style={{ padding: "10px 10px", color: C.teal, fontFamily: "monospace", fontSize: 12 }}>{d.id}</td>
                <td style={{ padding: "10px 10px", fontWeight: 500 }}>{d.event}</td>
                <td style={{ padding: "10px 10px", color: C.sub }}>{d.endpoint}</td>
                <td style={{ padding: "10px 10px" }}><Dots n={d.attempt} /></td>
                <td style={{ padding: "10px 10px" }}><Badge status={d.status} /></td>
                <td style={{ padding: "10px 10px", color: d.duration === "30s" ? C.orange : C.green }}>{d.duration}</td>
                <td style={{ padding: "10px 10px", color: d.code === "200" ? C.green : d.code === "-" ? C.muted : C.red }}>{d.code}</td>
                <td style={{ padding: "10px 10px", color: C.muted, fontFamily: "monospace" }}>{d.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ReplayQueuePage() {
  const [queue, setQueue] = useState(REPLAY_QUEUE);
  const [toast, setToast] = useState(null);

  function action(id, type) {
    setQueue(q => q.map(r => r.id === id ? { ...r, done: type } : r));
    setToast(type === "replay" ? "✅ Event queued for replay!" : "🚫 Event marked — do not replay.");
    setTimeout(() => setToast(null), 3000);
  }

  return (
    <div style={{ padding: 24, position: "relative" }}>
      {toast && (
        <div style={{ position: "fixed", top: 20, right: 24, background: C.card, border: `1px solid ${C.teal}`, borderRadius: 8, padding: "12px 20px", color: C.text, fontSize: 13, fontWeight: 500, zIndex: 999 }}>{toast}</div>
      )}
      <SectionHead title="Replay Queue" right={<span style={{ background: C.teal, color: "#000", borderRadius: 10, fontSize: 12, padding: "2px 10px", fontWeight: 700 }}>{queue.filter(q => !q.done).length} pending</span>} />
      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        {[["Pending", queue.filter(q => !q.done).length, C.blue], ["Safe to Replay", queue.filter(q => !q.done && q.risk === "Safe").length, C.green], ["Unsafe", queue.filter(q => !q.done && q.risk === "Unsafe").length, C.red], ["Actioned", queue.filter(q => q.done).length, C.muted]].map(([l, v, color]) => (
          <div key={l} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, padding: "12px 20px", flex: 1, textAlign: "center" }}>
            <div style={{ color, fontSize: 22, fontWeight: 700 }}>{v}</div>
            <div style={{ color: C.sub, fontSize: 12 }}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gap: 12 }}>
        {queue.map((r) => (
          <div key={r.id} style={{ background: C.card, border: `1px solid ${r.done ? C.border : r.risk === "Unsafe" ? C.red + "44" : C.teal + "33"}`, borderRadius: 10, padding: 18, display: "grid", gridTemplateColumns: "1fr auto", gap: 16, alignItems: "center", opacity: r.done ? 0.6 : 1 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <span style={{ fontWeight: 700, fontSize: 14 }}>{r.event}</span>
                <span style={{ color: C.teal, fontFamily: "monospace", fontSize: 12 }}>{r.eventId}</span>
                <span style={{ color: r.riskColor, fontSize: 12, fontWeight: 600 }}>● {r.risk} Risk</span>
              </div>
              <div style={{ color: C.sub, fontSize: 13, marginBottom: 4 }}>Endpoint: {r.endpoint} · {r.failures} failures · queued {r.queued}</div>
              <div style={{ color: C.muted, fontSize: 12 }}>💡 {r.reason}</div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {r.done ? (
                <Badge status={r.done === "replay" ? "Replayed" : "Failed"} />
              ) : (
                <>
                  <Btn onClick={() => action(r.id, "replay")} variant="teal" style={{ fontSize: 12 }}>Queue Replay</Btn>
                  <Btn onClick={() => action(r.id, "skip")} variant="danger" style={{ fontSize: 12 }}>Skip</Btn>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FailureAnalyticsPage() {
  return (
    <div style={{ padding: 24 }}>
      <SectionHead title="Failure Analytics" />
      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        {[["328", "Total Failures", C.red], ["42.1%", "Timeout Rate", C.orange], ["28.7%", "5xx Rate", C.red], ["99m", "Avg Recovery Time", C.blue]].map(([v, l, color]) => (
          <div key={l} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, padding: "14px 20px", flex: 1 }}>
            <div style={{ color, fontSize: 24, fontWeight: 700 }}>{v}</div>
            <div style={{ color: C.sub, fontSize: 12, marginTop: 4 }}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>Failures Over Time</div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={timeData}>
              <defs>
                <linearGradient id="gf2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.red} stopOpacity={0.3} /><stop offset="95%" stopColor={C.red} stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="date" tick={{ fill: C.muted, fontSize: 10 }} />
              <YAxis tick={{ fill: C.muted, fontSize: 10 }} />
              <Tooltip contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8 }} labelStyle={{ color: C.sub }} />
              <Area type="monotone" dataKey="failed" name="Failures" stroke={C.red} fill="url(#gf2)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>Failure by Endpoint</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={ENDPOINTS_FULL.map(e => ({ name: e.name.replace("/", "").substring(0, 12), failed: e.failed }))} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis type="number" tick={{ fill: C.muted, fontSize: 10 }} />
              <YAxis dataKey="name" type="category" tick={{ fill: C.muted, fontSize: 10 }} width={90} />
              <Tooltip contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8 }} labelStyle={{ color: C.sub }} itemStyle={{ color: C.red }} />
              <Bar dataKey="failed" fill={C.red} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>Failure Classification</div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <ResponsiveContainer width={160} height={200}>
              <PieChart>
                <Pie data={failureData} cx={70} cy={90} innerRadius={52} outerRadius={72} dataKey="value" startAngle={90} endAngle={-270}>
                  {failureData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <text x={72} y={86} textAnchor="middle" fill={C.text} fontSize={20} fontWeight={700}>328</text>
                <text x={72} y={102} textAnchor="middle" fill={C.muted} fontSize={10}>Failures</text>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1 }}>
              {failureData.map((d, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: d.color, flexShrink: 0 }} />
                  <span style={{ color: C.sub, fontSize: 12, flex: 1 }}>{d.name}</span>
                  <span style={{ color: C.text, fontSize: 12, fontWeight: 600 }}>{d.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>Retry Success Rate</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={retryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="attempt" tick={{ fill: C.muted, fontSize: 10 }} />
              <YAxis tick={{ fill: C.muted, fontSize: 10 }} domain={[0, 100]} tickFormatter={v => `${v}%`} />
              <Tooltip contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8 }} labelStyle={{ color: C.sub }} itemStyle={{ color: C.teal }} />
              <Line type="monotone" dataKey="rate" stroke={C.teal} strokeWidth={2.5} dot={{ fill: C.teal, r: 5 }} label={{ position: "top", fill: C.text, fontSize: 11, formatter: v => `${v}%` }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function EndpointHealthPage() {
  const [selected, setSelected] = useState(null);
  return (
    <div style={{ padding: 24 }}>
      <SectionHead title="Endpoint Health" />
      <div style={{ display: "grid", gap: 14 }}>
        {ENDPOINTS_FULL.map((ep, i) => (
          <div key={i} onClick={() => setSelected(selected === i ? null : i)}
            style={{ background: C.card, border: `1px solid ${selected === i ? C.teal : C.border}`, borderRadius: 10, padding: 18, cursor: "pointer" }}>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr auto", gap: 16, alignItems: "center" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{ep.name}</div>
                <div style={{ color: C.muted, fontSize: 12 }}>{ep.sub}</div>
              </div>
              <div>
                <div style={{ color: C.sub, fontSize: 11, marginBottom: 4 }}>Health</div>
                <div style={{ color: ep.color, fontWeight: 700 }}>{ep.health}%</div>
              </div>
              <div>
                <div style={{ color: C.sub, fontSize: 11, marginBottom: 4 }}>p50</div>
                <div style={{ color: C.text, fontWeight: 500 }}>{ep.p50}</div>
              </div>
              <div>
                <div style={{ color: C.sub, fontSize: 11, marginBottom: 4 }}>p99</div>
                <div style={{ color: C.text, fontWeight: 500 }}>{ep.p99}</div>
              </div>
              <div>
                <div style={{ color: C.sub, fontSize: 11, marginBottom: 4 }}>Total</div>
                <div style={{ color: C.text, fontWeight: 500 }}>{ep.total.toLocaleString()}</div>
              </div>
              <div>
                <div style={{ color: C.sub, fontSize: 11, marginBottom: 4 }}>Uptime</div>
                <div style={{ color: C.text, fontWeight: 500 }}>{ep.uptime}</div>
              </div>
              <Badge status={ep.status} />
            </div>
            <div style={{ marginTop: 12, height: 6, background: "#ffffff15", borderRadius: 3 }}>
              <div style={{ width: `${ep.health}%`, height: "100%", background: ep.color, borderRadius: 3, transition: "width 0.5s" }} />
            </div>
            {selected === i && (
              <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                {[["Total Requests", ep.total.toLocaleString()], ["Failed Requests", ep.failed], ["Success Rate", `${(((ep.total - ep.failed) / ep.total) * 100).toFixed(1)}%`], ["Uptime", ep.uptime], ["p50 Latency", ep.p50], ["p99 Latency", ep.p99]].map(([k, v]) => (
                  <div key={k} style={{ background: "#ffffff06", borderRadius: 8, padding: 12 }}>
                    <div style={{ color: C.muted, fontSize: 11, marginBottom: 4 }}>{k}</div>
                    <div style={{ color: C.text, fontWeight: 600, fontSize: 15 }}>{v}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function SettingsPage() {
  const [notif, setNotif] = useState({ email: true, slack: false, sms: false });
  const [saved, setSaved] = useState(false);

  return (
    <div style={{ padding: 24, maxWidth: 700 }}>
      <SectionHead title="Settings" />
      <div style={{ display: "grid", gap: 16 }}>
        {/* General */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 20 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>General</div>
          <div style={{ display: "grid", gap: 14 }}>
            {[["Organization Name", "Acme Inc."], ["Default Environment", "Production"], ["Timezone", "Asia/Kolkata (IST)"], ["Webhook Timeout", "30s"]].map(([label, val]) => (
              <div key={label} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "center" }}>
                <span style={{ color: C.sub, fontSize: 13 }}>{label}</span>
                <Input placeholder={val} style={{ width: "100%" }} />
              </div>
            ))}
          </div>
        </div>
        {/* Notifications */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 20 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>Notifications</div>
          {[["Email Alerts", "notif.email", "email"], ["Slack Alerts", "notif.slack", "slack"], ["SMS Alerts", "notif.sms", "sms"]].map(([label, , key]) => (
            <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${C.border}20` }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{label}</div>
                <div style={{ fontSize: 11, color: C.muted }}>Get notified on {key} when deliveries fail</div>
              </div>
              <div onClick={() => setNotif(n => ({ ...n, [key]: !n[key] }))}
                style={{ width: 42, height: 24, borderRadius: 12, background: notif[key] ? C.teal : "#374151", cursor: "pointer", position: "relative", transition: "background 0.2s" }}>
                <div style={{ width: 18, height: 18, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, left: notif[key] ? 21 : 3, transition: "left 0.2s" }} />
              </div>
            </div>
          ))}
        </div>
        {/* Retry Policy */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 20 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>Retry Policy</div>
          <div style={{ display: "grid", gap: 14 }}>
            {[["Max Retries", "5"], ["Backoff Strategy", "Exponential"], ["Initial Delay", "1s"], ["Max Delay", "300s"]].map(([label, val]) => (
              <div key={label} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "center" }}>
                <span style={{ color: C.sub, fontSize: 13 }}>{label}</span>
                <Input placeholder={val} style={{ width: "100%" }} />
              </div>
            ))}
          </div>
        </div>
        <Btn onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }} style={{ alignSelf: "flex-start", padding: "10px 28px" }}>
          {saved ? "✅ Saved!" : "Save Changes"}
        </Btn>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function HookWatch() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [showSimulate, setShowSimulate] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [feed, setFeed] = useState(liveFeedInit);
  const [replayCount, setReplayCount] = useState(14);

  const navItems = [
    { icon: "⊞", label: "Dashboard" },
    { icon: "◈", label: "Events" },
    { icon: "⟳", label: "Deliveries" },
    { icon: "▷", label: "Replay Queue", badge: replayCount },
    { icon: "⚠", label: "Failure Analytics" },
    { icon: "♡", label: "Endpoint Health" },
    { icon: "⚙", label: "Settings" },
  ];

  function handleSimulate(result) {
    const now = new Date();
    const t = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
    setFeed(prev => [{ time: t, event: result.type, attempt: result.attempts, code: result.status === "Success" ? "200 OK" : "Timeout", status: result.status === "Success" ? "Success" : "Retrying" }, ...prev.slice(0, 6)]);
  }

  function handleQueueReplay() {
    setReplayCount(c => c + 1);
  }

  const pages = { Dashboard: <DashboardPage feed={feed} onQueueReplay={handleQueueReplay} />, Events: <EventsPage />, Deliveries: <DeliveriesPage />, "Replay Queue": <ReplayQueuePage />, "Failure Analytics": <FailureAnalyticsPage />, "Endpoint Health": <EndpointHealthPage />, Settings: <SettingsPage /> };

  return (
    <div style={{ display: "flex", height: "100vh", background: C.bg, fontFamily: "Inter, Segoe UI, sans-serif", color: C.text, overflow: "hidden" }}>

      {/* Sidebar */}
      <div style={{ width: 220, background: C.sidebar, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", flexShrink: 0 }}>
        <div style={{ padding: "18px 16px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 20 }}>🪝</span>
          <span style={{ fontWeight: 700, fontSize: 16, color: C.teal }}>HookWatch</span>
        </div>
        <nav style={{ flex: 1, padding: "12px 0" }}>
          {navItems.map(item => (
            <div key={item.label} onClick={() => setActivePage(item.label)}
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 16px", cursor: "pointer", borderRadius: 6, margin: "2px 8px", background: activePage === item.label ? "#ffffff10" : "transparent", color: activePage === item.label ? C.teal : C.sub }}>
              <span style={{ fontSize: 15 }}>{item.icon}</span>
              <span style={{ fontSize: 13, fontWeight: activePage === item.label ? 600 : 400 }}>{item.label}</span>
              {item.badge != null && <span style={{ marginLeft: "auto", background: C.teal, color: "#000", borderRadius: 10, fontSize: 11, padding: "1px 7px", fontWeight: 700 }}>{item.badge}</span>}
            </div>
          ))}
        </nav>
        <div style={{ padding: "14px 16px", borderTop: `1px solid ${C.border}`, color: C.muted, fontSize: 12 }}>◁ Collapse</div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Topbar */}
        <div style={{ background: C.sidebar, borderBottom: `1px solid ${C.border}`, padding: "0 24px", height: 56, display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
          <select style={{ background: "#1f2937", border: `1px solid ${C.border}`, color: C.text, borderRadius: 6, padding: "6px 12px", fontSize: 13 }}>
            <option>Acme Production</option>
            <option>Acme Staging</option>
          </select>
          <div style={{ flex: 1, background: "#1f2937", border: `1px solid ${C.border}`, borderRadius: 6, padding: "7px 14px", display: "flex", alignItems: "center", gap: 8, maxWidth: 340 }}>
            <span style={{ color: C.muted }}>🔍</span>
            <input placeholder="Search events, endpoints, IDs..." style={{ background: "transparent", border: "none", outline: "none", color: C.text, fontSize: 13, width: "100%" }} />
          </div>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ background: "#14532d", color: "#4ade80", borderRadius: 6, padding: "4px 12px", fontSize: 12, fontWeight: 600 }}>● Production</span>
            <button onClick={() => setShowSimulate(true)} style={{ background: C.teal, color: "#000", border: "none", borderRadius: 6, padding: "7px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>▷ Simulate Event</button>
            <span style={{ fontSize: 18, cursor: "pointer" }}>🔔</span>
            <div onClick={() => setShowProfile(true)} style={{ width: 32, height: 32, borderRadius: "50%", background: `linear-gradient(135deg, ${C.teal}, ${C.blue})`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, cursor: "pointer", fontSize: 14 }}>D</div>
          </div>
        </div>

        {/* Page Content */}
        <div style={{ flex: 1, overflow: "auto" }}>
          {pages[activePage]}
        </div>
      </div>

      {/* Modals */}
      {showSimulate && <SimulateModal onClose={() => setShowSimulate(false)} onSimulate={handleSimulate} />}
      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
    </div>
  );
}