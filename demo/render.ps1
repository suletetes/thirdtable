# Deterministic render of the Third Table demo video.
# Run: powershell -ExecutionPolicy Bypass -File demo\render.ps1
$ErrorActionPreference = 'Stop'
$ffmpegCmd = Get-Command ffmpeg -ErrorAction SilentlyContinue
$ffmpeg = if ($ffmpegCmd) { $ffmpegCmd.Source } else { 'C:\Users\Suleiman Abdulkadir\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe' }
$ffprobeCmd = Get-Command ffprobe -ErrorAction SilentlyContinue
$ffprobe = if ($ffprobeCmd) { $ffprobeCmd.Source } else { 'C:\Users\Suleiman Abdulkadir\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffprobe.exe' }
$demo = Join-Path (Get-Location) 'demo'
$segs = Join-Path $demo 'segments'
if (Test-Path $segs) { Remove-Item -Recurse -Force $segs }
New-Item -ItemType Directory -Force $segs | Out-Null
$marks = Get-Content (Join-Path $demo 'marks.json') -Raw | ConvertFrom-Json
$timing = Get-Content (Join-Path $demo 'audio\timing.json') -Raw | ConvertFrom-Json
$td = @{}; foreach ($t in $timing) { $td[$t.id] = $t }
$video = Get-Content (Join-Path $demo 'video-path.txt') -Raw
$video = $video.Trim()
$capDir = Join-Path $demo 'captions'
New-Item -ItemType Directory -Force $capDir | Out-Null
foreach ($c in $marks.captions) {
  [IO.File]::WriteAllText((Join-Path $capDir ($c.id + '.txt')), $c.text)
}

function DurationOf($path) {
  $s = & $ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 $path
  return [double]::Parse($s, [Globalization.CultureInfo]::InvariantCulture)
}
$footageDuration = DurationOf $video
$mLines = @($marks.marks)
$wavById = @{}
foreach ($t in $timing) { $wavById[$t.id] = $t }

function MakeSegment($id, $source, $isImage, $startSec, $endSec, $captionId, $audioId) {
  $wav = $wavById[$audioId].wav
  $wavDur = [double]$wavById[$audioId].duration
  $sliceDur = if ($isImage) { 0 } else { $endSec - $startSec }
  $segDur = [math]::Max($sliceDur, $wavDur + 0.55)
  $out = Join-Path $segs ($id + '.mp4')
  $pad = if ($isImage) {
    @('-loop','1','-framerate','30','-t',"$segDur",'-i',$source)
  } else {
    @('-i',$source,'-ss',"$startSec",'-t',"$sliceDur")
  }
  $vf = if ($isImage) {
    "scale=1920:1080,format=yuv420p"
  } else {
    "scale=1920:1080,format=yuv420p,tpad=stop_mode=clone:stop_duration=0.1,trim=duration=$segDur"
  }
  if ($captionId) {
    $capFile = "demo/captions/$captionId.txt"
    $vf += ",drawbox=x=0:y=980:w=1920:h=100:color=0x172F30@0.94:t=fill,drawtext=fontfile=demo/arialbd.ttf:textfile=${capFile}:fontsize=28:fontcolor=0xF7F7F1:x=(w-text_w)/2:y=1010"
  }
  $delayMs = 150
  $af = "[1:a]adelay=${delayMs}|${delayMs},apad=whole_dur=$segDur,atrim=duration=$segDur[aout]"
  $ffArgs = @('-y','-v','error') + $pad + @('-i',$wav,'-filter_complex',"[0:v]$vf[vout];$af",'-map','[vout]','-map','[aout]',
    '-c:v','libx264','-preset','fast','-crf','21','-pix_fmt','yuv420p','-r','30','-c:a','aac','-ar','48000','-ac','2','-t',"$segDur", $out)
  & $ffmpeg @ffArgs
  if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed on segment $id" }
  Write-Output ("segment {0,-10} {1,6:N2}s (audio {2:N2}s)" -f $id, $segDur, $wavDur)
  return $segDur
}

$list = @()
$list += MakeSegment 'title' (Join-Path $demo 'card-title.png') $true 0 0 $null 'title'
for ($i = 0; $i -lt $mLines.Count; $i++) {
  $m = $mLines[$i]
  $scenePng = Join-Path $demo ("scenes/$($m.id).png")
  if (-not (Test-Path $scenePng)) { throw "missing scene frame $scenePng" }
  $list += MakeSegment ('scene-' + $m.id) $scenePng $true 0 0 $m.captionId $m.id
}
$list += MakeSegment 'outro' (Join-Path $demo 'card-outro.png') $true 0 0 $null 'outro'

$concat = Join-Path $segs 'concat.txt'
$order = @('title') + @($mLines | ForEach-Object { 'scene-' + $_.id }) + @('outro')
$lines = foreach ($name in $order) {
  $p = Join-Path $segs ($name + '.mp4')
  if (-not (Test-Path $p)) { throw "missing segment $p" }
  "file '$($p -replace '\\','/')'"
}
[IO.File]::WriteAllLines($concat, $lines)
$final = Join-Path $demo 'thirdtable-DEMO.mp4'
& $ffmpeg -y -v error -f concat -safe 0 -i $concat -c copy -movflags +faststart $final
Write-Output "FINAL $final"
Write-Output ("duration {0:N2}s" -f (DurationOf $final))
