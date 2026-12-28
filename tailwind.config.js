/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Values live in src/styles/globals.css, where they switch with the color scheme
      colors: {
        surface: "var(--surface)",
        "surface-raised": "var(--surface-raised)",
        ink: "var(--ink)",
        "ink-subtle": "var(--ink-subtle)",
        "ink-muted": "var(--ink-muted)",
        hairline: "var(--hairline)",
        unlinked: "var(--unlinked)",
        accent: "var(--accent)",
        success: "var(--success)",
        danger: "var(--danger)",
      },
      keyframes: {
        // Reveals a connector from the user towards the provider
        connect: {
          from: { clipPath: "inset(0 100% 0 0)" },
          to: { clipPath: "inset(0 0 0 0)" },
        },
      },
      animation: {
        connect: "connect 700ms 150ms cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
};
