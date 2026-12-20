# Deploy Nemo for judging

This guide uses a single [Render web service](https://render.com/docs/web-services) to serve the Expo web build and the Node API. MongoDB Atlas stores the data. The Android APK calls the same hosted API. Hosting is optional for the Windows preview.

The repository includes [render.yaml](../render.yaml), [eas.json](../eas.json) and [.easignore](../.easignore). These files configure builds. You still need accounts, a connected repository and an HTTPS service URL. Check provider quotas and charges before starting.

## 1. Prepare MongoDB Atlas

1. In [Atlas](https://cloud.mongodb.com/), choose an existing cluster or create one for the demo. Use fictional records and a separate database such as `nemo_demo`.
2. Create a database user with read and write access limited to that database. Use **Connect → Drivers → Node.js** to copy the connection string. Insert the database name before the query string. Encode special characters in the username and password.
3. Store the connection string as the server secret `MONGODB_URI`. A typical format is `mongodb+srv://USER:PASSWORD@CLUSTER/nemo_demo?retryWrites=true&w=majority`. Never commit your real connection string.
4. For local access add your own IP to the [Atlas project IP access list](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/). For deployment, add the Render outbound ranges in the next section. Avoid opening the cluster to the entire internet.

## 2. Deploy the API and web preview

### Prepare the repository

Open **Source Control** in VS Code. If needed, select **Initialize Repository**. Review the changes before publishing to a private GitHub repository. Include the source, lockfile, Expo configuration, `render.yaml` and `.env.example`. Exclude `.env`, credentials, PDFs with financial information, native signing keys, local logs and recordings. The walkthrough is delivered separately.

### Create the service

1. In the [Render dashboard](https://dashboard.render.com/), create a **Blueprint** and connect the private repository. Select the branch containing `render.yaml`. Review the proposed web service and plan. If the name is taken, choose a unique name. See the [Blueprint specification](https://render.com/docs/blueprint-spec).
2. Supply `MONGODB_URI` when Render prompts for the secret. For a first deployment leave `AI_KEY` unset. Local chat calculations work without a paid provider.
3. Once the service exists, open **Connect → Outbound** in Render. Add the listed [outbound IP ranges](https://render.com/docs/outbound-ip-addresses) to Atlas. The initial deployment can fail if Atlas blocks startup. Redeploy after saving the access list.
4. Wait for **Nemo API ready**. Copy your actual HTTPS origin, for example `https://your-nemo-service.onrender.com`. Leave `EXPO_PUBLIC_API_URL` unset on Render so web requests use that same origin.
5. Open `/health` on the service. Expect `{"service":"nemo","status":"ok"}`. Open the root URL, create a test account, add an expense, refresh and confirm the expense is still there. The health endpoint checks HTTP availability. Saving a record also verifies database writes.

If you use **New → Web Service** instead of a Blueprint, enter these settings manually.

| Setting | Value |
| --- | --- |
| Runtime and root | Node, repository root |
| Build command | `npm ci --omit=dev && npm run build` |
| Start command | `node server/index.js` |
| Health check path | `/health` |
| `NODE_VERSION` | `22.15.0` |
| `HOST` | `0.0.0.0` |
| `PORT` | Use Render’s supplied value |
| `TRUST_RENDER_PROXY` | `1` for this single-proxy setup |
| `MONGODB_URI` | Atlas connection string, stored as a service secret |

**Optional AI.** Add a restricted provider key as `AI_KEY` in the Render environment and restart the service. Verify the provider endpoint and model before enabling it. Signed-in chat sends financial context and recent messages to that provider. Test with fictional data and check for **Nemo · AI**. A public sign-up form can generate provider charges. Set usage controls and keep the key off the client.

## 3. Build the Android APK

Use the [Expo internal APK build guide](https://docs.expo.dev/build-reference/apk/). Cloud builds upload application source to Expo. Check the Android package name in `app.json` before the first build and retain the signing credentials for future updates.

1. From the repository root, sign in to your Expo account and link the app to the correct project.

```powershell
npx.cmd eas-cli@latest login
npx.cmd eas-cli@latest init
```

2. Open your Expo project’s **Environment variables**. In the [preview environment](https://docs.expo.dev/eas/environment-variables/manage/), create a **plain text** variable named `EXPO_PUBLIC_API_URL`. Paste your Render HTTPS origin without a trailing slash or `/api`. The app appends its endpoint paths. Do not add `MONGODB_URI` or `AI_KEY` to Expo.
3. Start the preview build. The included profile selects internal distribution, the preview environment and APK output.

```powershell
npx.cmd eas-cli@latest build --platform android --profile preview
```

4. Follow Expo’s signing prompts. Download the completed APK from the build page. Save it as `submission/Nemo.apk` locally. Changing the API origin requires another build.
5. Install on an Android device. Test account creation, a PDF import, microphone permission, native reminders and persistence after relaunch. Use an actual device to confirm notification taps open the intended screen. The web demo cannot establish those native behaviors.

### Before sharing the link

- Keep the deployment available during judging. Test it after an idle period, especially if using a free service.
- Use sample financial information only. Review dependency advisories, request limits and provider access before opening registration widely.
- Run `npm.cmd run bundle:android` to catch JavaScript bundling errors locally. A successful bundle is separate from an installable APK.
- If the app shows a network error, verify the HTTPS origin from the phone and make sure the correct preview environment was used. A phone cannot reach your desktop via its own `localhost`.

