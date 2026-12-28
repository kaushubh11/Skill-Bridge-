# SkillBridge

Final year project: AI mock interviews and CV skill-gap matching for graduates and employers.

## Folders

- `client/` React + Vite website (built so far: home, sign up, log in)
- `server/` Node + Express API with MongoDB (next)
- `ai/` Python service for the trained models (later)

## Run the website

You need Node.js 22 or newer.

```
cd client
npm install
npm run dev
```

Then open http://localhost:5173

- `npm test` runs the tests
- `npm run build` makes the final version in `client/dist`

## Notes

- Colours, type and spacing come from the Figma frame "SkillBridge / Home v2".
- Numbers and names on the home page are sample data.
- Sign up and log in check the form only. Nothing is sent or saved until the server exists.
