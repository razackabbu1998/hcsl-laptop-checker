# File: scripts/ps/system.ps1
# What it is for: reads the laptop's maker, model, serial, BIOS, BIOS password status, processor, graphics and Windows version.
# Uses: scripts/ps/_common.ps1; Windows WMI (CIM) classes.
# Used by: electron/collectors.cjs ("system"), which feeds src/checks/system.js, bios.js, cpu.js, gpu.js and windows.js.

. "$PSScriptRoot\_common.ps1"                                     # load Safe and Out-Json

$cs   = Safe { Get-CimInstance Win32_ComputerSystem }            # maker, model and BIOS password status
$bios = Safe { Get-CimInstance Win32_BIOS }                      # serial number, BIOS version and date
$prod = Safe { Get-CimInstance Win32_ComputerSystemProduct }     # Lenovo keeps the friendly model name here
$cpu  = Safe { Get-CimInstance Win32_Processor | Select-Object -First 1 }   # the processor
$os   = Safe { Get-CimInstance Win32_OperatingSystem }           # Windows edition and version
$ver  = Safe { (Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion').DisplayVersion }   # like 23H2

$gpus = @(Safe { Get-CimInstance Win32_VideoController } | Where-Object { $_ } | ForEach-Object {   # every graphics chip
  @{ name = $_.Name; ramBytes = $_.AdapterRAM; driver = $_.DriverVersion; errorCode = $_.ConfigManagerErrorCode }   # shortcut: AdapterRAM stops at 4 GB; read the registry if bigger cards matter
})                                                                # end of the graphics list

Out-Json @{                                                       # print the answer
  maker  = $cs.Manufacturer                                       # like ASUSTeK COMPUTER INC.
  model  = $(if ($prod.Version -and $prod.Version -notmatch '^(None|To be filled|System Version)') { "$($cs.Model) $($prod.Version)" } else { $cs.Model })   # add Lenovo's friendly name when there is one
  serial = $bios.SerialNumber                                     # the serial in the BIOS
  biosVersion = $bios.SMBIOSBIOSVersion                           # BIOS version
  biosDate    = $(if ($bios.ReleaseDate) { $bios.ReleaseDate.ToString('yyyy-MM-dd') })   # BIOS date, a rough age when there is no bill
  biosAdminPassword   = $cs.AdminPasswordStatus                   # 0 off, 1 on, 2 not supported, 3 unknown
  biosPowerOnPassword = $cs.PowerOnPasswordStatus                 # same values, for the start-up password
  cpu  = @{ name = $cpu.Name.Trim(); cores = $cpu.NumberOfCores; threads = $cpu.NumberOfLogicalProcessors; maxMhz = $cpu.MaxClockSpeed }   # processor
  gpus = $gpus                                                    # graphics chips
  os   = @{ caption = $os.Caption; version = $ver; build = $os.BuildNumber; installDate = $(if ($os.InstallDate) { $os.InstallDate.ToString('yyyy-MM-dd') }); arch = $os.OSArchitecture }   # Windows
}                                                                 # end of the answer
