$ffprobeCmd = Get-Command ffprobe -ErrorAction SilentlyContinue
$ffprobe = if ($ffprobeCmd) { $ffprobeCmd.Source } else { 'C:\Users\Suleiman Abdulkadir\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffprobe.exe' }
$ffmpegCmd = Get-Command ffmpeg -ErrorAction SilentlyContinue
$ffmpeg = if ($ffmpegCmd) { $ffmpegCmd.Source } else { 'C:\Users\Suleiman Abdulkadir\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe' }
$dir = 'demo\segments'
New-Item -ItemType Directory -Force 'demo\qa-frames' | Out-Null
$t = 0.0
$order = @('title','hook','home','consent','publisher','import','exact','threshold','witnesses','archive','agent','note','outro')
$i = 0
foreach ($name in $order) {
  $i++
  $p = Join-Path $dir ("{0:D2}-{1}.mp4" -f $i, $name)
  $d = [double]::Parse((& $ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 $p), [Globalization.CultureInfo]::InvariantCulture)
  $mid = [math]::Round($t + $d / 2.0, 2)
  Write-Output ("{0,-12} start {1,6:N2}  dur {2,5:N2}  mid {3,6:N2}" -f $name, $t, $d, $mid)
  & $ffmpeg -y -v error -ss $mid -i demo\thirdtable-DEMO.mp4 -frames:v 1 "demo\qa-frames\$name.png"
  $t += $d
}
Write-Output ("TOTAL {0:N2}s" -f $t)
