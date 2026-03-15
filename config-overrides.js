import { override, useBabelRc } from 'customize-cra';

export default override((config, env) => useBabelRc()(config, env));
