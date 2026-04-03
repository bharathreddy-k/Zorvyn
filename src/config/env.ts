import path from "path";

export const env = {
  port: Number(process.env.PORT ?? 4000),
  jwtSecret: process.env.JWT_SECRET ?? "dev-secret-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "1d",
  dbFilePath:
    process.env.DB_FILE_PATH ?? path.resolve(process.cwd(), "data", "finance.db"),
};
