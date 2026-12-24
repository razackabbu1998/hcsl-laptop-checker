# File: scripts/ps/_common.ps1
# What it is for: two small helpers every script loads first, so all scripts behave the same way.
# Uses: nothing.
# Used by: every other script in scripts/ps/ (they start with: . "$PSScriptRoot\_common.ps1").

$ErrorActionPreference = 'Stop'                                   # turn every error into one we can catch, so Safe can handle it
[Console]::OutputEncoding = [Text.Encoding]::UTF8                 # print UTF-8 so Node reads names with special letters correctly

function Safe([scriptblock]$Block) {                              # runs one reading and returns $null if it fails
  try { & $Block } catch { $null }                                # one broken reading never stops the whole script
}                                                                 # end of Safe

function Out-Json($Object) {                                      # prints the script's answer as one line of JSON for electron/runner.cjs
  $Object | ConvertTo-Json -Depth 6 -Compress                     # deep enough for our nested results, one line
}                                                                 # end of Out-Json
