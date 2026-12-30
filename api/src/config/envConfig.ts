export default () => ({
  port: parseInt(process.env.PORT ?? "", 10) || 7777,
  whiteList: (process.env.WHITE_LIST || "").split(","),
  nodeEnv: process.env.NODE_ENV || "production",
  database: {
    host: process.env.POSTGRES_HOST,
    port: parseInt(process.env.POSTGRES_PORT ?? "", 10) || 5432,
    user: process.env.POSTGRES_USER,
    name: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshHash: process.env.JWT_REFRESH_HASH,
  },
  redis: {
    host: process.env.REDIS_HOST || "localhost",
    port: parseInt(process.env.REDIS_PORT ?? "", 10) || 6379,
  },
  otpSecret: process.env.OTP_SECRET,
  mail: {
    url: process.env.MAIL_URL,
    from: process.env.MAIL_FROM,
  },
});
