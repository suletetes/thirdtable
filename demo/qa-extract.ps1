$ffprobeCmd = Get-Command ffprobe -ErrorAction SilentlyContinue
$ffprobe = if ($ffprobeCmd) { $ffprobeCmd.Source } else { 'C:\Users\Suleiman Abdulkadir\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffprobe.exe' }
$ffmpegCmd = Get-Command ffmpeg -ErrorAction SilentlyContinue
$ffmpeg = if ($ffmpegCmd) { $ffmpegCmd.Source } else { 'C:\Users\Suleiman Abdulkadir\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe' }
$dir='demo\segments'
$t=0
foreach ($name in @('title','scene-home','scene-consent','scene-import','scene-exact','scene-threshold','scene-witnesses','scene-archive','scene-note','outro')) {
  $p=Join-Path $dir ($name+'.mp4')
  $d=[double]::Parse((& $ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 $p),[Globalization.CultureInfo]::InvariantCulture)
  $mid=[math]::Round($t+$d/2,2)
  Write-Output ("{0,-16} start {1,6:N2}  dur {2,5:N2}  mid {3,6:N2}" -f $name,$t,$d,$mid)
  & $ffmpeg -y -v error -ss $mid -i demo\thirdtable-DEMO.mp4 -frames:v 1 "demo\qa-frames\$name.png"
  $t += $d
}
Write-Output ("TOTAL {0:N2}s" -f $t)
