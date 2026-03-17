import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import styles from './Active.module.css';
import { Loading } from '../../components/Loading';
import { setAuthToken, verifyCode } from '../../services/graphServices';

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
          if (result.success) {
            Promise.resolve(navigate('/')).catch(() => undefined);
          } else {
            Promise.resolve(navigate('/auth/signup')).catch(() => undefined);
          }
        })
        .catch(() => {
          Promise.resolve(navigate('/auth/signup')).catch(() => undefined);
        });
    }

    if (token) {
      setAuthToken(token, expiresAt);
      Promise.resolve(navigate('/')).catch(() => undefined);
    }
  }, [codeId, navigate, token]);

  return (
    <div className={styles.wrapper}>
      <Loading />
    </div>
  );
}

export default Active;
