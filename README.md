# Nemo · Personal finance companion

**Can I spend ₹2,000 today?** Nemo answers that question with two numbers. In the walkthrough, Ankit has ₹50,000 left from recorded income and only ₹7,000 left in his monthly budget. After the purchase, he would have ₹48,000 in cash flow and ₹5,000 of budget remaining.

Nemo is a hackathon prototype built with React Native, Expo SDK 54, Express and MongoDB. It uses INR. Use fictional data when testing.

**Watch locally** · Open `submission/Nemo-Walkthrough.mp4` for the 2:13 narrated demo. The MP4 is a local handoff file excluded from Git.

[Start in VS Code](#start-in-vs-code-on-windows) · [Deploy the app](docs/DEPLOYMENT.md) · [Test a statement](Sample-statement.pdf) · [Submission checklist](docs/SUBMISSION.md)

<img src="docs/dashboard.png" width="290" alt="Nemo mobile dashboard showing ₹50,000 available and ₹7,000 left in the monthly budget">

## Start in VS Code on Windows

1. Install [Node.js 22](https://nodejs.org/en/download) version 22.15 or newer in that release line and [VS Code](https://code.visualstudio.com/). For the local database option, install [MongoDB Community](https://www.mongodb.com/try/download/community) and make sure `mongod` is on PATH.
2. Choose **File → Open Folder** and select the **NemoAI** folder containing `package.json`. You can also run `code .` from that folder.
3. If you already have a `.env`, keep it. On a fresh checkout, open **Terminal → New Terminal** and run the following in PowerShell.

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

4. Choose a database using the table below. Save `.env`.
5. Press **Ctrl+Shift+B** and choose **Nemo: Start preview** if prompted. The equivalent terminal command is `npm.cmd run preview`. The launcher installs missing dependencies, builds the web preview if needed, starts the default local database when selected and runs the API. The first build can take several minutes.
6. Open [Nemo on port 4000](http://127.0.0.1:4000) when the terminal prints the URL. The web app starts in a resettable demo. Select **Sign in → Create a new account** for a saved workspace. On narrow phones, account actions are also in **Settings**.

| Database | What to set in `.env` |
| --- | --- |
| Dedicated local instance | `MONGODB_URI=mongodb://127.0.0.1:27028/nemo`. The Windows launcher uses `%LOCALAPPDATA%\NemoPrototype` and binds MongoDB to loopback. |
| Already running local instance | Use its actual port, for example `MONGODB_URI=mongodb://127.0.0.1:27017/nemo`. Start that instance yourself. |
| MongoDB Atlas | Use a driver connection string including the database name. Allow your current IP and create a database user with access to that database. See [Atlas setup](docs/DEPLOYMENT.md#1-prepare-mongodb-atlas). |

To stop the API, press **Ctrl+C** in the terminal that started it. The dedicated MongoDB instance stays running for reuse. The launcher leaves a running Nemo API alone. Restart the original process after changing server code or `.env`.

### Develop with live reload

Leave the preview running. Open a second terminal and run `npm.cmd run web`. Open the URL printed by Expo, normally [localhost:8081](http://localhost:8081). The Expo page updates as you edit the frontend. Port 4000 serves the most recent static build. Run `npm.cmd run build` and refresh that page to update it.

Use **Terminal → Run Task** to browse the [workspace tasks](.vscode/tasks.json). Press **F5** to debug a separate Node API on [port 4100](http://127.0.0.1:4100/health) with the configured database running. To test the UI against the debugger, set `$env:EXPO_PUBLIC_API_URL='http://127.0.0.1:4100'` in the second PowerShell terminal before starting Expo. Close that terminal when done.

### Commands

Run these from the project root. In Windows PowerShell, use `npm.cmd` if script execution blocks `npm`.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the locked dependencies on a new machine. |
| `npm run preview` | Run the web build and API together. |
| `npm run api` | Start only Express, reading `.env`. MongoDB must already be reachable. |
| `npm run web` | Start Expo web development. |
| `npm start` | Start Metro for an installed Expo development build. |
| `npm run sample` | Regenerate the fictional PDF with dates in the current month. |
| `npm run test:unit` | Test financial calculations and PDF row parsing without a database. |
| `npm test` | Run all seven tests, including the MongoDB integration test. |
| `npm run build` | Export web files to `dist/`. |
| `npm run bundle:android` | Export the Android JavaScript bundle to `exports/`. To install on a device, [build an APK](docs/DEPLOYMENT.md#3-build-the-android-apk). |

The integration test uses a throwaway account and disables remote AI. It reads the terminal environment, defaulting to local MongoDB on 27028. It does **not** load `.env`. Use a disposable database for testing.

## Try the walkthrough

1. Create an account. Type your name or use a microphone button on a supported device. Completed steps are saved.
2. At the income step, choose **Import bank statement**. Select the [sample PDF](Sample-statement.pdf), upload it and review the nine rows. Tap a row to edit it, then choose **Import reviewed transactions** once. If the file is from a previous month, run `npm run sample` first.
3. Finish setup. The sample contains ₹73,000 income and ₹22,869 expenses. Add a ₹131 lunch under **Food & dining**. Recorded expenses become ₹23,000.
4. Set the monthly budget to ₹30,000 and create an emergency fund with ₹20,000 saved toward ₹50,000. The budget has ₹7,000 remaining and the goal is 40% complete.
5. Open **Ask Nemo**, select **Can I afford ₹2,000?** and review the answer. Open **History** to resume the conversation. Use the bell to choose reminders.

## Environment variables

Only the Node server should receive database credentials and model keys. Keep secrets out of source control, screenshots, build logs and client variables.

| Variable | Default or purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB database connection string. Defaults to the local instance above. |
| `PORT`, `HOST` | Local defaults are `4000` and `127.0.0.1`. Render provides its own port. |
| `AI_KEY` | Optional server-side provider key. Leave blank to use deterministic local answers. |
| `AI_MODEL`, `AI_URL` | Default to `gpt-4o-mini` and `https://api.openai.com/v1/chat/completions`. |
| `EXPO_PUBLIC_API_URL` | Public API origin for a phone, without a trailing slash or `/api`. Leave unset for the combined web deployment. |
| `TRUST_RENDER_PROXY` | Set to `1` only in the provided single-proxy Render setup. |

In a signed-in workspace **Nemo · AI** indicates a provider response. **Nemo · Local insights** means the built-in calculator answered. The demo always uses local answers. With a configured key, the server sends the provider financial profile fields, a monthly summary, goals, limits, up to 80 transactions and the last 10 messages. Provider errors fall back to local calculations.

## Where the code lives

```text
NemoAI/
├── .vscode/             Tasks, Node debugger and Explorer settings
├── App.js               Expo entry component
├── src/
│   ├── screens/         Dashboard, onboarding, budgets, chat and settings
│   ├── components/      Shared controls, animated whale, cards and editor
│   ├── navigation/      App shell, header and menu
│   ├── hooks/           Workspace, async tasks and record editing
│   ├── services/        API client, sessions, speech and reminders
│   ├── data/            Fictional demo records
│   ├── utils/           Input validation
│   └── theme.js         Colors, typography and layout primitives
├── server/
│   ├── index.js         Connect to MongoDB and listen for requests
│   ├── app.js           Express middleware and endpoints
│   ├── database.js      MongoDB client and users collection
│   ├── routes/          Account, workspace, statement and chat endpoints
│   └── services/        PDF parser, validation and AI provider
├── shared/              Finance math and local replies used by both clients and server
├── tests/               Unit and API integration tests
├── scripts/             Preview launcher, PDF fixture and demo recording
├── docs/                Deployment and handoff guides
├── submission/          Locally generated walkthrough and subtitles
├── render.yaml          Web service configuration
└── eas.json             Internal Android APK profile
```

VS Code hides dependencies, logs, temporary recordings and generated exports in Explorer. These directories remain on disk. Change [workspace settings](.vscode/settings.json) to show them.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Port occupied | Open [the health endpoint](http://127.0.0.1:4000/health). Stop the previous process in its terminal. If you change the API port, update the Expo development URL too. |
| MongoDB connection fails | Check the database name, credentials and Atlas access list, or run `mongod --version` for the dedicated Windows instance. |
| Empty dashboard after import | Select the statement month. Profile estimates never create payments. |
| Phone cannot reach the API | Put the deployed HTTPS origin in the Expo preview environment and rebuild the APK. A phone's localhost points back to that phone. |
| Missing speech or notifications | Use a native build with device permissions. The web preview supports in-app reminders and browser-dependent speech. |

## Prototype boundaries

- Available balance is selected-month income minus logged expenses. Limits repeat monthly. Pay frequency is descriptive. Savings allocations do not move money.
- Statement extraction handles text PDFs up to 8 MB and the first 40 pages. No OCR or duplicate detection. Review every import. Numeric dates are ISO or day-first.
- Passwords and session tokens are hashed. Financial records and chat history are readable in MongoDB. Each account has one active session. Web sessions use session storage and native sessions use SecureStore.
- Use sample data for judging. Before handling real records, address dependency advisories, harden PDF processing and account controls, and review retention and provider consent. The animated whale is original artwork created for this prototype.

