# File: scripts/ps/battery.ps1
# What it is for: reads the battery's original and current capacity and charge cycles from the Windows battery report.
# Uses: scripts/ps/_common.ps1; powercfg /batteryreport. The report file goes in the app's temp folder (deleted on close).
# Used by: electron/collectors.cjs ("battery") for src/checks/battery.js.

param([string]$TempDir = $env:TEMP)                              # where to write the report file
. "$PSScriptRoot\_common.ps1"                                     # load Safe and Out-Json

$file = Join-Path $TempDir 'battery-report.xml'                  # the report file name
$null = Safe { powercfg /batteryreport /xml /output "$file" 2>&1 }   # ask Windows for the battery report as XML
$xml  = Safe { [xml](Get-Content -Raw -LiteralPath $file) }     # read it
$b    = Safe { @($xml.BatteryReport.Batteries.Battery)[0] }      # the first battery
$wmi  = Safe { Get-CimInstance Win32_Battery | Select-Object -First 1 }   # Windows' simple battery info, to know one is there

Out-Json @{                                                       # print the answer
  present    = [bool]($b -or $wmi)                                # is there a battery at all
  designMwh  = $(if ($b) { [int64]$b.DesignCapacity })            # capacity when new, in mWh
  fullMwh    = $(if ($b) { [int64]$b.FullChargeCapacity })        # capacity now, in mWh
  cycles     = $(if ($b -and $b.CycleCount) { [int]$b.CycleCount })   # charge cycles, when the battery reports them
  chemistry  = $(if ($b) { $b.Chemistry })                        # like LION
  wmiStatus  = $wmi.Status                                        # OK, Degraded and so on
}                                                                 # end of the answer
