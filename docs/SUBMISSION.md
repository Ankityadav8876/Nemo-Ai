# Nemo hackathon handoff

## Files to submit

- **Demo video** — `submission/Nemo-Walkthrough.mp4`, 2 minutes 13 seconds, H.264 video, AAC narration and selectable English subtitles. A separate `submission/Nemo-Walkthrough.srt` is provided for players that accept caption files.
- **Installable app** — follow [the APK guide](DEPLOYMENT.md#3-build-the-android-apk) and test the downloaded APK. The video is a phone-width Expo web recording. It does not replace the assignment’s installable app requirement.
- **Optional test data** — [Sample-statement.pdf](../Sample-statement.pdf). Generate a fresh copy when testing in a different month.

The video follows a fictional account through the actual signup, PDF review, budgeting and chat screens. It uses a temporary local database, the calculation-based chat fallback and synthetic English narration. It does not demonstrate a remote model response or native device permissions.

## Chapter markers

| Time | What the viewer sees |
| --- | --- |
| 00:00 | Can I afford a ₹2,000 purchase? |
| 00:10 | Creating a personal workspace |
| 00:19 | Monthly income and pay frequency |
| 00:29 | Uploading and reviewing a nine-row PDF |
| 00:42 | Completing the profile and choosing a goal |
| 00:52 | Cash flow and largest spending category |
| 01:05 | Adding a ₹131 lunch |
| 01:14 | Setting the ₹30,000 budget |
| 01:24 | Tracking a ₹50,000 emergency fund |
| 01:34 | Comparing the purchase with both limits |
| 01:45 | Asking a follow-up and reopening chat history |
| 01:54 | Selecting reminders |
| 02:04 | Refreshing to confirm saved records |

## Recreate the recording on Windows

Use Chrome, Windows PowerShell with the Microsoft Zira Desktop voice, Node 22, the locked development dependencies and a local MongoDB on port 27028. These commands use the project root. Keep the nine-row fixture unchanged when following this script. Recording a new take replaces the local video and caption files.

```powershell
npm.cmd run sample
$env:EXPO_NO_DOTENV='1'
Remove-Item Env:EXPO_PUBLIC_API_URL -ErrorAction SilentlyContinue
npm.cmd run build
node scripts/demo/record.cjs --check
node scripts/demo/record.cjs
.\scripts\demo\narrate.ps1
node scripts/demo/compose.cjs
```

The test uses a fresh headless Chrome session, a dedicated `nemo_walkthrough` database, a random test account and no AI key. It removes its own account after the run. The final video uses the captured UI frames with edited timing, titles, narration and captions. Review the output before sending. Do not send credentials, a project archive, raw captures or private bank statements.

