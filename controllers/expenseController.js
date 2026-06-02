const Expense = require("../models/Expense");
const Student = require("../models/Student");
const catchAsync = require("../utils/catchAsync");
const ExpressError = require("../utils/ExpressError");

const categories = ["Grocery", "Food", "Gas", "Electricity", "Internet", "Rent", "Water", "Room Items", "Other"];
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const findExpense = async (id) => {
  const expense = await Expense.findById(id).populate("paidBy");
  if (!expense) throw new ExpressError("Expense not found.", 404);
  return expense;
};

const validateExpense = async ({ paidBy, amount, shortDescription, category }) => {
  if (!paidBy || !amount || !shortDescription?.trim() || !category) {
    throw new ExpressError("Paid by, amount, short description and category are required.", 400);
  }

  if (!Number.isFinite(Number(amount)) || Number(amount) < 1) {
    throw new ExpressError("Expense amount must be at least 1.", 400);
  }
  if (!categories.includes(category)) throw new ExpressError("Please select a valid expense category.", 400);

  const student = await Student.findById(paidBy);
  if (!student) throw new ExpressError("Student not found.", 404);
};

exports.index = catchAsync(async (req, res) => {
  const { student = "", category = "", month = "", search = "" } = req.query;
  const query = {};

  if (student) query.paidBy = student;
  if (categories.includes(category)) query.category = category;
  if (/^\d{4}-\d{2}$/.test(month)) {
    const [year, monthIndex] = month.split("-").map(Number);
    query.expenseDate = {
      $gte: new Date(Date.UTC(year, monthIndex - 1, 1)),
      $lt: new Date(Date.UTC(year, monthIndex, 1))
    };
  }
  if (search.trim()) query.shortDescription = { $regex: escapeRegex(search.trim()), $options: "i" };

  const [expenses, students] = await Promise.all([
    Expense.find(query).populate("paidBy").sort({ createdAt: -1 }),
    Student.find().sort({ createdAt: 1 })
  ]);

  res.render("expenses/index", { expenses, students, categories, filters: { student, category, month, search } });
});

exports.renderNewForm = catchAsync(async (req, res) => {
  const students = await Student.find().sort({ createdAt: 1 });
  res.render("expenses/new", { students, categories });
});

exports.createExpense = catchAsync(async (req, res) => {
  const { paidBy, amount, shortDescription, category, expenseDate } = req.body;
  await validateExpense({ paidBy, amount, shortDescription, category });

  const expense = await Expense.create({
    paidBy,
    amount,
    shortDescription: shortDescription.trim(),
    category,
    expenseDate: expenseDate || undefined
  });

  req.flash("success", "Expense added successfully");
  res.redirect(req.body.redirectTo === "/dashboard" ? "/dashboard" : `/expenses/${expense._id}`);
});

exports.showExpense = catchAsync(async (req, res) => {
  const expense = await findExpense(req.params.id);
  res.render("expenses/show", { expense });
});

exports.renderEditForm = catchAsync(async (req, res) => {
  const expense = await findExpense(req.params.id);
  const students = await Student.find().sort({ createdAt: 1 });
  res.render("expenses/edit", { expense, students, categories });
});

exports.updateExpense = catchAsync(async (req, res) => {
  const { paidBy, amount, shortDescription, category, expenseDate } = req.body;
  await validateExpense({ paidBy, amount, shortDescription, category });

  const expense = await Expense.findByIdAndUpdate(
    req.params.id,
    { paidBy, amount, shortDescription: shortDescription.trim(), category, expenseDate: expenseDate || undefined },
    { new: true, runValidators: true }
  );
  if (!expense) throw new ExpressError("Expense not found.", 404);

  req.flash("success", "Expense updated successfully");
  res.redirect(`/expenses/${expense._id}`);
});

exports.deleteExpense = catchAsync(async (req, res) => {
  const expense = await Expense.findByIdAndDelete(req.params.id);
  if (!expense) throw new ExpressError("Expense not found.", 404);
  req.flash("success", "Expense deleted successfully");
  res.redirect(req.body.redirectTo === "/dashboard" ? "/dashboard" : "/expenses");
});
