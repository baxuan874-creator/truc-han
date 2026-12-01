import { useLocation, useNavigate } from 'react-router';

/** Vào từ trong app thì quay lại; mở thẳng bằng đường dẫn thì về trang Học. */
export function useLeave() {
  const navigate = useNavigate();
  const location = useLocation();
  return () => {
    if (location.key === 'default') void navigate('/', { replace: true });
    else void navigate(-1);
  };
}
