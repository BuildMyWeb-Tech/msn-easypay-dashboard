const { sql, poolPromise, getPool } = require("../database/sqlConnection");

async function resolvePool(dbName) {
  if (dbName) return getPool(dbName);
  return poolPromise;
}

// SP: PRW_GetPayrollDashboard @companyid int, @month int, @year int
// Expected recordsets (adjust once SP is confirmed):
//   [0] Summary   — TotalEmp, Staff, Worker, PFEmployees, ESIEmployees, Exempted
//   [1] Salaries  — TotalSalary, StaffSalary, WorkerSalary, PFSalary, ESISalary, ExemptedSalary
//   [2] Earned    — TotalEarned, StaffEarned, WorkerEarned
//   [3] OT        — OTHours, OTWages
//   [4] Deductions — PFDeducted, ESIDeducted, TDSDeducted, OtherDeductions
//   [5] Payments  — Bank, Cash, NetSalaryPaid, PFPaid, ESIPaid, TotalCTC
//   [6] DeptWise  — [{deptname, salary}]  for pie chart
//   [7] DesigWise — [{designation, count}] for donut chart
async function getPayrollDashboard(companyId, month, year, dbName) {
  const pool = await resolvePool(dbName);
  const res = await pool.request()
    .input("companyid", sql.Int, parseInt(companyId))
    .input("month",     sql.Int, parseInt(month))
    .input("year",      sql.Int, parseInt(year))
    .execute("PRW_GetPayrollDashboard");

  // SP returns 6 recordsets:
  //   rs[0] summary   — TotalEmp, staffcount, workercount, PFEmployees, ESIEmployees, Exempted
  //   rs[1] salaries  — TotalSalary, WorkerSalary, StaffSalary, ESIDeducted, PFDeducted, ExemptedSalary
  //   rs[2] earned+OT — TotalEarned, WorkerEarned, StaffEarned, OTWages, OTHours
  //   rs[3] deptWise  — [{Department, HeadCount, ManDays, Salary}]
  //   rs[4] desigWise — [{Designation, HeadCount, ManDays, Salary}]
  //   rs[5] payments  — Bank, Cash, PFPaid, ESIPaid, TotalCTC, NetSalaryPaid
  const rs = res.recordsets;
  return {
    summary:    rs[0]?.[0] || {},
    salaries:   rs[1]?.[0] || {},
    earned:     rs[2]?.[0] || {},
    ot:         rs[2]?.[0] || {},        // OT columns (OTWages, OTHours) are in rs[2]
    deductions: rs[1]?.[0] || {},        // Deduction columns (PFDeducted, ESIDeducted) are in rs[1]
    payments:   rs[5]?.[0] || {},
    deptWise:   rs[3]  || [],
    desigWise:  rs[4]  || [],
  };
}

module.exports = { getPayrollDashboard };
