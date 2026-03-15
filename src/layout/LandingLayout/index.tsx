import classNames from 'classnames/bind';

import Header from '../../components/Header';

import styles from './LandingLayout.module.scss';

const cx = classNames.bind(styles);

interface LandingLayoutProps {
  children: React.ReactNode;
}

const LandingLayout: React.FC<LandingLayoutProps> = ({ children }) => (
  <div className={cx('wrapper')}>
    <Header />
    <main className={cx('main')}>{children}</main>
  </div>
);

export default LandingLayout;
