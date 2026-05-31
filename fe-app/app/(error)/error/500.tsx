import { ErrorStateScreen } from '@/components/errors/ErrorStateScreen';

export default function ServerErrorScreen() {
  return (
    <ErrorStateScreen
      code="500"
      title="Lỗi hệ thống"
      message="Hệ thống đang gặp sự cố. Vui lòng liên hệ quản trị viên nếu lỗi tiếp diễn."
    />
  );
}
