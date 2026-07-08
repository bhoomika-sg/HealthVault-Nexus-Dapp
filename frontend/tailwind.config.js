export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0b1020",
        mist: "#f4f7fb",
        glow: "#4ecdc4",
        coral: "#ff6b6b",
        aurora: "#5b8cff",
        pulse: "#8be9fd"
      },
      boxShadow: {
        panel: "0 20px 60px rgba(11, 16, 32, 0.18)"
      },
      backgroundImage: {
        mesh: "radial-gradient(circle at top left, rgba(78, 205, 196, 0.28), transparent 32%), radial-gradient(circle at 80% 20%, rgba(91, 140, 255, 0.25), transparent 28%), linear-gradient(135deg, rgba(255,255,255,0.9), rgba(244,247,251,0.78))",
        "mesh-dark": "radial-gradient(circle at top left, rgba(78, 205, 196, 0.20), transparent 24%), radial-gradient(circle at 80% 20%, rgba(91, 140, 255, 0.22), transparent 22%), linear-gradient(135deg, rgba(7,10,20,0.98), rgba(15,23,42,0.92))"
      }
    }
  },
  plugins: []
};

