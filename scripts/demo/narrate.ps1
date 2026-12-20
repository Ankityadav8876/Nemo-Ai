$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Path .local/video -Force | Out-Null
Add-Type -AssemblyName System.Speech
$scenes = Get-Content -Raw -Encoding UTF8 scripts/demo/scenes.json | ConvertFrom-Json
$voice = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voice.SelectVoice('Microsoft Zira Desktop')
try {
    for ($i=0; $i -lt $scenes.Count; $i++) {
        $voice.SetOutputToWaveFile((Join-Path $PWD ".local/video/$i.wav"))
        $voice.Speak($scenes[$i][3])
        $voice.SetOutputToNull()
    }
} finally { $voice.Dispose() }
