import ComboCatalogPage from '../Components/ComboCatalogPage.jsx';
import {
  useGetBundleCombosQuery,
  useCreateBundleComboMutation,
  useUpdateBundleComboMutation,
  useDeleteBundleComboMutation,
  useToggleBundleComboStatusMutation,
} from '../store/api/bundleComboApi.js';

export default function BundleCombos() {
  return (
    <ComboCatalogPage
      sectionLabel="BUNDLE COMBOS"
      pageTitle="BUNDLE COMBO"
      itemLabel="Bundle Combo"
      detailBasePath="/bundle-combos"
      exactProducts={null}
      minProducts={2}
      useGetAllQuery={useGetBundleCombosQuery}
      useCreateMutation={useCreateBundleComboMutation}
      useUpdateMutation={useUpdateBundleComboMutation}
      useDeleteMutation={useDeleteBundleComboMutation}
      useToggleStatusMutation={useToggleBundleComboStatusMutation}
    />
  );
}
