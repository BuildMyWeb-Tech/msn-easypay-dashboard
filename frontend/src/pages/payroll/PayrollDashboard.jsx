import React, { useState, useCallback, useEffect } from "react";
import { RefreshCw, Users, IndianRupee, Clock, Minus, CreditCard, Building2, AlertCircle } from "lucide-react";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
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

const PIE_COLORS   = ["#e53935","#1565c0","#2e7d32","#f57f17","#6a1b9a","#00838f","#4e342e","#37474f"];
const DONUT_COLORS = ["#e53935","#fb8c00","#43a047","#1e88e5","#8e24aa","#00acc1","#f06292","#aed581"];

// ── KPI tile with colored accent bar ──────────────────────────────────────────
function KpiTile({ label, value, color = "#e53935", big = false }) {
  return (
    <div style={{
      background: "var(--surface)", borderRadius: 10,
      overflow: "hidden", flex: 1, minWidth: 0,
      boxShadow: "0 1px 6px rgba(0,0,0,0.07)",
      border: "1px solid var(--border)",
    }}>
      <div style={{ height: 4, background: color }} />
      <div style={{ padding: "12px 14px" }}>
        <div style={{
          fontSize: 10, color: "var(--text3)", fontWeight: 700,
          textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6,
        }}>{label}</div>
        <div style={{
          fontSize: big ? 24 : 20, fontWeight: 800,
          color: color, lineHeight: 1.1,
        }}>{value}</div>
      </div>
    </div>
  );
}

// ── Section with colored header band ─────────────────────────────────────────
function Section({ icon: Icon, title, color = "#e53935", children, style }) {
  return (
    <div style={{
      borderRadius: 12, overflow: "hidden",
      boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
      border: "1px solid var(--border)",
      ...style,
    }}>
      <div style={{
        background: color, padding: "11px 16px",
        display: "flex", alignItems: "center", gap: 9,
      }}>
        <Icon size={15} style={{ color: "#fff", flexShrink: 0 }} />
        <span style={{ fontWeight: 700, fontSize: 13, color: "#fff", letterSpacing: "0.01em" }}>
          {title}
        </span>
      </div>
      {children}
    </div>
  );
}

function KpiRow({ items, colors }) {
  return (
    <div style={{ display: "flex", gap: 10, padding: 12, flexWrap: "wrap", background: "var(--bg)" }}>
      {items.map(({ label, value }, i) => (
        <KpiTile key={label} label={label} value={value}
          color={colors ? colors[i % colors.length] : "#e53935"} />
      ))}
    </div>
  );
}

const renderPieLabel = ({ name, percent }) => percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : "";

function NoData() {
  return (
    <div style={{
      height: "100%", display: "flex", alignItems: "center", justifyContent: "center",
      color: "var(--text3)", fontSize: 13, padding: 20,
    }}>
      No data for selected period
    </div>
  );
}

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
  const O = data?.ot         || {};
  const D = data?.deductions || {};
  const P = data?.payments   || {};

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

  const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - 2 + i);

  const selectStyle = {
    background: "var(--bg)", border: "1px solid var(--border)",
    borderRadius: 8, padding: "7px 10px",
    color: "var(--text)", fontSize: 13, minHeight: 36,
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

      {/* ── header bar ── */}
      <div style={{
        background: "var(--surface)", borderRadius: 12, padding: "14px 16px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.07)", border: "1px solid var(--border)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div style={{
            background: "var(--primary)", color: "#fff",
            fontWeight: 800, fontSize: 14, padding: "8px 18px",
            borderRadius: 8, letterSpacing: "0.01em", whiteSpace: "nowrap",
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
            borderRadius: 8, padding: "8px 16px", fontWeight: 700, fontSize: 13,
            cursor: "pointer", minHeight: 36,
          }}>
            <RefreshCw size={13} /> Load
          </button>
          {loading && <span className="spinner" />}
          {error && (
            <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "var(--red)" }}>
              <AlertCircle size={13} /> {error}
            </span>
          )}
        </div>
      </div>

      {/* ── 1. Employees ── */}
      <Section icon={Users} title="Employees" color="#1565c0">
        <div style={{ display: "flex", gap: 10, padding: 12, background: "var(--bg)", flexWrap: "wrap" }}>
          <KpiTile label="Total" value={fmtN(ci(S, ["TotalEmp","TotalEmployees","totalemployees","total"]))}
            color="#e53935" big />
          <KpiTile label="Staff"        value={fmtN(ci(S, ["staffcount","Staff","StaffCount","staff"]))}         color="#1565c0" />
          <KpiTile label="Worker"       value={fmtN(ci(S, ["workercount","Worker","WorkerCount","worker"]))}       color="#2e7d32" />
          <KpiTile label="PF Employees" value={fmtN(ci(S, ["PFEmployees","PFEmp","pfemployees","pfemp"]))} color="#f57f17" />
          <KpiTile label="ESI Employees" value={fmtN(ci(S, ["ESIEmployees","ESIEmp","esiemployees","esiemp"]))} color="#6a1b9a" />
          <KpiTile label="Exempted"     value={fmtN(ci(S, ["Exempted","ExemptedEmp","exempted"]))}  color="#00838f" />
        </div>
      </Section>

      {/* ── 2. Actual Salaries (3 KPIs only — PF/ESI/Exempted removed) ── */}
      <Section icon={IndianRupee} title="Actual Salaries" color="#2e7d32">
        <div style={{ display: "flex", gap: 10, padding: 12, background: "var(--bg)", flexWrap: "wrap" }}>
          <KpiTile label="Total Salary"  value={fmt(ci(A, ["TotalSalary","totalsalary","total"]))}         color="#2e7d32" big />
          <KpiTile label="Staff Salary"  value={fmt(ci(A, ["StaffSalary","staffsalary","staff"]))}         color="#1565c0" />
          <KpiTile label="Worker Salary" value={fmt(ci(A, ["WorkerSalary","workersalary","worker"]))}      color="#f57f17" />
        </div>
      </Section>

      {/* ── 3. Charts — Dept Pie + Designation Donut (moved up) ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <Section icon={Building2} title="Salary — Department Wise" color="#6a1b9a">
          <div style={{ background: "var(--bg)", padding: "8px 0", height: 220 }}>
            {deptPie.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={deptPie} dataKey="value" nameKey="name"
                    cx="42%" cy="50%" outerRadius={78}
                    label={renderPieLabel} labelLine={false}>
                    {deptPie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => fmt(v)} />
                  <Legend iconSize={9} wrapperStyle={{ fontSize: 10 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <NoData />}
          </div>
        </Section>

        <Section icon={Users} title="Employees — Designation Wise" color="#00838f">
          <div style={{ background: "var(--bg)", padding: "8px 0", height: 220 }}>
            {desigDonut.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={desigDonut} dataKey="value" nameKey="name"
                    cx="50%" cy="50%" innerRadius={60} outerRadius={85}
                    label={renderPieLabel} labelLine={false}>
                    {desigDonut.map((_, i) => <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => `${fmtN(v)} emp`} />
                  <Legend iconSize={9} wrapperStyle={{ fontSize: 10 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <NoData />}
          </div>
        </Section>
      </div>

      {/* ── 4. Earned Salaries + Deductions side by side ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <Section icon={IndianRupee} title="Earned Salaries" color="#f57f17">
          <div style={{ display: "flex", gap: 10, padding: 12, background: "var(--bg)", flexDirection: "column" }}>
            <KpiTile label="Total Earned" value={fmt(ci(E, ["TotalEarned","totalearned","total"]))} color="#f57f17" big />
            <div style={{ display: "flex", gap: 10 }}>
              <KpiTile label="Staff"  value={fmt(ci(E, ["StaffEarned","staffearned","staff"]))}   color="#1565c0" />
              <KpiTile label="Worker" value={fmt(ci(E, ["WorkerEarned","workerearned","worker"]))} color="#2e7d32" />
            </div>
          </div>
        </Section>

        <Section icon={Minus} title="Deductions" color="#c62828">
          <div style={{ display: "flex", gap: 10, padding: 12, background: "var(--bg)", flexWrap: "wrap" }}>
            <KpiTile label="PF Deducted"      value={fmt(ci(D, ["PFDeducted","pfdeducted","pf"]))}              color="#c62828" />
            <KpiTile label="ESI Deducted"     value={fmt(ci(D, ["ESIDeducted","esideducted","esi"]))}            color="#e53935" />
            <KpiTile label="TDS Deducted"     value={fmt(ci(D, ["TDSDeducted","tdsdeducted","tds","TDS"]))}      color="#6a1b9a" />
            <KpiTile label="Other Deductions" value={fmt(ci(D, ["OtherDeductions","otherdeductions","Other","other"]))} color="#37474f" />
          </div>
        </Section>
      </div>

      {/* ── 5. Over Time — OTWages/OTHours are in rs[2] (same as earned) ── */}
      <Section icon={Clock} title="Over Time" color="#f57f17">
        <div style={{ display: "flex", gap: 10, padding: 12, background: "var(--bg)" }}>
          <KpiTile label="OT Hours" value={fmtHrs(ci(E, ["OTHours","othours","hours"]))} color="#f57f17" big />
          <KpiTile label="OT Wages" value={fmt(ci(E, ["OTWages","otwages","wages"]))}    color="#1565c0" />
        </div>
      </Section>

      {/* ── 6. Payments + Cost to Company ── */}
      <Section icon={CreditCard} title="Payments & Cost to Company" color="#1565c0">
        <div style={{ display: "flex", gap: 10, padding: 12, background: "var(--bg)", flexWrap: "wrap" }}>
          <KpiTile label="Bank"            value={fmt(ci(P, ["Bank","bank","BankTransfer"]))}                       color="#1565c0" big />
          <KpiTile label="Cash"            value={fmt(ci(P, ["Cash","cash"]))}                                      color="#2e7d32" />
          <KpiTile label="Net Salary Paid" value={fmt(ci(P, ["NetSalaryPaid","netsalarypaid","NetPaid","netpaid"]))} color="#f57f17" />
          <KpiTile label="PF Paid"         value={fmt(ci(P, ["PFPaid","pfpaid"]))}                                  color="#c62828" />
          <KpiTile label="ESI Paid"        value={fmt(ci(P, ["ESIPaid","esipaid"]))}                                color="#6a1b9a" />
          <KpiTile label="Total CTC"       value={fmt(ci(P, ["TotalCTC","totalctc","CTC","ctc"]))}                  color="#00838f" big />
        </div>
      </Section>

    </div>
  );
}
