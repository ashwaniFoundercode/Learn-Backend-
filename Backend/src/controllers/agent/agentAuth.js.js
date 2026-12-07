const agentRegister = (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Name, email and password are required"
    });
  }

  return res.status(201).json({
    success: true,
    message: "Agent registration successful (Demo Mode)",
    data: { name, email }
  });
};

const agentLogin = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required"
    });
  }

  return res.status(200).json({
    success: true,
    message: "Agent login successful (Demo Mode)",
    token: "demo-agent-jwt-token",
    data: { email, role: "agent" }
  });
};

const getAgentDashboard = (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Agent dashboard fetched successfully",
    tasks: [
      { id: 1, title: "Handle customer inquiry", status: "In Progress" },
      { id: 2, title: "Review feedback", status: "Pending" }
    ]
  });
};

module.exports = {
  agentLogin,
  agentRegister,
  getAgentDashboard
};
