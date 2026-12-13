export default {
  locales: ["es", "en"],
  extract: {
    input: "src/**/*.{js,jsx,mjs,ts,tsx}",
    output: "src/locales/{{language}}/{{namespace}}.json",
  }
}