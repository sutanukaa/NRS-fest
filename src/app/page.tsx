import { getPublicFestivalData } from "@/lib/public/festival-data";
import { FestivalHomepage } from "@/components/public/festival-homepage";

export default async function HomePage() {
  const { data, eventsStatus } = await getPublicFestivalData();
  return <FestivalHomepage data={data} eventsStatus={eventsStatus} />;
}
