$ErrorActionPreference = 'Stop'
# Report files live in docs/report; generated renders go to the ignored report_render folder at the project root.
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$source = 'C:\Users\shubham sonkar\Downloads\Preliminaries Pages.docx'
$pdf = "$projectRoot\report_render\preliminaries-reference.pdf"
$word = New-Object -ComObject Word.Application
$word.Visible = $false
try {
    $document = $word.Documents.Open($source, $false, $true)
    $document.ExportAsFixedFormat($pdf, 17)
    Write-Output ('Template pages: ' + $document.ComputeStatistics(2))
    $document.Close($false)
} finally {
    $word.Quit()
}
