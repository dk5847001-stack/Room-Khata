const roundCurrency = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

const getStudentId = (student) => student._id.toString();

const calculateSettlement = (students, expenses) => {
  const studentCount = students.length;
  const totals = Object.fromEntries(students.map((student) => [getStudentId(student), 0]));
  const categoryTotals = {};

  expenses.forEach((expense) => {
    const studentId = expense.paidBy?._id?.toString() || expense.paidBy?.toString();
    if (studentId && Object.hasOwn(totals, studentId)) {
      totals[studentId] += expense.amount;
    }

    const category = expense.category || "Other";
    categoryTotals[category] = (categoryTotals[category] || 0) + expense.amount;
  });

  const totalExpense = roundCurrency(expenses.reduce((sum, expense) => sum + expense.amount, 0));
  const perStudentShare = studentCount ? totalExpense / studentCount : 0;

  const studentStats = students.map((student) => {
    const totalPaid = roundCurrency(totals[getStudentId(student)]);
    const balance = roundCurrency(totalPaid - perStudentShare);
    let status = "Settled";

    if (balance > 0) status = "Should Receive";
    if (balance < 0) status = "Needs to Pay";

    return { ...student, totalPaid, balance, status };
  });

  const creditors = studentStats
    .filter((student) => student.balance > 0)
    .map((student) => ({ name: student.name, amount: student.balance }));
  const debtors = studentStats
    .filter((student) => student.balance < 0)
    .map((student) => ({ name: student.name, amount: Math.abs(student.balance) }));
  const settlements = [];

  let debtorIndex = 0;
  let creditorIndex = 0;

  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];
    const amount = roundCurrency(Math.min(debtor.amount, creditor.amount));

    if (amount > 0) settlements.push({ from: debtor.name, to: creditor.name, amount });

    debtor.amount = roundCurrency(debtor.amount - amount);
    creditor.amount = roundCurrency(creditor.amount - amount);

    if (debtor.amount === 0) debtorIndex += 1;
    if (creditor.amount === 0) creditorIndex += 1;
  }

  const sortedStudents = [...studentStats].sort((a, b) => b.totalPaid - a.totalPaid);
  const categorySummary = Object.entries(categoryTotals)
    .map(([category, total]) => ({ category, total: roundCurrency(total) }))
    .sort((a, b) => b.total - a.total);

  return {
    totalExpense,
    perStudentShare: roundCurrency(perStudentShare),
    totalTransactions: expenses.length,
    studentStats,
    settlements,
    categorySummary,
    highestPaid: sortedStudents[0] || null,
    lowestPaid: sortedStudents.at(-1) || null
  };
};

module.exports = calculateSettlement;
