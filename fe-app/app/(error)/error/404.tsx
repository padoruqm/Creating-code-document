import { ErrorStateScreen } from '@/components/errors/ErrorStateScreen';

export default function NotFoundScreen() {
  return (
    <ErrorStateScreen
      code="404"
      title="Ôi không!"
      message="Trang bạn truy cập không tồn tại hoặc đã bị di chuyển."
    />
  );
}
