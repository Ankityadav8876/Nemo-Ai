export async function startDictation(done, setError) {
  try {
    const speech =
      require("expo-speech-recognition").ExpoSpeechRecognitionModule;
    if (!(await speech.requestPermissionsAsync()).granted) throw Error();
    const subs = [
      speech.addListener("result", (e) => done(e.results[0].transcript)),
      speech.addListener("error", setError),
      speech.addListener("end", () => {
        subs.forEach((x) => x.remove());
        done(null);
      }),
    ];
    speech.start({ lang: "en-IN", continuous: false });
  } catch {
    setError();
  }
}
