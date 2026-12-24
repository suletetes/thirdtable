Add-Type -AssemblyName System.Speech
$dir = Join-Path (Get-Location) 'demo\audio'
New-Item -ItemType Directory -Force $dir | Out-Null
$tts = New-Object System.Speech.Synthesis.SpeechSynthesizer
$tts.SelectVoice('Microsoft Zira Desktop')
$tts.Rate = 1
$segments = @(
  @{ id='title'; text='Third Table. What would this report reveal?' },
  @{ id='home'; text='Review overlapping public reports before releasing a statistic.' },
  @{ id='consent'; text='No request reaches a publisher until you allow that origin.' },
  @{ id='import'; text='Validated public facts cross one way into the private worksheet.' },
  @{ id='exact'; text='Eighteen possible Grade 7 counts before publication. This exact draft leaves one.' },
  @{ id='threshold'; text='A threshold statement restores seven values and answers the question.' },
  @{ id='witnesses'; text='Two compatible example populations fit every reviewed report.' },
  @{ id='archive'; text='Add the archive. Eighteen becomes three. Already exposed under this rule.' },
  @{ id='note'; text='A fixed method note downloads locally. No private value leaves the worksheet.' },
  @{ id='outro'; text='Third Table. Console five omega, vercel dot app. Apache two point zero.' }
)
$ffprobeCmd = Get-Command ffprobe -ErrorAction SilentlyContinue
$ffprobe = if ($ffprobeCmd) { $ffprobeCmd.Source } else { 'C:\Users\Suleiman Abdulkadir\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffprobe.exe' }
$out = @()
foreach ($s in $segments) {
  $wav = Join-Path $dir ($s.id + '.wav')
  $tts.SetOutputToWaveFile($wav)
  $tts.Speak($s.text)
  $tts.SetOutputToNull()
  $dur = & $ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 $wav
  $dur = [double]::Parse($dur, [Globalization.CultureInfo]::InvariantCulture)
  $out += @{ id=$s.id; text=$s.text; wav=$wav; duration=[math]::Round($dur,3) }
  Write-Output ("{0,-10} {1,6:N2}s  {2}" -f $s.id, $dur, $s.text)
}
$out | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 (Join-Path (Get-Location) 'demo\audio\timing.json')
