'use client';

import { ComposableMap, Geographies, Geography, Sphere, Graticule } from 'react-simple-maps';
import { scaleLinear } from 'd3-scale';

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

interface CountryData {
  country: string;
  count: number;
}

interface WorldMapProps {
  data: CountryData[];
}

export default function WorldMap({ data }: WorldMapProps) {
  const maxCount = Math.max(...data.map(d => d.count), 1);
  
  const colorScale = scaleLinear<string>()
    .domain([0, maxCount / 2, maxCount])
    .range(['#E8F4FF', '#4A90E2', '#1E40AF']);

  const getCountryColor = (countryName: string) => {
    const countryData = data.find(d => 
      d.country.toLowerCase().includes(countryName.toLowerCase()) ||
      countryName.toLowerCase().includes(d.country.toLowerCase())
    );
    
    if (countryData) {
      return colorScale(countryData.count);
    }
    return '#F5F5F5';
  };

  return (
    <div className="w-full h-full">
      <ComposableMap
        projectionConfig={{
          rotate: [-10, 0, 0],
          scale: 147
        }}
        height={400}
      >
        <Sphere id="sphere" stroke="#E4E5E6" strokeWidth={0.5} fill="#FAFAFA" />
        <Graticule stroke="#E4E5E6" strokeWidth={0.5} />
        <Geographies geography={geoUrl}>
          {({ geographies }) =>
            geographies.map((geo) => {
              const countryName = geo.properties.name || '';
              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={getCountryColor(countryName)}
                  stroke="#FFFFFF"
                  strokeWidth={0.5}
                  style={{
                    default: { outline: 'none' },
                    hover: { 
                      fill: '#FF8C00', 
                      outline: 'none',
                      transition: 'all 250ms'
                    },
                    pressed: { outline: 'none' }
                  }}
                />
              );
            })
          }
        </Geographies>
      </ComposableMap>
    </div>
  );
}
