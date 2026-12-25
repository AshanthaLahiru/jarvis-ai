process.env.DATABASE_URL ??= process.env.TEST_DATABASE_URL ?? "postgres://jarvis:jarvis@127.0.0.1:5432/jarvis_test";
process.env.PORT ??= "4001";
