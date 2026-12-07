<#
.SYNOPSIS
  Maxi Cart 2 — Zero-Dependency Windows PowerShell 5.1+ WebSocket Signaling Relay
.DESCRIPTION
  Runs directly on stock Windows with zero installs (uses built-in .NET TcpListener + RFC 6455 WebSockets).
  Usage:
    powershell -NoProfile -ExecutionPolicy Bypass -File server\signal-server.ps1 -Port 8787
  Then open MaxiCart2 with:
    ?signal=ws://<YOUR_LAN_IP>:8787
#>
param(
  [int]$Port = 8787
)

$ErrorActionPreference = 'Stop'
$WsGuid = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11'

function Send-WsText {
  param($Stream, [string]$Text)
  if ($null -eq $Stream) { return }
  try {
    $payload = [System.Text.Encoding]::UTF8.GetBytes($Text)
    $len = $payload.Length
    if ($len -lt 126) {
      $hdr = [byte[]]@(0x81, [byte]$len)
    } elseif ($len -lt 65536) {
      $hdr = [byte[]]@(0x81, 126, [byte](($len -shr 8) -band 0xFF), [byte]($len -band 0xFF))
    } else {
      $hdr = New-Object byte[] 10
      $hdr[0] = 0x81; $hdr[1] = 127
      $hdr[6] = [byte](($len -shr 24) -band 0xFF)
      $hdr[7] = [byte](($len -shr 16) -band 0xFF)
      $hdr[8] = [byte](($len -shr 8) -band 0xFF)
      $hdr[9] = [byte]($len -band 0xFF)
    }
    $Stream.Write($hdr, 0, $hdr.Length)
    $Stream.Write($payload, 0, $payload.Length)
    $Stream.Flush()
  } catch {}
}

function Send-WsJson {
  param($Stream, $Obj)
  $json = $Obj | ConvertTo-Json -Compress -Depth 8
  Send-WsText -Stream $Stream -Text $json
}

function Try-ParseWsFrame {
  param([System.Collections.Generic.List[byte]]$Buf)
  if ($Buf.Count -lt 2) { return $null }
  $b0 = $Buf[0]; $b1 = $Buf[1]
  $op = $b0 -band 0x0F
  $masked = (($b1 -band 0x80) -ne 0)
  [long]$len = $b1 -band 0x7F
  $off = 2
  if ($len -eq 126) {
    if ($Buf.Count -lt 4) { return $null }
    $len = ([int]$Buf[2] -shl 8) -bor [int]$Buf[3]
    $off = 4
  } elseif ($len -eq 127) {
    if ($Buf.Count -lt 10) { return $null }
    $len = ([long]$Buf[6] -shl 24) -bor ([long]$Buf[7] -shl 16) -bor ([long]$Buf[8] -shl 8) -bor [long]$Buf[9]
    $off = 10
  }
  $maskLen = if ($masked) { 4 } else { 0 }
  $need = $off + $maskLen + [int]$len
  if ($Buf.Count -lt $need) { return $null }

  $data = New-Object byte[] ([int]$len)
  if ($masked) {
    $m0 = $Buf[$off]; $m1 = $Buf[$off + 1]; $m2 = $Buf[$off + 2]; $m3 = $Buf[$off + 3]
    $dStart = $off + 4
    for ($i = 0; $i -lt $len; $i++) {
      $mk = switch ($i -band 3) { 0 { $m0 } 1 { $m1 } 2 { $m2 } default { $m3 } }
      $data[$i] = $Buf[$dStart + $i] -bxor $mk
    }
  } else {
    for ($i = 0; $i -lt $len; $i++) { $data[$i] = $Buf[$off + $i] }
  }
  $Buf.RemoveRange(0, $need)
  return @{ Op = $op; Data = $data }
}

$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Any, $Port)
$listener.Start()
Write-Host "Maxi Cart 2 PowerShell Signal Relay listening on ws://0.0.0.0:$Port"
Write-Host "Open MaxiCart2 with: ?signal=ws://<YOUR_LAN_IP>:$Port"
Write-Host "Press Ctrl+C to stop."

$sha1 = [System.Security.Cryptography.SHA1]::Create()
$clients = @{}         # id -> client object
$pending = New-Object System.Collections.ArrayList
$readTmp = New-Object byte[] 16384

try {
  while ($true) {
    # 1. Accept any incoming TCP connections (non-blocking)
    while ($listener.Pending()) {
      $tcp = $listener.AcceptTcpClient()
      $tcp.NoDelay = $true
      $stream = $tcp.GetStream()
      [void]$pending.Add(@{
        Tcp = $tcp
        Stream = $stream
        HandshakeDone = $false
        Id = $null
        Buf = (New-Object 'System.Collections.Generic.List[byte]')
      })
    }

    # 2. Poll all active connections (handshake + WebSocket frames)
    $didWork = $false
    for ($idx = $pending.Count - 1; $idx -ge 0; $idx--) {
      $c = $pending[$idx]
      $drop = $false
      try {
        if (-not $c.Tcp.Connected) { $drop = $true }
        elseif ($c.Stream.DataAvailable) {
          $didWork = $true
          $nRead = $c.Stream.Read($readTmp, 0, $readTmp.Length)
          if ($nRead -le 0) {
            $drop = $true
          } else {
            for ($r = 0; $r -lt $nRead; $r++) { [void]$c.Buf.Add($readTmp[$r]) }

            if (-not $c.HandshakeDone) {
              $reqText = [System.Text.Encoding]::ASCII.GetString($c.Buf.ToArray())
              $hdrEnd = $reqText.IndexOf("`r`n`r`n")
              if ($hdrEnd -ge 0) {
                $hdrBlock = $reqText.Substring(0, $hdrEnd)
                $c.Buf.RemoveRange(0, $hdrEnd + 4)
                $lines = $hdrBlock -split "`r`n"
                $reqParts = $lines[0] -split ' '
                $path = if ($reqParts.Length -ge 2) { $reqParts[1] } else { '/' }
                $wsKey = $null
                foreach ($ln in $lines[1..($lines.Length - 1)]) {
                  if ($ln -match '^(?i)sec-websocket-key:\s*(.+)$') { $wsKey = $matches[1].Trim() }
                }

                if (-not $wsKey) {
                  $body = "Maxi Cart 2 PowerShell Signal Relay OK ($($clients.Count) peers)`n"
                  $resp = "HTTP/1.1 200 OK`r`nContent-Type: text/plain`r`nAccess-Control-Allow-Origin: *`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n$body"
                  $rb = [System.Text.Encoding]::ASCII.GetBytes($resp)
                  $c.Stream.Write($rb, 0, $rb.Length)
                  $c.Stream.Flush()
                  $drop = $true
                } else {
                  $hash = $sha1.ComputeHash([System.Text.Encoding]::ASCII.GetBytes($wsKey + $WsGuid))
                  $accept = [Convert]::ToBase64String($hash)
                  $resp = "HTTP/1.1 101 Switching Protocols`r`nUpgrade: websocket`r`nConnection: Upgrade`r`nSec-WebSocket-Accept: $accept`r`n`r`n"
                  $rb = [System.Text.Encoding]::ASCII.GetBytes($resp)
                  $c.Stream.Write($rb, 0, $rb.Length)
                  $c.Stream.Flush()

                  $peerId = 'p_' + ([Guid]::NewGuid().ToString('N').Substring(0, 8))
                  if ($path -match '[?&]id=([^&]+)') {
                    $peerId = [Uri]::UnescapeDataString($matches[1])
                  }
                  if ($clients.ContainsKey($peerId)) {
                    Send-WsJson -Stream $c.Stream -Obj @{ type = 'ID-TAKEN' }
                    $drop = $true
                  } else {
                    $c.Id = $peerId
                    $c.HandshakeDone = $true
                    $clients[$peerId] = $c
                    Write-Host "[+] Peer connected: $peerId ($($clients.Count) online)"
                    Send-WsJson -Stream $c.Stream -Obj @{ type = 'OPEN' }
                  }
                }
              }
            }

            if ($c.HandshakeDone -and -not $drop) {
              while ($true) {
                $frame = Try-ParseWsFrame -Buf $c.Buf
                if ($null -eq $frame) { break }
                if ($frame.Op -eq 8) { $drop = $true; break }
                if ($frame.Op -eq 9) {
                  $pong = [byte[]]@(0x8A, 0x00)
                  $c.Stream.Write($pong, 0, 2)
                  $c.Stream.Flush()
                  continue
                }
                if ($frame.Op -eq 1) {
                  $txt = [System.Text.Encoding]::UTF8.GetString($frame.Data)
                  try {
                    $msg = $txt | ConvertFrom-Json
                    if ($null -ne $msg.dst -and $msg.dst -ne '') {
                      $dstKey = [string]$msg.dst
                      if ($clients.ContainsKey($dstKey)) {
                        $msg | Add-Member -NotePropertyName src -NotePropertyValue $c.Id -Force
                        Send-WsJson -Stream $clients[$dstKey].Stream -Obj $msg
                      } else {
                        Send-WsJson -Stream $c.Stream -Obj @{ type = 'LEAVE'; src = $dstKey }
                      }
                    }
                  } catch {}
                }
              }
            }
          }
        }
      } catch {
        $drop = $true
      }

      if ($drop) {
        if ($c.Id -and $clients.ContainsKey($c.Id) -and $clients[$c.Id] -eq $c) {
          $clients.Remove($c.Id)
          Write-Host "[-] Peer disconnected: $($c.Id) ($($clients.Count) online)"
        }
        try { $c.Stream.Close() } catch {}
        try { $c.Tcp.Close() } catch {}
        $pending.RemoveAt($idx)
      }
    }

    if (-not $didWork) { Start-Sleep -Milliseconds 12 }
  }
} finally {
  $listener.Stop()
  foreach ($c in $pending) {
    try { $c.Stream.Close() } catch {}
    try { $c.Tcp.Close() } catch {}
  }
}
