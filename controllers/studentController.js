const Student = require("../models/Student");
const Expense = require("../models/Expense");
const catchAsync = require("../utils/catchAsync");
const ExpressError = require("../utils/ExpressError");

const findStudent = async (id) => {
  const student = await Student.findById(id);
  if (!student) throw new ExpressError("Student not found.", 404);
  return student;
};

exports.index = catchAsync(async (req, res) => {
  const students = await Student.find().sort({ createdAt: 1 });
  res.render("students/index", { students });
});

exports.renderNewForm = catchAsync(async (req, res) => {
  const studentCount = await Student.countDocuments();
  if (studentCount >= 3) {
    req.flash("error", "Room me maximum 3 students hi add ho sakte hain.");
    return res.redirect("/students");
  }

  res.render("students/new");
});

exports.createStudent = catchAsync(async (req, res) => {
  const { mobile = "", roomNo = "" } = req.body;
  const name = req.body.name?.trim();
  if (!name) throw new ExpressError("Student name is required.", 400);

  const studentCount = await Student.countDocuments();
  if (studentCount >= 3) {
    req.flash("error", "Room me maximum 3 students hi add ho sakte hain.");
    return res.redirect("/students");
  }

  const student = await Student.create({ name, mobile, roomNo });
  req.flash("success", "Student added successfully");
  res.redirect(req.body.redirectTo === "/dashboard" ? "/dashboard" : `/students/${student._id}`);
});

exports.showStudent = catchAsync(async (req, res) => {
  const student = await findStudent(req.params.id);
  const expenses = await Expense.find({ paidBy: student._id }).sort({ expenseDate: -1 });
  const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  res.render("students/show", { student, expenses, totalSpent });
});

exports.renderEditForm = catchAsync(async (req, res) => {
  const student = await findStudent(req.params.id);
  res.render("students/edit", { student });
});

exports.updateStudent = catchAsync(async (req, res) => {
  const student = await findStudent(req.params.id);
  const { mobile = "", roomNo = "" } = req.body;
  const name = req.body.name?.trim();
  if (!name) throw new ExpressError("Student name is required.", 400);

  student.name = name;
  student.mobile = mobile;
  student.roomNo = roomNo;
  await student.save();

  req.flash("success", "Student updated successfully");
  res.redirect(`/students/${student._id}`);
});

exports.deleteStudent = catchAsync(async (req, res) => {
  const student = await findStudent(req.params.id);
  await Expense.deleteMany({ paidBy: student._id });
  await student.deleteOne();
  req.flash("success", "Student deleted successfully");
  res.redirect("/students");
});
