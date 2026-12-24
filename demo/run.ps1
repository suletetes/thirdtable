# One-command demo pipeline.
# Run from the repository root:
#   powershell -ExecutionPolicy Bypass -File demo\run.ps1
$ErrorActionPreference = 'Stop'
node demo/record.mjs
powershell -ExecutionPolicy Bypass -File demo/narrate.ps1
powershell -ExecutionPolicy Bypass -File demo/render.ps1
powershell -ExecutionPolicy Bypass -File demo/qa-extract.ps1
$ffprobeCmd = Get-Command ffprobe -ErrorAction SilentlyContinue
$ffprobe = if ($ffprobeCmd) { $ffprobeCmd.Source } else { 'C:\Users\Suleiman Abdulkadir\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffprobe.exe' }
& $ffprobe -v error -show_entries format=duration,size:stream=codec_name,codec_type,width,height,sample_rate -of default=noprint_wrappers=1 demo/thirdtable-DEMO.mp4
