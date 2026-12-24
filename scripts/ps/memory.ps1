# File: scripts/ps/memory.ps1
# What it is for: reads memory size, the sticks fitted (size, speed, type) and the number of slots.
# Uses: scripts/ps/_common.ps1; WMI memory classes.
# Used by: electron/collectors.cjs ("memory") for src/checks/memory.js.

. "$PSScriptRoot\_common.ps1"                                     # load Safe and Out-Json

$sticks = @(Safe { Get-CimInstance Win32_PhysicalMemory } | Where-Object { $_ } | ForEach-Object {   # every memory stick
  @{ capacity = $_.Capacity; speed = $_.Speed; type = $_.SMBIOSMemoryType; maker = $_.Manufacturer; part = "$($_.PartNumber)".Trim() }   # its details
})                                                                # end of the stick list
$slots = Safe { (Get-CimInstance Win32_PhysicalMemoryArray | Measure-Object -Property MemoryDevices -Sum).Sum }   # total slots on the board

Out-Json @{                                                       # print the answer
  totalBytes = Safe { (Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory }   # memory Windows can use
  slots      = $slots                                             # slots on the board
  modules    = $sticks                                            # sticks fitted
}                                                                 # end of the answer
