# File: scripts/ps/power.ps1
# What it is for: is the charger in, is the battery charging, the charge % and the charge rate right now.
# Uses: scripts/ps/_common.ps1; WMI battery classes.
# Used by: electron/collectors.cjs ("power", "drainStart", "drainEnd") for the charger and drain tests.

. "$PSScriptRoot\_common.ps1"                                     # load Safe and Out-Json

$b  = Safe { Get-CimInstance Win32_Battery | Select-Object -First 1 }   # charge % and status
$st = Safe { Get-CimInstance -Namespace root\wmi -ClassName BatteryStatus | Select-Object -First 1 }   # charger and rate details

Out-Json @{                                                       # print the answer
  hasBattery   = [bool]$b                                         # a battery is fitted
  onAC         = $(if ($st) { [bool]$st.PowerOnline } else { $b.BatteryStatus -eq 2 })   # charger plugged in
  charging     = $(if ($st) { [bool]$st.Charging } else { $b.BatteryStatus -in 6, 7, 8, 9 })   # battery taking charge
  pct          = $b.EstimatedChargeRemaining                      # charge %
  chargeRateMw = $st.ChargeRate                                   # mW going in (0 when full or not charging)
}                                                                 # end of the answer
