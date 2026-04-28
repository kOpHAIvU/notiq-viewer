import React from 'react';

import { useTranslation } from '~/hooks/useTranslation';

const LeftSideBar = () => {
  const { t } = useTranslation();
  return (
    <div>
      <h1>Left Sidebar</h1>
    </div>
  );
};

export default LeftSideBar;
