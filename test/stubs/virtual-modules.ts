// astro:content と virtual:cosense-site-kit/structure の代わり。
// theme-utils を読み込めるようにするだけで、中身はテストから使わない。
export const getCollection = async (): Promise<never> => {
  throw new Error("astro:content はユニットテストでは使えない");
};
export default {};
