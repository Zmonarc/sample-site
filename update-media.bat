@echo off
cd /d "%~dp0"
for %%d in (dancing singing shopping family-games reading watching gaming traveling makeup vegetables plots unwind-traveling unwind-gaming unwind-museums broadway kpop opm family friends churchmates fav-kpop-group fav-movie fav-series fav-color fav-actor fav-singer fav-book skills-soft skills-hard photos) do if not exist "media\%%d" mkdir "media\%%d"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$o=[ordered]@{}; Get-ChildItem 'media' -Directory | ForEach-Object { $f=@(Get-ChildItem $_.FullName -File | Where-Object { $_.Extension -match '^\.(jpe?g|png|gif|webp|mp4|webm|mov|m4v)$' } | Sort-Object Name | ForEach-Object { $_.Name }); $o[$_.Name]=$f }; $j=if($o.Count){ConvertTo-Json -InputObject $o -Compress -Depth 3}else{'{}'}; [IO.File]::WriteAllText('media.js','window.MEDIA='+$j+';',(New-Object Text.UTF8Encoding $false))"
echo.
echo media.js updated. Refresh the page.
pause
