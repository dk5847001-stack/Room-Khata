const Expense = require("../models/Expense");
const Student = require("../models/Student");
const catchAsync = require("../utils/catchAsync");
const calculateSettlement = require("../utils/calculateSettlement");

const getMonthKey = (date) => new Date(date).toISOString().slice(0, 7);
const getMonthLabel = (month) => {
  const [year, monthIndex] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(year, monthIndex - 1, 1)));
};

exports.index = catchAsync(async (req, res) => {
  const [students, expenses] = await Promise.all([
    Student.find().sort({ createdAt: 1 }).lean(),
    Expense.find().populate("paidBy").sort({ expenseDate: -1 }).lean()
  ]);

  const groupedExpenses = expenses.reduce((groups, expense) => {
    const month = getMonthKey(expense.expenseDate);
    groups[month] ||= [];
    groups[month].push(expense);
    return groups;
  }, {});

  const months = Object.keys(groupedExpenses).sort().reverse();
  const selectedMonth = months.includes(req.query.month) ? req.query.month : months[0] || "";
  const monthlyReports = months.map((month) => ({
    month,
    label: getMonthLabel(month),
    ...calculateSettlement(students, groupedExpenses[month])
  }));
  const report = monthlyReports.find((item) => item.month === selectedMonth) || null;

  res.render("reports/index", { monthlyReports, selectedMonth, report, students });
});
