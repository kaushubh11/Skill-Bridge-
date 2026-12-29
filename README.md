# SkillBridge

SkillBridge is a web app that helps fresh graduates in Nepal get ready for work, and helps employers shortlist candidates fairly.

## The problem

Graduates often apply for jobs without knowing which skills they are missing, and they get little chance to practise interviews. Employers receive many CVs and have little time to compare them properly.

SkillBridge brings both sides together. It shows graduates the gap between their CV and a job, lets them practise, and gives employers a ranked shortlist with clear reasons.

## For graduates

- Compare a CV with a job and see matched and missing skills
- Practise with AI mock interviews and get feedback on each answer
- Apply for jobs and take the evaluation interview before its deadline

## For employers

- Post jobs and set the match score a candidate needs
- See a ranked shortlist, with the reasons behind every score
- Review interview results and make the final decision

## Fairness and privacy

- Every score comes with an explanation.
- Camera checks run in the browser. Video is never stored or uploaded.
- AI supports the decision, but a person always makes it.

## Research focus

The project compares four ways of matching CVs to job descriptions: keyword matching, TF-IDF, embeddings and a fine-tuned model. The AI models are trained or fine-tuned for this project and hosted with it, without any outside AI service.

## Technology

- **Website:** React
- **Server:** Node.js and Express
- **Database:** MongoDB
- **AI service:** Python and FastAPI

## Running it

You need Node.js 24 and a MongoDB database, such as a free MongoDB Atlas cluster.

1. In `server`, copy `.env.example` to `.env` and fill it in. Run `npm install`, then `npm run dev`.
2. In `client`, run `npm install`, then `npm run dev`, and open http://localhost:5173.

Run `npm test` in either folder to run its tests.

## Status

In development. The home page, accounts, log in and role-based access are ready. Job matching and interviews are being built next.

## About

This is my final year project for BSc (Hons) Computing at Islington College, affiliated with London Metropolitan University.
