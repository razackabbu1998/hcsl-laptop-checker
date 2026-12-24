# File: scripts/ps/disk.ps1
# What it is for: reads the system disk's type, health, Windows reliability counters, free space and read speed.
#   smartctl gives the deeper SMART numbers; this script is the fallback and adds what smartctl can't.
# Uses: scripts/ps/_common.ps1; Get-PhysicalDisk, Get-StorageReliabilityCounter, winsat.
# Used by: electron/collectors.cjs ("disk") for src/checks/disk.js and src/checks/updates.js.

. "$PSScriptRoot\_common.ps1"                                     # load Safe and Out-Json

$num  = Safe { (Get-Partition -DriveLetter C | Get-Disk).Number }   # which disk holds Windows
$pd   = Safe { Get-PhysicalDisk | Where-Object { $_.DeviceId -eq "$num" } | Select-Object -First 1 }   # that disk
$rc   = Safe { $pd | Get-StorageReliabilityCounter }             # Windows' own wear and hours counters
$vol  = Safe { Get-Volume -DriveLetter C }                       # free space on C:
$sat  = Safe { winsat disk -seq -read -drive c 2>&1 | Out-String }   # a short read speed test (about 20 seconds)
$read = $(if ($sat -match 'Sequential.*Read\s+([\d\.]+)\s+MB/s') { [double]$Matches[1] })   # pick the MB/s figure out of winsat's text

Out-Json @{                                                       # print the answer
  model      = $pd.FriendlyName                                   # disk model
  mediaType  = "$($pd.MediaType)"                                 # SSD, HDD or Unspecified
  busType    = "$($pd.BusType)"                                   # NVMe, SATA and so on
  sizeBytes  = $pd.Size                                           # disk size
  health     = "$($pd.HealthStatus)"                              # Healthy, Warning or Unhealthy
  reliability = @{ wear = $rc.Wear; powerOnHours = $rc.PowerOnHours; readErrorsUncorrected = $rc.ReadErrorsUncorrected; temperature = $rc.Temperature }   # Windows counters
  readMBs    = $read                                              # read speed
  freeBytes  = $vol.SizeRemaining                                 # free space on C:
  totalBytes = $vol.Size                                          # size of C:
}                                                                 # end of the answer
