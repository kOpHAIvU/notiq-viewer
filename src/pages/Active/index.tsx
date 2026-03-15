import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import styles from './Active.module.css';
import { Loading } from '../../components/Loading';
import { verifyCode, setAuthToken } from '../../services/graphServices';

function Active() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const codeId = searchParams.get('codeId');
  const navigate = useNavigate();

  useEffect(() => {
    const expiresAt = Date.now() + 30 * 60 * 1000;

    if (codeId) {
      verifyCode(codeId)
        .then((result) => {
          if (result.success) navigate('/');
          else navigate('/auth/signup');
        })
        .catch(() => navigate('/auth/signup'));
    }

    if (token) {
      setAuthToken(token, expiresAt);
      navigate('/');
    }
  }, [codeId, token, navigate]);

  return (
    <div className={styles.wrapper}>
      <Loading />
    </div>
  );
}

export default Active;
