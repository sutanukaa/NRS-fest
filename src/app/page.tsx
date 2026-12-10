import { FESTIVAL_MOCK_DATA } from "@/data/festival-mock";
import { FestivalHomepage } from "@/components/public/festival-homepage";

export default function HomePage() {
  return <FestivalHomepage data={FESTIVAL_MOCK_DATA} />;
}
