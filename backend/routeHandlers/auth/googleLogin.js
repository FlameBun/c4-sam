import { env } from "../../config/env.js";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import axios from "axios";
import StatusCodes from "http-status-codes";
import { User } from "../../models/userModel.js";
import { logger } from "../../config/logger.js";

export async function googleLogin(req, res) {
  const { authCode } = req.body;

  try {
    // (TP: ChatGPT) Exchange authorization code for tokens
    const tokenRes = await axios.post("https://oauth2.googleapis.com/token", {
      code: authCode,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: "postmessage",
      grant_type: "authorization_code",
    });

    const { id_token } = tokenRes.data;

    // (TP: ChatGPT) Use OAuth2Client to verify integrity/authenticity of ID token
    const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);
    const ticket = await client.verifyIdToken({
      idToken: id_token,
      audience: env.GOOGLE_CLIENT_ID,
    });

    const { email, picture } = ticket.getPayload();

    // Verify user's email domain is stonybrook.edu
    const domain = email.split("@")[1]?.toLowerCase();
    if (domain !== "stonybrook.edu") {
      const errorMessage = `Email domains outside of "stonybrook.edu" are prohibited.`;
      logger.error(errorMessage);
      res.status(StatusCodes.FORBIDDEN).json({ errorMessage });
      return;
    }

    // Find info of requesting user
    const user = await User.findOne({ email }).select("role level subject collegeAcronym");

    // Prohibit user from logging in if they do not exist in the database
    if (user === null) {
      const errorMessage = `Email "${email}" does not exist in SAM.`;
      logger.error(errorMessage);
      res.status(StatusCodes.FORBIDDEN).json({ errorMessage });
      return;
    }

    // Create JWT that represents the user's authenticated session
    const { _id, role, level, subject, collegeAcronym } = user;
    const advisorLevel = role === "academic_advisor" ? level : null;
    const advisorSubject = role === "academic_advisor" ? subject : null;
    const advisorCollegeAcronym = role === "academic_advisor" ? collegeAcronym : null;
    const sessionToken = jwt.sign(
      {
        _id,
        role,
        advisorLevel,
        advisorSubject,
        advisorCollegeAcronym,
      },
      env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Send JWT in cookie
    res.cookie("token", sessionToken, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 3600000, // 1 hour
    });

    res.status(StatusCodes.OK).json({
      user: {
        _id,
        role,
        advisorLevel,
        advisorSubject,
        advisorCollegeAcronym,
      },
    });
  } catch (error) {
    logger.error(error);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ errorMessage: "Failed to authenticate with Google." });
  }
}
