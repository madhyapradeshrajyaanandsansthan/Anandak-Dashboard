'use client';

import { ComposableMap, Geographies, Geography } from 'react-simple-maps';
import { scaleLinear } from 'd3-scale';
import { useState } from 'react';

// Simplified India GeoJSON URL (states level)
const geoUrl = "https://gist.githubusercontent.com/jbrobst/56c13bbbf9d97d187fea01ca62ea5112/raw/e388c4cae20aa53cb5090210a42ebb9b765c0a36/india_states.geojson";

interface StateData {
  state: string;
  count: number;
  districts?: string[];
}

interface IndiaMapProps {
  data: StateData[];
}

export default function IndiaMap({ data }: IndiaMapProps) {
  const [tooltip, setTooltip] = useState<{ show: boolean; content: string; x: number; y: number }>({
    show: false,
    content: '',
    x: 0,
    y: 0
  });

  const maxCount = Math.max(...data.map(d => d.count), 1);
  
  const colorScale = scaleLinear<string>()
    .domain([0, maxCount / 2, maxCount])
    .range(['#FFF5E6', '#FF8C00', '#CC5500']);

  const getStateData = (stateName: string) => {
    return data.find(d => {
      const normalizedStateName = stateName.toLowerCase().replace(/\s+/g, '');
      const normalizedDataState = d.state.toLowerCase().replace(/\s+/g, '');
      return normalizedStateName.includes(normalizedDataState) ||
             normalizedDataState.includes(normalizedStateName);
    });
  };

  const getStateColor = (stateName: string) => {
    const stateData = getStateData(stateName);
    
    if (stateData) {
      return colorScale(stateData.count);
    }
    return '#F5F5F5';
  };

  const handleMouseEnter = (geo: any, event: React.MouseEvent) => {
    const stateName = geo.properties.ST_NM || geo.properties.name || 'Unknown';
    const stateData = getStateData(stateName);
    
    const count = stateData ? stateData.count : 0;
    const tooltipContent = `${stateName}\nSubmissions: ${count}`;
    
    setTooltip({
      show: true,
      content: tooltipContent,
      x: event.clientX,
      y: event.clientY
    });
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    setTooltip(prev => ({
      ...prev,
      x: event.clientX,
      y: event.clientY
    }));
  };

  const handleMouseLeave = () => {
    setTooltip({ show: false, content: '', x: 0, y: 0 });
  };

  return (
    <div className="w-full h-full flex items-center justify-center relative">
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{
          center: [82, 22],
          scale: 1650
        }}
        height={1000}
        width={1200}
        style={{ width: '100%', height: 'auto', maxHeight: '1000px' }}
      >
        <Geographies geography={geoUrl}>
          {({ geographies }) =>
            geographies.map((geo) => {
              const stateName = geo.properties.ST_NM || geo.properties.name || '';
              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={getStateColor(stateName)}
                  stroke="#FFFFFF"
                  strokeWidth={1}
                  onMouseEnter={(event) => handleMouseEnter(geo, event)}
                  onMouseMove={handleMouseMove}
                  onMouseLeave={handleMouseLeave}
                  style={{
                    default: { outline: 'none' },
                    hover: { 
                      fill: '#0088FE', 
                      outline: 'none',
                      transition: 'all 250ms',
                      cursor: 'pointer'
                    },
                    pressed: { outline: 'none' }
                  }}
                />
              );
            })
          }
        </Geographies>
      </ComposableMap>
      {tooltip.show && (
        <div
          className="absolute pointer-events-none bg-black text-white px-3 py-2 rounded shadow-lg text-sm z-50"
          style={{
            left: `${tooltip.x + 10}px`,
            top: `${tooltip.y + 10}px`,
            whiteSpace: 'pre-line'
          }}
        >
          {tooltip.content}
        </div>
      )}
    </div>
  );
}
