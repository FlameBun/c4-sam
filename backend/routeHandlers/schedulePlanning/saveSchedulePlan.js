export default function saveSchedulePlan(req, res) {
  const { authUser } = req;
  const { plan } = req.body;
  console.log(authUser);
  console.log(plan);
  return res.status(200).json({ message: "Saved successfully." });
}
