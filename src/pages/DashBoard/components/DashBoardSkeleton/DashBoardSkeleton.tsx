import React from 'react';

import styles from './DashBoardSkeleton.module.scss';

export const DashboardSkeleton = () => (
  <div className={styles.skeletonWrapper}>
    <div className={styles.skeletonSidebar}>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className={styles.skeletonSidebarItem} />
      ))}
    </div>

    <div className={styles.skeletonMain}>
      <div className={styles.skeletonTitle} />

      <div className={styles.skeletonParagraph}>
        <div />
        <div />
        <div className={styles.short} />
      </div>

      <div className={styles.skeletonGrid}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={styles.skeletonCard} />
        ))}
      </div>
    </div>
  </div>
);
