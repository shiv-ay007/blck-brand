import ComboDetailPage from '../Components/ComboDetailPage.jsx';
import {
  useGetBundleComboByIdQuery,
  useUpdateBundleComboMutation,
  useDeleteBundleComboMutation,
  useToggleBundleComboStatusMutation,
} from '../store/api/bundleComboApi.js';

export default function BundleComboDetail() {
  return (
    <ComboDetailPage
      listPath="/bundle-combos"
      listLabel="Bundle Combo"
      itemLabel="Bundle Combo"
      exactProducts={null}
      minProducts={2}
      useGetByIdQuery={useGetBundleComboByIdQuery}
      useUpdateMutation={useUpdateBundleComboMutation}
      useDeleteMutation={useDeleteBundleComboMutation}
      useToggleStatusMutation={useToggleBundleComboStatusMutation}
    />
  );
}
