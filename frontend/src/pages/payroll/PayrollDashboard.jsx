import React, { useState, useCallback, useEffect } from "react";
import {
  RefreshCw, Users, IndianRupee, Clock, TrendingDown, CreditCard,
  Building2, AlertCircle, Briefcase, HardHat, Shield, Award,
  Banknote, Landmark, BadgePercent, CircleDollarSign, Timer,
} from "lucide-react";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  Treemap, LineChart, Line, XAxis, YAxis, CartesianGrid,
} from "recharts";
import api from "../../services/api";

// ── helpers ────────────────────────────────────────────────────────────────────
const ci = (obj, keys) => {
  if (!obj) return 0;
  for (const k of keys) {
    const e = Object.entries(obj).find(([rk]) => rk.toLowerCase() === k.toLowerCase());
    if (e && e[1] != null) return e[1];
  }
  return 0;
};
const fmt = (n) => {
  const v = Number(n) || 0;
  if (v >= 10000000) return `₹${(v / 10000000).toFixed(2)} Cr`;
  if (v >= 100000)   return `₹${(v / 100000).toFixed(2)} L`;
  return `₹${v.toLocaleString("en-IN")}`;
};
const fmtN   = (n) => (Number(n) || 0).toLocaleString("en-IN");
const fmtHrs = (n) => { const v = Number(n) || 0; return v >= 1000 ? `${fmtN(v)} hrs` : `${v} hrs`; };

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

const PIE_COLORS   = ["#e53935","#1565c0","#2e7d32","#f57f17","#6a1b9a","#00838f","#4e342e","#37474f","#c62828","#0288d1","#558b2f","#ff8f00"];
const DONUT_COLORS = ["#e53935","#fb8c00","#43a047","#1e88e5","#8e24aa","#00acc1","#f06292","#aed581","#ff7043","#26c6da","#9ccc65","#ffa726"];

// ── Hero metric card ──────────────────────────────────────────────────────────
function HeroCard({ icon: Icon, label, value, sub, color, gradient }) {
  return (
    <div style={{
      borderRadius: 14, padding: "18px 20px",
      background: gradient || color,
      boxShadow: `0 4px 20px ${color}40`,
      display: "flex", flexDirection: "column", gap: 8, flex: 1, minWidth: 0,
      position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", right: -10, top: -10,
        width: 70, height: 70, borderRadius: "50%",
        background: "rgba(255,255,255,0.12)",
      }} />
      <div style={{
        width: 36, height: 36, borderRadius: 10,
        background: "rgba(255,255,255,0.2)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Icon size={18} color="#fff" />
      </div>
      <div>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.8)", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" }}>{label}</div>
        <div style={{ fontSize: 26, fontWeight: 900, color: "#fff", lineHeight: 1.1, marginTop: 2 }}>{value}</div>
        {sub && <div style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", marginTop: 3 }}>{sub}</div>}
      </div>
    </div>
  );
}

// ── Section card with colored header ─────────────────────────────────────────
function Section({ icon: Icon, title, color = "#e53935", badge, children, style }) {
  return (
    <div style={{
      borderRadius: 14, overflow: "hidden",
      boxShadow: "0 2px 16px rgba(0,0,0,0.08)",
      border: "1px solid var(--border)",
      ...style,
    }}>
      <div style={{
        background: color, padding: "12px 18px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon size={14} color="#fff" />
          </div>
          <span style={{ fontWeight: 700, fontSize: 13, color: "#fff", letterSpacing: "0.01em" }}>{title}</span>
        </div>
        {badge && <span style={{ fontSize: 11, background: "rgba(255,255,255,0.2)", color: "#fff", padding: "2px 10px", borderRadius: 20, fontWeight: 600 }}>{badge}</span>}
      </div>
      {children}
    </div>
  );
}

// ── Stat tile with icon ───────────────────────────────────────────────────────
function StatTile({ icon: Icon, label, value, color = "#e53935", big = false, sub }) {
  return (
    <div style={{
      background: "var(--surface)", borderRadius: 12,
      overflow: "hidden", flex: 1, minWidth: big ? 160 : 120,
      boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
      border: "1px solid var(--border)",
    }}>
      <div style={{ height: 3, background: color }} />
      <div style={{ padding: "12px 14px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8 }}>
          <div style={{ width: 26, height: 26, borderRadius: 7, background: color + "20", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon size={13} color={color} />
          </div>
          <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</div>
        </div>
        <div style={{ fontSize: big ? 22 : 18, fontWeight: 800, color, lineHeight: 1.1 }}>{value}</div>
        {sub && <div style={{ fontSize: 10, color: "var(--text3)", marginTop: 3 }}>{sub}</div>}
      </div>
    </div>
  );
}

// ── Deduction progress bar row ────────────────────────────────────────────────
function DeductBar({ label, value, total, color }) {
  const pct = total > 0 ? Math.min((value / total) * 100, 100) : 0;
  return (
    <div style={{ padding: "10px 16px", borderBottom: "1px solid var(--border)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text2)" }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 800, color }}>{fmt(value)}</span>
      </div>
      <div style={{ height: 6, borderRadius: 99, background: "var(--border)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: 99, transition: "width 0.6s ease" }} />
      </div>
    </div>
  );
}

// ── Custom chart tooltip ──────────────────────────────────────────────────────
const ChartTooltip = ({ active, payload, label, money }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: "8px 12px", fontSize: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.12)" }}>
      {label && <div style={{ fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>{label}</div>}
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || p.fill, fontWeight: 600 }}>
          {p.name}: {money ? fmt(p.value) : fmtN(p.value)}
        </div>
      ))}
    </div>
  );
};

function NoData() {
  return (
    <div style={{ height: "100%", minHeight: 160, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text3)", fontSize: 13 }}>
      No data for selected period
    </div>
  );
}

// ── Responsive style injection ────────────────────────────────────────────────
const RESPONSIVE_CSS = `
  .pd-hero     { display: grid; grid-template-columns: repeat(4,1fr); gap: 12px; }
  .pd-top2     { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 16px; }
  .pd-charts   { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .pd-mid2     { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .pd-pay3     { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; }
  @media (max-width: 900px) {
    .pd-hero   { grid-template-columns: repeat(2,1fr); }
    .pd-top2   { grid-template-columns: 1fr; }
    .pd-charts { grid-template-columns: 1fr; }
    .pd-mid2   { grid-template-columns: 1fr; }
    .pd-pay3   { grid-template-columns: repeat(2,1fr); }
  }
  @media (max-width: 540px) {
    .pd-hero   { grid-template-columns: 1fr 1fr; gap: 8px; }
    .pd-pay3   { grid-template-columns: 1fr 1fr; }
  }
`;

// ── main component ─────────────────────────────────────────────────────────────
export default function PayrollDashboard() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year,  setYear]  = useState(now.getFullYear());
  const [data,  setData]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const res = await api.get(`/payroll/dashboard?month=${month}&year=${year}`);
      setData(res.data?.data || null);
    } catch (e) {
      setError(e.response?.data?.message || "Failed to load payroll data.");
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => { load(); }, [load]);

  const monthLabel = `${MONTHS[month - 1]} ${year}`;

  const S = data?.summary    || {};
  const A = data?.salaries   || {};
  const E = data?.earned     || {};
  const D = data?.deductions || {};
  const P = data?.payments   || {};

  const totalEmp    = Number(ci(S, ["TotalEmp","TotalEmployees","totalemployees","total"])) || 0;
  const staffCount  = Number(ci(S, ["staffcount","Staff","StaffCount","staff"])) || 0;
  const workerCount = Number(ci(S, ["workercount","Worker","WorkerCount","worker"])) || 0;
  const pfEmp       = Number(ci(S, ["PFEmployees","PFEmp","pfemployees"])) || 0;
  const esiEmp      = Number(ci(S, ["ESIEmployees","ESIEmp","esiemployees"])) || 0;
  const exempted    = Number(ci(S, ["Exempted","ExemptedEmp","exempted"])) || 0;

  const totalSalary  = Number(ci(A, ["TotalSalary","totalsalary","total"])) || 0;
  const staffSalary  = Number(ci(A, ["StaffSalary","staffsalary","staff"])) || 0;
  const workerSalary = Number(ci(A, ["WorkerSalary","workersalary","worker"])) || 0;
  const pfDeducted   = Number(ci(A, ["PFDeducted","pfdeducted","pf"])) || 0;
  const esiDeducted  = Number(ci(A, ["ESIDeducted","esideducted","esi"])) || 0;

  const totalEarned  = Number(ci(E, ["TotalEarned","totalearned","total"])) || 0;
  const staffEarned  = Number(ci(E, ["StaffEarned","staffearned","staff"])) || 0;
  const workerEarned = Number(ci(E, ["WorkerEarned","workerearned","worker"])) || 0;
  const otWages      = Number(ci(E, ["OTWages","otwages","wages"])) || 0;
  const otHours      = Number(ci(E, ["OTHours","othours","hours"])) || 0;

  const bank         = Number(ci(P, ["Bank","bank"])) || 0;
  const cash         = Number(ci(P, ["Cash","cash"])) || 0;
  const netPaid      = Number(ci(P, ["NetSalaryPaid","netsalarypaid","NetPaid"])) || 0;
  const pfPaid       = Number(ci(P, ["PFPaid","pfpaid"])) || 0;
  const esiPaid      = Number(ci(P, ["ESIPaid","esipaid"])) || 0;
  const totalCTC     = Number(ci(P, ["TotalCTC","totalctc","CTC","ctc"])) || 0;

  // SP rs[3]: Department, HeadCount, ManDays, Salary
  const deptPie = (data?.deptWise || []).map((r) => ({
    name:  ci(r, ["Department","deptname","department","dept","name"]) || "—",
    value: Number(ci(r, ["Salary","salary","amount","total","TotalSalary"])) || 0,
  })).filter(r => r.value > 0);

  // SP rs[4]: Designation, HeadCount, ManDays, Salary
  const desigDonut = (data?.desigWise || []).map((r) => ({
    name:  ci(r, ["Designation","designation","designationname","desig","name"]) || "—",
    value: Number(ci(r, ["HeadCount","headcount","count","empcount","TotalEmp"])) || 0,
  })).filter(r => r.value > 0);

  // CTC breakdown treemap data: 3 parts within TotalCTC
  const ctcTree = [
    { name: "Net Salary Paid", value: netPaid,  color: "#1565c0" },
    { name: "PF Paid",         value: pfPaid,   color: "#c62828" },
    { name: "ESI Paid",        value: esiPaid,  color: "#6a1b9a" },
  ].filter(d => d.value > 0);

  const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - 2 + i);

  const selectStyle = {
    background: "var(--bg)", border: "1px solid var(--border)",
    borderRadius: 8, padding: "7px 10px",
    color: "var(--text)", fontSize: 13, minHeight: 36,
  };

  const totalDeductions = pfDeducted + esiDeducted;

  // Trend line chart: rs[6] — [{month, monid, CTC, Net, EPF, ESI}]
  const trendData = (data?.trend || []).map(r => ({
    month: ci(r, ["month","Month"]) || "—",
    CTC:   Number(ci(r, ["CTC","ctc","TotalCTC"])) || 0,
    Net:   Number(ci(r, ["Net","net","NetSalaryPaid"])) || 0,
    EPF:   Number(ci(r, ["EPF","epf","PFPaid"])) || 0,
    ESI:   Number(ci(r, ["ESI","esi","ESIPaid"])) || 0,
  }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <style>{RESPONSIVE_CSS}</style>

      {/* ── Header bar ── */}
      <div style={{
        background: "var(--surface)", borderRadius: 14, padding: "14px 18px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)", border: "1px solid var(--border)",
        display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", rowGap: 8,
      }}>
        <div style={{
          background: "linear-gradient(135deg,#e53935,#c62828)", color: "#fff",
          fontWeight: 800, fontSize: 14, padding: "9px 20px",
          borderRadius: 10, letterSpacing: "0.01em", whiteSpace: "nowrap",
          boxShadow: "0 2px 8px rgba(229,57,53,0.4)",
        }}>
          Payroll Dashboard — {monthLabel}
        </div>
        <select value={month} onChange={e => setMonth(Number(e.target.value))} style={selectStyle}>
          {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
        </select>
        <select value={year} onChange={e => setYear(Number(e.target.value))} style={selectStyle}>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        <button onClick={load} style={{
          display: "flex", alignItems: "center", gap: 6,
          background: "var(--primary)", color: "#fff", border: "none",
          borderRadius: 8, padding: "9px 18px", fontWeight: 700, fontSize: 13,
          cursor: "pointer", minHeight: 36,
        }}>
          <RefreshCw size={13} style={{ animation: loading ? "spin 1s linear infinite" : "none" }} /> Load
        </button>
        {loading && <span className="spinner" />}
        {error && (
          <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "var(--red)" }}>
            <AlertCircle size={13} /> {error}
          </span>
        )}
      </div>

      {/* ── Hero metrics ── */}
      <div className="pd-hero">
        <HeroCard icon={Users}            label="Total Employees" value={fmtN(totalEmp)}   sub={`${staffCount} Staff · ${workerCount} Worker`} color="#1565c0" gradient="linear-gradient(135deg,#1565c0,#0d47a1)" />
        <HeroCard icon={IndianRupee}      label="Gross Salary"    value={fmt(totalSalary)} sub="Actual payable"    color="#2e7d32" gradient="linear-gradient(135deg,#2e7d32,#1b5e20)" />
        <HeroCard icon={CircleDollarSign} label="Net Salary Paid" value={fmt(netPaid)}     sub="After deductions"  color="#6a1b9a" gradient="linear-gradient(135deg,#6a1b9a,#4a148c)" />
        <HeroCard icon={Award}            label="Total CTC"       value={fmt(totalCTC)}    sub="Cost to company"   color="#c62828" gradient="linear-gradient(135deg,#c62828,#b71c1c)" />
      </div>

      {/* ── Employees + CTC breakdown ── */}
      <div className="pd-top2">

        {/* Employees section */}
        <Section icon={Users} title="Employees" color="#1565c0" badge={`Total ${fmtN(totalEmp)}`}>
          <div style={{ background: "var(--bg)", padding: 14 }}>
            {/* Staff vs Worker bar */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
              <div style={{ background: "var(--surface)", borderRadius: 10, padding: "12px 14px", border: "1px solid var(--border)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 10 }}>
                  <div style={{ width: 26, height: 26, borderRadius: 7, background: "#1565c020", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Briefcase size={13} color="#1565c0" />
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Staff</span>
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: "#1565c0" }}>{fmtN(staffCount)}</div>
                <div style={{ marginTop: 8, height: 6, borderRadius: 99, background: "var(--border)" }}>
                  <div style={{ height: "100%", width: `${totalEmp > 0 ? (staffCount/totalEmp*100) : 0}%`, background: "#1565c0", borderRadius: 99 }} />
                </div>
                <div style={{ fontSize: 10, color: "var(--text3)", marginTop: 4 }}>{totalEmp > 0 ? (staffCount/totalEmp*100).toFixed(1) : 0}% of total</div>
              </div>
              <div style={{ background: "var(--surface)", borderRadius: 10, padding: "12px 14px", border: "1px solid var(--border)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 10 }}>
                  <div style={{ width: 26, height: 26, borderRadius: 7, background: "#2e7d3220", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <HardHat size={13} color="#2e7d32" />
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Worker</span>
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: "#2e7d32" }}>{fmtN(workerCount)}</div>
                <div style={{ marginTop: 8, height: 6, borderRadius: 99, background: "var(--border)" }}>
                  <div style={{ height: "100%", width: `${totalEmp > 0 ? (workerCount/totalEmp*100) : 0}%`, background: "#2e7d32", borderRadius: 99 }} />
                </div>
                <div style={{ fontSize: 10, color: "var(--text3)", marginTop: 4 }}>{totalEmp > 0 ? (workerCount/totalEmp*100).toFixed(1) : 0}% of total</div>
              </div>
            </div>
            {/* PF / ESI / Exempted row */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {[
                { icon: Shield,      label: "PF Employees",  value: pfEmp,    color: "#f57f17" },
                { icon: BadgePercent,label: "ESI Employees", value: esiEmp,   color: "#6a1b9a" },
                { icon: Award,       label: "Exempted",      value: exempted, color: "#00838f" },
              ].map(({ icon: Ic, label, value, color }) => (
                <div key={label} style={{ background: "var(--surface)", borderRadius: 10, padding: "10px 12px", border: "1px solid var(--border)", textAlign: "center" }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: color + "20", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 6px" }}>
                    <Ic size={13} color={color} />
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 800, color }}>{fmtN(value)}</div>
                  <div style={{ fontSize: 10, color: "var(--text3)", marginTop: 2, fontWeight: 600 }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        </Section>

        {/* CTC Breakdown Treemap */}
        <Section icon={IndianRupee} title="CTC Breakdown" color="#2e7d32" badge={fmt(totalCTC)}>
          <div style={{ background: "var(--bg)", padding: "10px 12px 12px" }}>
            {/* Total CTC label */}
            <div style={{ fontSize: 11, color: "var(--text3)", fontWeight: 600, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Total CTC = {fmt(totalCTC)}
            </div>
            {ctcTree.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <Treemap
                  data={ctcTree}
                  dataKey="value"
                  aspectRatio={4 / 3}
                  stroke="#fff"
                  content={({ x, y, width, height, name, value, color }) => {
                    if (width < 20 || height < 20) return null;
                    const pct = totalCTC > 0 ? ((value / totalCTC) * 100).toFixed(1) : 0;
                    return (
                      <g>
                        <rect x={x} y={y} width={width} height={height} fill={color} rx={6} ry={6} stroke="#fff" strokeWidth={2} />
                        {width > 70 && height > 36 && (
                          <>
                            <text x={x + width / 2} y={y + height / 2 - 10} textAnchor="middle" fill="#fff" fontSize={Math.min(13, width / 7)} fontWeight={700}>
                              {name}
                            </text>
                            <text x={x + width / 2} y={y + height / 2 + 8} textAnchor="middle" fill="rgba(255,255,255,0.9)" fontSize={Math.min(12, width / 8)} fontWeight={800}>
                              {fmt(value)}
                            </text>
                            <text x={x + width / 2} y={y + height / 2 + 24} textAnchor="middle" fill="rgba(255,255,255,0.75)" fontSize={10}>
                              {pct}%
                            </text>
                          </>
                        )}
                      </g>
                    );
                  }}
                >
                  {ctcTree.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Treemap>
              </ResponsiveContainer>
            ) : <NoData />}
            {/* Legend */}
            <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap" }}>
              {ctcTree.map(({ name, value, color }) => (
                <div key={name} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: color, flexShrink: 0 }} />
                  <span style={{ color: "var(--text2)", fontWeight: 600 }}>{name}</span>
                  <span style={{ color, fontWeight: 800 }}>{fmt(value)}</span>
                </div>
              ))}
            </div>
          </div>
        </Section>
      </div>

      {/* ── Charts: Dept Pie + Designation Donut ── */}
      <div className="pd-charts">
        <Section icon={Building2} title="Salary — Department Wise" color="#6a1b9a" badge={`${deptPie.length} depts`}>
          <div style={{ background: "var(--bg)", padding: "10px 0 4px", height: 260 }}>
            {deptPie.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={deptPie} dataKey="value" nameKey="name"
                    cx="42%" cy="48%" outerRadius={90}
                    label={({ percent }) => percent > 0.05 ? `${(percent*100).toFixed(0)}%` : ""} labelLine={false}>
                    {deptPie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip content={<ChartTooltip money />} />
                  <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: 10 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <NoData />}
          </div>
        </Section>

        <Section icon={Users} title="Employees — Designation Wise" color="#00838f" badge={`${desigDonut.length} designations`}>
          <div style={{ background: "var(--bg)", padding: "10px 0 4px", height: 260 }}>
            {desigDonut.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={desigDonut} dataKey="value" nameKey="name"
                    cx="42%" cy="48%" innerRadius={55} outerRadius={90}
                    label={({ percent }) => percent > 0.05 ? `${(percent*100).toFixed(0)}%` : ""} labelLine={false}>
                    {desigDonut.map((_, i) => <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />)}
                  </Pie>
                  <Tooltip content={({ active, payload }) => active && payload?.length ? (
                    <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: "8px 12px", fontSize: 12 }}>
                      <div style={{ fontWeight: 700, color: payload[0].payload.fill }}>{payload[0].name}</div>
                      <div style={{ color: "var(--text2)" }}>{fmtN(payload[0].value)} employees</div>
                    </div>
                  ) : null} />
                  <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: 10 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <NoData />}
          </div>
        </Section>
      </div>

      {/* ── Earned Salaries + Deductions ── */}
      <div className="pd-mid2">

        {/* Earned Salaries */}
        <Section icon={IndianRupee} title="Earned Salaries" color="#f57f17">
          <div style={{ background: "var(--bg)", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
            <StatTile icon={IndianRupee} label="Total Earned" value={fmt(totalEarned)} color="#f57f17" big
              sub={`${totalSalary > 0 ? ((totalEarned/totalSalary)*100).toFixed(1) : 0}% of gross salary`} />
            <div style={{ display: "flex", gap: 10 }}>
              <StatTile icon={Briefcase} label="Staff Earned"  value={fmt(staffEarned)}  color="#1565c0" />
              <StatTile icon={HardHat}   label="Worker Earned" value={fmt(workerEarned)} color="#2e7d32" />
            </div>
            {/* OT inline */}
            <div style={{ display: "flex", gap: 10 }}>
              <StatTile icon={Timer}        label="OT Hours" value={fmtHrs(otHours)} color="#6a1b9a" />
              <StatTile icon={CircleDollarSign} label="OT Wages" value={fmt(otWages)}  color="#00838f" />
            </div>
          </div>
        </Section>

        {/* Deductions */}
        <Section icon={TrendingDown} title="Deductions" color="#c62828" badge={`Total ${fmt(totalDeductions)}`}>
          <div style={{ background: "var(--bg)" }}>
            <DeductBar label="PF Deducted"  value={pfDeducted}  total={totalSalary} color="#c62828" />
            <DeductBar label="ESI Deducted" value={esiDeducted} total={totalSalary} color="#e53935" />
            <DeductBar label="PF Paid (Employer)"  value={pfPaid}  total={totalCTC} color="#6a1b9a" />
            <DeductBar label="ESI Paid (Employer)" value={esiPaid} total={totalCTC} color="#8e24aa" />
          </div>
        </Section>
      </div>

      {/* ── Payments & CTC ── */}
      <Section icon={CreditCard} title="Payments & Cost to Company" color="#1565c0">
        <div className="pd-pay3" style={{ padding: 14, background: "var(--bg)" }}>
          <StatTile icon={Landmark}         label="Bank Transfer"   value={fmt(bank)}    color="#1565c0" big sub={`${netPaid > 0 ? ((bank/netPaid)*100).toFixed(1) : 0}% of net paid`} />
          <StatTile icon={Banknote}         label="Cash"            value={fmt(cash)}    color="#2e7d32" big sub="Cash disbursement" />
          <StatTile icon={CircleDollarSign} label="Net Salary Paid" value={fmt(netPaid)} color="#f57f17" big sub="Bank + Cash" />
          <StatTile icon={Shield}           label="PF Paid"         value={fmt(pfPaid)}  color="#c62828" />
          <StatTile icon={BadgePercent}     label="ESI Paid"        value={fmt(esiPaid)} color="#6a1b9a" />
          <StatTile icon={Award}            label="Total CTC"       value={fmt(totalCTC)} color="#00838f" big sub="Employee + Employer cost" />
        </div>
      </Section>

      {/* ── 6-Month Trend Line Chart ── */}
      <Section icon={TrendingDown} title="Monthly Trend — CTC / Net / EPF / ESI" color="#37474f">
        <div style={{ background: "var(--bg)", padding: "14px 8px 8px", height: 300 }}>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 8, right: 20, left: 10, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "var(--text3)" }} />
                <YAxis tickFormatter={v => v >= 100000 ? `${(v/100000).toFixed(1)}L` : v >= 1000 ? `${(v/1000).toFixed(0)}K` : v}
                  tick={{ fontSize: 10, fill: "var(--text3)" }} width={42} />
                <Tooltip content={<ChartTooltip money />} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="CTC" name="CTC"       stroke="#c62828" strokeWidth={2.5} dot={{ r: 4, fill: "#c62828" }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="Net" name="Net Paid"  stroke="#1565c0" strokeWidth={2.5} dot={{ r: 4, fill: "#1565c0" }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="EPF" name="EPF"       stroke="#2e7d32" strokeWidth={2}   dot={{ r: 3, fill: "#2e7d32" }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="ESI" name="ESI"       stroke="#f57f17" strokeWidth={2}   dot={{ r: 3, fill: "#f57f17" }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <NoData />}
        </div>
      </Section>

    </div>
  );
}
