# Deterministic render of the Third Table upgraded demo video.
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
$capDir = Join-Path $demo 'captions'
New-Item -ItemType Directory -Force $capDir | Out-Null

$marks = (Get-Content (Join-Path $demo 'marks.json') -Raw | ConvertFrom-Json).marks
$frames = Get-Content (Join-Path $demo 'frames.json') -Raw | ConvertFrom-Json
$timing = Get-Content (Join-Path $demo 'audio\timing.json') -Raw | ConvertFrom-Json
$video = $frames.video
$bed = Join-Path $demo 'audio\bed.wav'
$markById = @{}
foreach ($m in $marks) { $markById[$m.id] = $m }
$td = @{}
foreach ($t in $timing.segments) { $td[$t.id] = $t }
$order = @('title','hook','home','consent','publisher','import','exact','threshold','witnesses','archive','agent','note','outro')

function DurationOf($path) {
  $s = & $ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 $path
  return [double]::Parse($s, [Globalization.CultureInfo]::InvariantCulture)
}

$index = 0
foreach ($id in $order) {
  $index++
  $wav = $td[$id].wav
  $wavDur = [double]$td[$id].duration
  $isCard = ($id -eq 'title' -or $id -eq 'outro')
  $range = $frames.ranges.$id
  $useStill = $true
  $sliceDur = 0.0
  $segDur = [math]::Max([math]::Max($sliceDur, $wavDur + 0.45), 2.5)
  $segDur = [math]::Round($segDur, 3)
  $out = Join-Path $segs ("{0:D2}-{1}.mp4" -f $index, $id)

  $visualArgs = if ($useStill) {
    $img = if ($isCard) { Join-Path $demo ("card-$id.png") } else { Join-Path $demo ("scenes/$id.png") }
    @('-loop','1','-framerate','30','-t',"$segDur",'-i',$img)
  } else {
    @('-i',$video)
  }

  $vf = if ($useStill) {
    'scale=1920:1080,format=yuv420p'
  } else {
    $sf = [int]$range.startFrame
    $ef = [math]::Min([int]$range.endFrame, [int]($sf + [math]::Ceiling(($wavDur + 1.5) * 25.0)))
    "trim=start_frame=${sf}:end_frame=${ef},setpts=PTS-STARTPTS,scale=1920:1080,format=yuv420p,tpad=stop_mode=clone:stop_duration=0.2,trim=duration=${segDur}"
  }
  if (-not $isCard) {
    $m = $markById[$id]
    $headFile = "demo/captions/$id-head.txt"
    $subFile = "demo/captions/$id-sub.txt"
    [IO.File]::WriteAllText((Join-Path $capDir "$id-head.txt"), $m.head)
    [IO.File]::WriteAllText((Join-Path $capDir "$id-sub.txt"), $m.sub)
    $progress = [int][math]::Round(1920.0 * $index / $order.Count)
    $chapter = [string]$m.chapter
    $vf += ",drawbox=x=0:y=980:w=1920:h=100:color=0x172F30:t=fill"
    $vf += ",drawbox=x=0:y=980:w=$progress`:h=4:color=0x06665B:t=fill"
    $vf += ",drawbox=x=40:y=1000:w=236:h=36:color=0x06665B:t=fill"
    $vf += ",drawtext=fontfile=demo/arialbd.ttf:text='$chapter':fontsize=17:fontcolor=0xF7F7F1:x=54:y=1009"
    $vf += ",drawtext=fontfile=demo/arialbd.ttf:textfile=$headFile`:fontsize=29:fontcolor=0xF7F7F1:x=304:y=996"
    $vf += ",drawtext=fontfile=demo/arial.ttf:textfile=$subFile`:fontsize=19:fontcolor=0xCFE3DD:x=304:y=1036"
  }

  $af = "[1:a]adelay=180|180,apad=whole_dur=${segDur},atrim=duration=${segDur}[voice];[2:a]atrim=duration=${segDur},volume=0.55[bed];[voice][bed]amix=inputs=2:duration=first:normalize=0[aout]"
  $ffArgs = @('-y','-v','error') + $visualArgs + @('-i',$wav,'-i',$bed,
    '-filter_complex',"[0:v]$vf[vout];$af",
    '-map','[vout]','-map','[aout]',
    '-c:v','libx264','-preset','fast','-crf','21','-pix_fmt','yuv420p','-r','30',
    '-c:a','aac','-ar','48000','-ac','2','-t',"$segDur",$out)
  & $ffmpeg @ffArgs
  if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed on segment $id" }
  Write-Output ("segment {0,-12} {1,6:N2}s  ({2})" -f $id, $segDur, $(if ($useStill) { 'still' } else { "frames $($range.startFrame)..$($range.endFrame)" }))
}

$concat = Join-Path $segs 'concat.txt'
$lines = foreach ($f in Get-ChildItem $segs -Filter '*.mp4' | Sort-Object Name) { "file '$($f.FullName -replace '\\','/')'" }
[IO.File]::WriteAllLines($concat, $lines)
$final = Join-Path $demo 'thirdtable-DEMO.mp4'
& $ffmpeg -y -v error -f concat -safe 0 -i $concat -c copy -movflags +faststart $final
Write-Output "FINAL $final"
Write-Output ("duration {0:N2}s" -f (DurationOf $final))
