/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1e40af",
          light: "#3b5fd6",
          dark: "#162d80",
        },
        accent: {
          DEFAULT: "#14b8a6",
          light: "#2dd4bf",
        },
        ink: "#0f172a",
        muted: "#475569",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica", "Arial", "sans-serif"],
      },
      boxShadow: {
        card: "0 10px 26px rgba(15,23,42,0.08)",
        glass: "0 10px 30px rgba(15,23,42,0.07)",
      },
      backgroundImage: {
        "page-gradient": "radial-gradient(900px 450px at 20% 10%, rgba(30,64,175,0.06), transparent 60%), radial-gradient(700px 380px at 80% 15%, rgba(20,184,166,0.06), transparent 55%)",
      },
    },
  },
  plugins: [],
};

