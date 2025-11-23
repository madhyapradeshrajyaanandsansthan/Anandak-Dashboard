'use client';

import { ComposableMap, Geographies, Geography } from 'react-simple-maps';
import { scaleLinear } from 'd3-scale';

// Madhya Pradesh districts GeoJSON - using valid source
const geoUrl = "https://github.com/datta07/INDIAN-SHAPEFILES/blob/master/STATES/MADHYA%20PRADESH/MADHYA%20PRADESH_DISTRICTS.geojson";

interface DistrictData {
  district: string;
  count: number;
}

interface MPMapProps {
  data: DistrictData[];
}

export default function MPMap({ data }: MPMapProps) {
  const maxCount = Math.max(...(data && data.length > 0 ? data.map(d => d.count) : [0]), 1);
  
  const colorScale = scaleLinear<string>()
    .domain([0, maxCount / 2, maxCount])
    .range(['#FFE4CC', '#FF8C00', '#CC5500']);

  const getDistrictColor = (districtName: string) => {
    if (!data || data.length === 0) return '#F5F5F5';
    
    const districtData = data.find(d => {
      const normalizedDistrictName = districtName.toLowerCase().replace(/\s+/g, '');
      const normalizedDataDistrict = d.district.toLowerCase().replace(/\s+/g, '');
      return normalizedDistrictName.includes(normalizedDataDistrict) ||
             normalizedDataDistrict.includes(normalizedDistrictName);
    });
    
    if (districtData && districtData.count > 0) {
      return colorScale(districtData.count);
    }
    return '#F5F5F5';
  };

  return (
    <div className="w-full h-full flex items-center justify-center">
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{
          center: [78.5, 23.5],
          scale: 3800
        }}
        height={600}
        width={800}
        style={{ width: '100%', height: 'auto', maxHeight: '600px' }}
      >
        <Geographies geography={geoUrl}>
          {({ geographies }) =>
            geographies.map((geo) => {
              const districtName = geo.properties.district || geo.properties.DISTRICT || geo.properties.name || '';
              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={getDistrictColor(districtName)}
                  stroke="#FFFFFF"
                  strokeWidth={1}
                  style={{
                    default: { outline: 'none' },
                    hover: { 
                      fill: '#0088FE', 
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
