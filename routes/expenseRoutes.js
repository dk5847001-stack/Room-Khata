const express = require("express");
const expenseController = require("../controllers/expenseController");

const router = express.Router();

router.get("/", expenseController.index);
router.get("/new", expenseController.renderNewForm);
router.post("/", expenseController.createExpense);
router.get("/:id", expenseController.showExpense);
router.get("/:id/edit", expenseController.renderEditForm);
router.put("/:id", expenseController.updateExpense);
router.delete("/:id", expenseController.deleteExpense);

module.exports = router;
