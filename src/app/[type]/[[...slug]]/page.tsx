import {
  CollectionRoutePage,
  generateCollectionMetadata,
  generateCollectionStaticParams,
} from "@/lib/collectionRoutePage";

export const dynamic = "force-static";
export const revalidate = false;
export const generateStaticParams = generateCollectionStaticParams;
export const generateMetadata = generateCollectionMetadata;
export default CollectionRoutePage;
