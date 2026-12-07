import ComboDetailPage from '../Components/ComboDetailPage.jsx';
import {
  useGetComboPairByIdQuery,
  useUpdateComboPairMutation,
  useDeleteComboPairMutation,
  useToggleComboPairStatusMutation,
} from '../store/api/comboPairApi.js';

export default function ComboPairDetail() {
  return (
    <ComboDetailPage
      listPath="/combo-pairs"
      listLabel="3 Combo Pairs"
      itemLabel="3 Combo Pair"
      exactProducts={3}
      minProducts={3}
      useGetByIdQuery={useGetComboPairByIdQuery}
      useUpdateMutation={useUpdateComboPairMutation}
      useDeleteMutation={useDeleteComboPairMutation}
      useToggleStatusMutation={useToggleComboPairStatusMutation}
    />
  );
}
