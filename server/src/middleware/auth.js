let jwks;

// Checks the token sent by the frontend and saves the user on req.user
async function verifyToken(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Login required" });
  }

  const token = header.split(" ")[1];

  try {
    // jose is an ES module, so we load it with import() inside this CommonJS file
    const { createRemoteJWKSet, jwtVerify } = await import("jose");

    // The public keys come from Better Auth on the Next.js app
    if (!jwks) {
      jwks = createRemoteJWKSet(
        new URL(`${process.env.CLIENT_URL}/api/auth/jwks`)
      );
    }

    const { payload } = await jwtVerify(token, jwks, {
      issuer: process.env.CLIENT_URL,
    });

    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

// Use after verifyToken: requireRole("admin") or requireRole("admin", "operator")
function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied" });
    }
    next();
  };
}

module.exports = { verifyToken, requireRole };