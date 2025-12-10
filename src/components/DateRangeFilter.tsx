import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar } from "lucide-react";

export type DateRangeOption = "today" | "last7days" | "thisMonth" | "lastMonth" | "thisQuarter" | "custom";

interface DateRangeFilterProps {
  onRangeChange: (startDate: Date, endDate: Date) => void;
  selectedOption?: DateRangeOption;
}

export function DateRangeFilter({ onRangeChange, selectedOption = "thisMonth" }: DateRangeFilterProps) {
  const [selected, setSelected] = useState<DateRangeOption>(selectedOption);

  const getDateRange = (option: DateRangeOption): [Date, Date] => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    switch (option) {
      case "today": {
        return [today, tomorrow];
      }
      case "last7days": {
        const sevenDaysAgo = new Date(today);
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        return [sevenDaysAgo, tomorrow];
      }
      case "thisMonth": {
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 1);
        return [firstDay, lastDay];
      }
      case "lastMonth": {
        const firstDay = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        const lastDay = new Date(today.getFullYear(), today.getMonth(), 1);
        return [firstDay, lastDay];
      }
      case "thisQuarter": {
        const quarter = Math.floor(today.getMonth() / 3);
        const firstDay = new Date(today.getFullYear(), quarter * 3, 1);
        const lastDay = new Date(today.getFullYear(), (quarter + 1) * 3, 1);
        return [firstDay, lastDay];
      }
      default:
        return [today, tomorrow];
    }
  };

  const handleOptionClick = (option: DateRangeOption) => {
    setSelected(option);
    const [startDate, endDate] = getDateRange(option);
    onRangeChange(startDate, endDate);
  };

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="w-5 h-5 text-slate-600" />
        <h3 className="font-semibold text-slate-900">Filtrar por Data</h3>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          variant={selected === "today" ? "default" : "outline"}
          size="sm"
          onClick={() => handleOptionClick("today")}
          className="text-xs"
        >
          Hoje
        </Button>
        <Button
          variant={selected === "last7days" ? "default" : "outline"}
          size="sm"
          onClick={() => handleOptionClick("last7days")}
          className="text-xs"
        >
          Últimos 7 dias
        </Button>
        <Button
          variant={selected === "thisMonth" ? "default" : "outline"}
          size="sm"
          onClick={() => handleOptionClick("thisMonth")}
          className="text-xs"
        >
          Este mês
        </Button>
        <Button
          variant={selected === "lastMonth" ? "default" : "outline"}
          size="sm"
          onClick={() => handleOptionClick("lastMonth")}
          className="text-xs"
        >
          Mês passado
        </Button>
        <Button
          variant={selected === "thisQuarter" ? "default" : "outline"}
          size="sm"
          onClick={() => handleOptionClick("thisQuarter")}
          className="text-xs"
        >
          Trimestre
        </Button>
      </div>
    </Card>
  );
}
