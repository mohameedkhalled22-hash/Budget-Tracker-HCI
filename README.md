# Budget Tracker – HCI Project

A small Angular 19 application matching the green and white Figma prototype. It has six main routes and two authentication routes. It supports reactive forms, input validation, Firebase Auth and Firestore CRUD, centralized injectable services, Angular directives and pipes, and an Angular Material authentication button. Currency: EGP.

## 1. Run locally

Install Node.js 22 LTS (or another version supported by Angular 19), and VS Code. Extract this folder. Open it in VS Code, then open a terminal in the same folder as `package.json`.

```bash
npm install
npm start
```

Open http://localhost:4200. The initial setup is **demo mode**. Enter a sample email such as `demo@example.com` and a sample password of at least six characters (not your real password). Demo mode uses sample financial data and local browser storage, not real accounts. The real Firebase setup is required for authentication/database submission.

## 2. Configure Firebase (real user accounts)

1. Go to https://console.firebase.google.com/ and create a project.
2. In Project settings > Your apps, register a Web app. Copy its Firebase config into `src/app/core/firebase.config.ts`. These web app identifiers are public configuration, not admin credentials. Never use a service account private key here.
3. In Authentication > Sign-in method, enable Email/Password.
4. Create a Cloud Firestore database (production mode). In the Rules tab paste `firestore.rules` and publish. The rules restrict each signed-in user to their own documents. Do not set public read/write access.
5. Stop the local server and restart `npm start`. Register a new account and add an income entry and an expense. Check Firestore: `users/{uid}/transactions`. A new real account begins empty.
6. Test account isolation: create a second account and confirm its entries are separate.

## 3. Build and deploy

```bash
npm run build
npx firebase-tools login
npx firebase-tools use --add
npx firebase-tools deploy --only hosting,firestore:rules
```

Select your existing Firebase project when asked. The `firebase.json` file includes SPA rewrites. Do not deploy until you have set the actual Firebase config, verified the build output, and tested real authentication and CRUD. The CLI reports the hosting URL on success.

## 4. Pages and features

- Dashboard: monthly totals, income/expense chart, budgets, savings goals, recent transactions.
- Income and Expenses: add, edit, delete, category filter, recurring marker, validation.
- Budgets: create category limits by month, edit/delete, track actual spending and remaining amounts.
- Savings Goals: create/edit/delete goals, add contributions, progress indicators.
- Reports: month selection, six-month chart, category breakdown, budget variance, current savings progress, CSV export.
- Login/Register: reactive forms and Firebase Email/Password authentication when configured.

Recurring is a marker, not an automatic recurring payment engine. Savings contributions update goal progress; they are not automatically counted as expenses. The report shows current savings progress, not a historical savings ledger.

## 5. Explain the code during your evaluation

`app.routes.ts` defines the routes and a login guard. `core/auth.service.ts` handles authentication. `core/data.service.ts` handles Firestore CRUD and the local demonstration fallback. The pages use Angular dependency injection (`inject`), `FormBuilder`, validators, `*ngFor`, `*ngIf`, property/event binding, and the currency/date/number/async pipes. `core/models.ts` contains shared interfaces, categories, and simple calculation functions. `styles.css` contains the layout and visual styling. The login/register submit button uses Angular Material.

Figma prototype: https://www.figma.com/design/D3b0AL9j4Chknkaa2qsSAk

## Verification checklist

- Run `npm install` and `npm run build` successfully.
- Test empty/invalid forms, password mismatch, and successful registration.
- Create, edit and delete income and expenses; mark an expense recurring.
- Verify dashboard sums change accordingly.
- Create a budget, spend above the limit, and check the variance report.
- Create a savings goal, add a contribution, and check progress.
- Export CSV, log out, and test protected routes.
- Test two separate Firebase accounts and deploy to Hosting.

Source was prepared offline: package installation, Angular compilation, Firebase authentication and hosting were not executed in the authoring environment. Run the verification checklist on your computer.
