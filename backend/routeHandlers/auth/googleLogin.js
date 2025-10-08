import { env } from "../../env.js";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import axios from "axios";
import StatusCodes from "http-status-codes";

export async function googleLogin(req, res) {
  const { authCode } = req.body;

  try {
    // Exchange authorization code for tokens
    const tokenRes = await axios.post("https://oauth2.googleapis.com/token", {
      authCode,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: "postmessage",
      grant_type: "authorization_code",
    });

    const { id_token } = tokenRes.data;

    // Use OAuth2Client to verify integrity/authenticity of ID token
    const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);
    const ticket = await client.verifyIdToken({
      idToken: id_token,
      audience: env.GOOGLE_CLIENT_ID,
    });
    const { sub, email, name, picture } = ticket.getPayload();

    console.log("Payload:", payload);

    // Create JWT that represents the user's authenticated session
    const sessionToken = jwt.sign(
      {
        sub,
        email,
        name,
      },
      env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Send JWT in cookie
    res.cookie("sessionToken", sessionToken, {
      httpOnly: true,
      secure: env.NODE_ENV === "development" ? false : true,
      sameSite: "Strict",
      maxAge: 3600000, // 1 hour
    });

    res.sendStatus(StatusCodes.NO_CONTENT);
  } catch (error) {
    console.error("Error verifying Google login. ", error.response?.data || error.message);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ errorMessage: "Failed to authenticate with Google." });
  }
}
