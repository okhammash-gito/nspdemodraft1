import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Sector } from 'recharts';
import { useNavigate } from 'react-router-dom';

interface ProjectsChartData {
  name: string;
  value: number;
  color: string;
}

interface ChartDataWithFilter extends ProjectsChartData {
  filter: string;
}

interface BuilderProjectsChartProps {
  chartData: ProjectsChartData[];
  totalProjects: number;
}

const renderActiveShape = (props: any) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;

  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 8}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        style={{ filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.15))' }}
      />
    </g>
  );
};

export const BuilderProjectsChart: React.FC<BuilderProjectsChartProps> = ({ chartData, totalProjects }) => {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = React.useState<number | undefined>(undefined);

  // Add filter property to each data item
  const dataWithFilters: ChartDataWithFilter[] = chartData.map(item => ({
    ...item,
    filter: item.name.toLowerCase().replace(' ', '-')
  }));

  const handlePieClick = (data: ChartDataWithFilter) => {
    navigate(`/projects?status=${data.filter}`);
  };

  const onPieEnter = (_: any, index: number) => {
    setActiveIndex(index);
  };

  const onPieLeave = () => {
    setActiveIndex(undefined);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percentage = ((data.value / totalProjects) * 100).toFixed(1);
      
      return (
        <div className="bg-popover border rounded-lg shadow-lg p-3">
          <p className="font-medium">{data.name}</p>
          <p className="text-sm text-muted-foreground">
            {data.value} projects ({percentage}%)
          </p>
          <p className="text-xs text-primary mt-1">Click to filter →</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Projects by Status</CardTitle>
        <CardDescription>Click any segment or legend to filter</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={dataWithFilters}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
                onClick={handlePieClick}
                onMouseEnter={onPieEnter}
                onMouseLeave={onPieLeave}
                activeIndex={activeIndex}
                activeShape={renderActiveShape}
                style={{ cursor: 'pointer' }}
              >
                {dataWithFilters.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color}
                    className="transition-opacity duration-200"
                    style={{ 
                      cursor: 'pointer',
                      opacity: activeIndex !== undefined && activeIndex !== index ? 0.5 : 1
                    }}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Interactive Legend */}
        <div className="flex flex-wrap justify-center gap-3 mt-4">
          {dataWithFilters.map((entry, index) => (
            <div
              key={`legend-${index}`}
              onClick={() => handlePieClick(entry)}
              onMouseEnter={() => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(undefined)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full cursor-pointer transition-all duration-200 ${
                activeIndex === index 
                  ? 'bg-muted shadow-sm scale-105' 
                  : 'hover:bg-muted/50'
              }`}
            >
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-sm font-medium">{entry.name}</span>
              <span className="text-xs text-muted-foreground">({entry.value})</span>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t text-center text-sm text-muted-foreground">
          Total Projects: <span className="font-semibold text-foreground">{totalProjects}</span>
        </div>
      </CardContent>
    </Card>
  );
};
