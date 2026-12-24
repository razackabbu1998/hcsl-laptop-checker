# File: scripts/ps/devices.ps1
# What it is for: a snapshot of plugged-in devices, so the ports test can see something new appear when the buyer plugs in.
# Uses: scripts/ps/_common.ps1; Get-PnpDevice, WMI monitors, Get-NetAdapter.
# Used by: electron/collectors.cjs ("devices") for the ports test screen.

. "$PSScriptRoot\_common.ps1"                                     # load Safe and Out-Json

Out-Json @{                                                       # print the answer
  ids      = @(Safe { Get-PnpDevice -PresentOnly | Where-Object { $_.InstanceId -match '^(USB|USBSTOR|SCSI|HID|BTH|DISPLAY|SWD\\MMDEVAPI)' } | ForEach-Object { $_.InstanceId } })   # devices that can come from a port
  monitors = @(Safe { Get-CimInstance -Namespace root\wmi -ClassName WmiMonitorBasicDisplayParams }).Count   # screens connected (HDMI adds one)
  lanUp    = [bool](Safe { Get-NetAdapter -Physical | Where-Object { $_.MediaType -eq '802.3' -and $_.Status -eq 'Up' } })   # a network cable is plugged in and live
}                                                                 # end of the answer
