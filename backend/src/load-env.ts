// Loads backend/.env into process.env for local development, if the file
// exists. On Render the variables come from the service settings instead.
try {
  process.loadEnvFile();
} catch {
  // No .env file: rely on the real environment.
}
