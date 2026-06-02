const Student = require("../models/Student");
const Expense = require("../models/Expense");
const catchAsync = require("../utils/catchAsync");
const calculateSettlement = require("../utils/calculateSettlement");

exports.renderHome = (req, res) => {
  res.render("home");
};

exports.renderDashboard = catchAsync(async (req, res) => {
  const students = await Student.find().sort({ createdAt: 1 }).lean();
  const expenses = await Expense.find()
    .populate("paidBy")
    .sort({ createdAt: -1 })
    .lean();

  const dashboard = calculateSettlement(students, expenses);
  res.render("dashboard", { ...dashboard, expenses });
});
