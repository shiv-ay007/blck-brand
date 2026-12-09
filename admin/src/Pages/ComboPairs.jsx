import ComboCatalogPage from '../Components/ComboCatalogPage.jsx';
import {
  useGetComboPairsQuery,
  useCreateComboPairMutation,
  useUpdateComboPairMutation,
  useDeleteComboPairMutation,
  useToggleComboPairStatusMutation,
} from '../store/api/comboPairApi.js';

export default function ComboPairs() {
  return (
    <ComboCatalogPage
      sectionLabel="3 COMBO PAIRS"
      pageTitle="3 COMBO PAIRS"
      itemLabel="3 Combo Pair"
      detailBasePath="/combo-pairs"
      exactProducts={3}
      minProducts={3}
      useGetAllQuery={useGetComboPairsQuery}
      useCreateMutation={useCreateComboPairMutation}
      useUpdateMutation={useUpdateComboPairMutation}
      useDeleteMutation={useDeleteComboPairMutation}
      useToggleStatusMutation={useToggleComboPairStatusMutation}
    />
  );
}
