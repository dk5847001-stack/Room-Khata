const express = require("express");
const studentController = require("../controllers/studentController");

const router = express.Router();

router.get("/", studentController.index);
router.get("/new", studentController.renderNewForm);
router.post("/", studentController.createStudent);
router.get("/:id", studentController.showStudent);
router.get("/:id/edit", studentController.renderEditForm);
router.put("/:id", studentController.updateStudent);
router.delete("/:id", studentController.deleteStudent);

module.exports = router;
