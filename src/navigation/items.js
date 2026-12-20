import {
  LayoutGrid,
  ArrowLeftRight,
  Sparkles,
  ChartPie,
  Target,
  Settings,
} from "lucide-react-native";

export const navigationItems = [
  { page: "Overview", label: "Home", Icon: LayoutGrid },
  { page: "Transactions", label: "Activity", Icon: ArrowLeftRight },
  { page: "Ask Nemo", label: "Ask Nemo", Icon: Sparkles },
  { page: "Budgets", label: "Budgets", Icon: ChartPie },
  { page: "Goals", label: "Goals", Icon: Target },
  { page: "Settings", Icon: Settings, desktopOnly: true },
];
