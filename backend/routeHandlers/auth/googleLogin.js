import { env } from "../../env.js";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import axios from "axios";
import StatusCodes from "http-status-codes";
import { User, Student, Instructor, AcademicAdvisor, Registrar } from "../../models/userModel.js";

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

    // Find info of requesting user
    const { email, picture } = ticket.getPayload();
    const user = await User.findOne({ email }).select("role level subject collegeAcronym");

    // Prohibit user from logging in if they do not exist in the database
    if (user === null) {
      const errorMessage = `Email "${email}" does not exist in the database.`;
      console.error(errorMessage);
      res.status(StatusCodes.FORBIDDEN).json({ errorMessage });
    }

    // Create JWT that represents the user's authenticated session
    const { _id, role, level, subject, collegeAcronym } = user;
    const sessionToken = jwt.sign(
      {
        _id,
        role,
        advisorLevel: role === "academic_advisor" ? level : null,
        advisorSubject: role === "academic_advisor" ? subject : null,
        advisorCollegeAcronym: role === "academic_advisor" ? collegeAcronym : null,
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
        advisorLevel: level ?? null,
        advisorSubject: subject ?? null,
        advisorCollegeAcronym: collegeAcronym ?? null,
      },
    });
  } catch (error) {
    console.error("Error verifying Google login. ", error.response?.data || error.message);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ errorMessage: "Failed to authenticate with Google." });
  }
}
