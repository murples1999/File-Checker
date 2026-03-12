!macro customInstall
  ; Add "Check File Info" to Windows Explorer right-click context menu
  ; for PDF, JPG, JPEG, and PNG files

  ; PDF
  WriteRegStr HKCR "SystemFileAssociations\.pdf\shell\FileChecker" "" "Check File Info"
  WriteRegStr HKCR "SystemFileAssociations\.pdf\shell\FileChecker" "Icon" "$INSTDIR\File Checker.exe,0"
  WriteRegStr HKCR "SystemFileAssociations\.pdf\shell\FileChecker\command" "" '"$INSTDIR\File Checker.exe" --check "%1"'

  ; JPG
  WriteRegStr HKCR "SystemFileAssociations\.jpg\shell\FileChecker" "" "Check File Info"
  WriteRegStr HKCR "SystemFileAssociations\.jpg\shell\FileChecker" "Icon" "$INSTDIR\File Checker.exe,0"
  WriteRegStr HKCR "SystemFileAssociations\.jpg\shell\FileChecker\command" "" '"$INSTDIR\File Checker.exe" --check "%1"'

  ; JPEG
  WriteRegStr HKCR "SystemFileAssociations\.jpeg\shell\FileChecker" "" "Check File Info"
  WriteRegStr HKCR "SystemFileAssociations\.jpeg\shell\FileChecker" "Icon" "$INSTDIR\File Checker.exe,0"
  WriteRegStr HKCR "SystemFileAssociations\.jpeg\shell\FileChecker\command" "" '"$INSTDIR\File Checker.exe" --check "%1"'

  ; PNG
  WriteRegStr HKCR "SystemFileAssociations\.png\shell\FileChecker" "" "Check File Info"
  WriteRegStr HKCR "SystemFileAssociations\.png\shell\FileChecker" "Icon" "$INSTDIR\File Checker.exe,0"
  WriteRegStr HKCR "SystemFileAssociations\.png\shell\FileChecker\command" "" '"$INSTDIR\File Checker.exe" --check "%1"'
!macroend

!macro customUnInstall
  ; Remove context menu entries on uninstall
  DeleteRegKey HKCR "SystemFileAssociations\.pdf\shell\FileChecker"
  DeleteRegKey HKCR "SystemFileAssociations\.jpg\shell\FileChecker"
  DeleteRegKey HKCR "SystemFileAssociations\.jpeg\shell\FileChecker"
  DeleteRegKey HKCR "SystemFileAssociations\.png\shell\FileChecker"
!macroend
