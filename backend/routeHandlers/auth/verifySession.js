import { env } from "../../config/env.js";
import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";

export async function verifySession(req, res) {
  try {
    const token = req.cookies.token;

    // Verify existence of token
    if (!token) {
      res.status(StatusCodes.OK).json({ user: null });
      return;
    }

    // Verify JWT and send back user info
    const { _id, role, advisorLevel, advisorSubject, advisorCollegeAcronym } = jwt.verify(
      token,
      env.JWT_SECRET
    );
    res.status(StatusCodes.OK).json({
      user: {
        _id,
        role,
        advisorLevel: advisorLevel ?? null,
        advisorSubject: advisorSubject ?? null,
        advisorCollegeAcronym: advisorCollegeAcronym ?? null,
      },
    });
  } catch (error) {
    console.error("Session verification failed. ", error);
    res.status(StatusCodes.OK).json({ user: null });
  }
}
