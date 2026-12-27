import type { GuideIcon } from "@/content/guides";
import { AreaIcon, CalculatorIcon, DocumentIcon, HouseIcon, RupeeIcon, ClubIcon, VideoIcon, BuildingIcon, CheckIcon, AgreementIcon } from "@/components/icons";

export const guideIcons: Record<GuideIcon, typeof AreaIcon> = {
  check: CheckIcon,
  area: AreaIcon,
  document: DocumentIcon,
  rupee: RupeeIcon,
  completed: ClubIcon,
  loan: CalculatorIcon,
  video: VideoIcon,
  house: HouseIcon,
  building: BuildingIcon,
  agreement: AgreementIcon,
};
