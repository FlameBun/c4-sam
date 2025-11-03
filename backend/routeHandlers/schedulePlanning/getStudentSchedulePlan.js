export default function getStudentSchedulePlan(req, res) {
  const { authUser } = req;
  console.log(authUser);
  return res.status(200).json({});
}
