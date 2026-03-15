import classNames from 'classnames/bind';

import styles from './EmptyLayout.module.scss';

const cx = classNames.bind(styles);

interface EmptyLayoutProps {
  children: React.ReactNode;
}

const EmptyLayout: React.FC<EmptyLayoutProps> = ({ children }) => (
  <div className={cx('wrapper')}>
    <main className={cx('main')}>{children}</main>
  </div>
);

export default EmptyLayout;
