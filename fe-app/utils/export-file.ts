import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

export interface ExportFilePayload {
  Base64: string;
  ContentType?: string;
  FileName?: string;
}

export async function shareBase64Files(files: ExportFilePayload[]) {
  const canShare = await Sharing.isAvailableAsync();

  for (const file of files) {
    const name = file.FileName || `Export-${Date.now()}.xlsx`;
    const uri = `${FileSystem.cacheDirectory}${name}`;

    await FileSystem.writeAsStringAsync(uri, file.Base64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    if (canShare) {
      await Sharing.shareAsync(uri, {
        mimeType: file.ContentType || 'application/octet-stream',
        dialogTitle: name,
      });
    }
  }
}
