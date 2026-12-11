$ErrorActionPreference = 'Stop'
# Report files live in docs/report; generated renders go to the ignored report_render folder at the project root.
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$source = 'C:\Users\shubham sonkar\Downloads\Mini Project Report Guidelines.doc'
$output = "$projectRoot\report_render\guidelines.txt"
$pdf = "$projectRoot\report_render\guidelines.pdf"
$word = New-Object -ComObject Word.Application
$word.Visible = $false
try {
    $document = $word.Documents.Open($source, $false, $true)
    [System.IO.File]::WriteAllText($output, $document.Content.Text)
    $document.ExportAsFixedFormat($pdf, 17)
    Write-Output ('Guidelines pages: ' + $document.ComputeStatistics(2))
    $document.Close($false)
} finally {
    $word.Quit()
}
