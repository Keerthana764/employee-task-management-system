
const express = require("express");

const router = express.Router();

const {
    registerUser,
    loginUser,
    checkApprovalStatus
} = require("../controllers/authcontroller");

router.post("/register", registerUser);

router.post("/login", loginUser);

router.post("/approval-status", checkApprovalStatus);

module.exports = router;
