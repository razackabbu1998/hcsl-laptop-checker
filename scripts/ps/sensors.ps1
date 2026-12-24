# File: scripts/ps/sensors.ps1
# What it is for: processor temperature and fan speeds, read many times during the load tests.
#   Tries LibreHardwareMonitor first (accurate), then Windows' ACPI thermal zone (rough, often missing).
# Uses: scripts/ps/_common.ps1; resources/tools/LibreHardwareMonitorLib.dll (bundled at build time).
# Used by: electron/collectors.cjs (readSensors) during cpuLoad and stress10.

param([string]$LibDir = '')                                       # folder that holds LibreHardwareMonitorLib.dll
. "$PSScriptRoot\_common.ps1"                                     # load Safe and Out-Json

$dll = Join-Path $LibDir 'LibreHardwareMonitorLib.dll'            # the sensor library
$temps = @()                                                      # processor temperatures found
$fans  = @()                                                      # fan speeds found
$source = $null                                                   # where the numbers came from

if ($LibDir -and (Test-Path $dll)) {                              # the library is bundled
  try {                                                           # any failure falls through to ACPI (try, not Safe, so the lists below keep their values)
    Add-Type -Path $dll                                           # load it
    $pc = New-Object LibreHardwareMonitor.Hardware.Computer       # the sensor reader
    $pc.IsCpuEnabled = $true; $pc.IsMotherboardEnabled = $true    # processor and board (fans usually live on the board chip)
    $pc.Open()                                                    # start reading (needs admin and its driver)
    foreach ($hw in $pc.Hardware) {                               # every chip
      $hw.Update(); foreach ($sub in $hw.SubHardware) { $sub.Update() }   # fresh readings
      foreach ($s in @($hw.Sensors) + @($hw.SubHardware | ForEach-Object { $_.Sensors })) {   # every sensor
        if ("$($s.SensorType)" -eq 'Temperature' -and "$($hw.HardwareType)" -eq 'Cpu' -and $s.Value) { $temps += [double]$s.Value }   # a processor temperature
        if ("$($s.SensorType)" -eq 'Fan' -and $null -ne $s.Value) { $fans += [int]$s.Value }   # a fan speed (0 is a real reading: stopped)
      }                                                           # end of sensors
    }                                                             # end of chips
    $pc.Close()                                                   # stop reading
  } catch { }                                                     # the library or its driver failed; use ACPI
  if ($temps.Count) { $source = 'lhm' }                           # the library worked
}                                                                 # end of the library attempt

if (-not $temps.Count) {                                          # fall back to ACPI
  $temps = @(Safe { Get-CimInstance -Namespace root\wmi -ClassName MSAcpi_ThermalZoneTemperature } | Where-Object { $_ } | ForEach-Object { [math]::Round($_.CurrentTemperature / 10 - 273.15, 1) })   # tenths of kelvin to °C
  if ($temps.Count) { $source = 'acpi' }                          # ACPI worked
}                                                                 # end of the fallback

Out-Json @{                                                       # print the answer
  source = $source                                                # lhm, acpi or null
  cpuMax = $(if ($temps.Count) { ($temps | Measure-Object -Maximum).Maximum })   # hottest reading
  temps  = $temps                                                 # all readings
  fans   = $fans                                                  # fan speeds
}                                                                 # end of the answer
