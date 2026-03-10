## Packages
date-fns | Human-readable date formatting and manipulation
recharts | Beautiful analytics charts for the student dashboard
react-circular-progressbar | Clean minimal focus timer visualization
lucide-react | Icons for the interface

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  sans: ["var(--font-sans)"],
  display: ["var(--font-display)"],
}

The app uses Replit Auth and assumes the backend has `api.profile.update` configured to handle initial profile creation (upsert) if a user logs in for the first time.
