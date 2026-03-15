import { override, useBabelRc } from 'customize-cra';

export default override((config, env) => {
    return useBabelRc()(config, env);
});
